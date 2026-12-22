#!/usr/bin/env bash
# Déploiement du backend Symfony sur Cloudways — à lancer en SSH après chaque « git pull ».
#   bash deploy/cloudways/deploy.sh
#
# Prérequis (une seule fois) : backend/.env.local rempli à partir de deploy/cloudways/env.prod.example
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT/backend"

if [[ ! -f .env.local && ! -f .env.local.php ]]; then
  echo "backend/.env.local est absent : copiez deploy/cloudways/env.prod.example et remplissez-le." >&2
  exit 1
fi

# .env n'est pas versionné : le modèle sert de base, .env.local (prod) le surcharge
[[ -f .env ]] || cp .env.example .env

export APP_ENV=prod APP_DEBUG=0

echo "→ Dépendances (sans les outils de dev)"
composer install --no-dev --optimize-autoloader --classmap-authoritative --no-interaction --no-progress

echo "→ Compilation des variables d'environnement (.env.local.php, plus rapide et sans parsing à chaque requête)"
rm -f .env.local.php
composer dump-env prod

echo "→ Vérification des secrets de production"
# Une variable oubliée dans .env.local reprend la valeur publique de .env.example : on refuse de déployer
php -r '
$env = require ".env.local.php";
$public = ["APP_SECRET", "JWT_PASSPHRASE", "VIDEO_TOKEN_SECRET", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"];
$errors = [];
foreach ($env as $key => $value) {
    if (str_contains((string) $value, "À_REMPLIR")) $errors[] = "$key contient encore « À_REMPLIR »";
}
foreach ($public as $key) {
    $value = (string) ($env[$key] ?? "");
    if ($value === "" || str_starts_with($value, "change-me") || str_ends_with($value, "_xxx")) $errors[] = "$key est vide ou garde la valeur d’exemple de .env.example";
}
if ($errors) { fwrite(STDERR, implode(PHP_EOL, $errors) . PHP_EOL . "Complétez backend/.env.local puis relancez." . PHP_EOL); exit(1); }
'

echo "→ Vérification de Redis (si REDIS_URL est renseignée)"
# .env (copie de .env.example) vise le Redis de Docker : sans « REDIS_URL= » dans .env.local, on s'arrête ici
php -r '
$env = require ".env.local.php";
$url = trim((string) ($env["REDIS_URL"] ?? ""));
if ($url === "") { echo "  REDIS_URL vide : file en base, cache en fichiers, verrous flock", PHP_EOL; exit(0); }
$fail = static function (string $why): void { fwrite(STDERR, "REDIS_URL : $why" . PHP_EOL . "Activez Redis (DEPLOIEMENT.md) ou mettez « REDIS_URL= » dans backend/.env.local." . PHP_EOL); exit(1); };
if (!extension_loaded("redis")) $fail("extension PHP redis absente");
$parts = parse_url($url);
$socket = @fsockopen($parts["host"] ?? "", (int) ($parts["port"] ?? 6379), $code, $message, 2);
if (!$socket) $fail("serveur injoignable ($message)");
fwrite($socket, "PING\r\n");
$reply = (string) fgets($socket);
if (!str_starts_with($reply, "+PONG") && !str_starts_with($reply, "-NOAUTH")) $fail("réponse inattendue : " . trim($reply));
echo "  Redis joignable", PHP_EOL;
'

echo "→ Dossiers de fichiers téléversés"
mkdir -p public/uploads/images private/uploads/pdfs private/uploads/videos var/log

echo "→ Clés JWT (créées au premier déploiement uniquement)"
php bin/console lexik:jwt:generate-keypair --skip-if-exists --no-interaction

echo "→ Base de données"
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration

echo "→ Assets (back-office EasyAdmin)"
php bin/console assets:install public --no-interaction
php bin/console asset-map:compile --no-interaction

echo "→ Cache"
php bin/console cache:clear --no-warmup
php bin/console cache:warmup

echo "→ Worker Messenger (la tâche cron le relance avec le nouveau code)"
php bin/console messenger:stop-workers
# Messages en attente d'envoi : un nombre qui grossit d'un déploiement à l'autre signale un worker arrêté
php bin/console messenger:stats async || echo "  (file injoignable : vérifier MESSENGER_TRANSPORT_DSN et REDIS_URL)" >&2

echo "✓ Déploiement terminé"
