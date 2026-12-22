<?php

namespace App\DependencyInjection;

use Symfony\Component\Config\Resource\SelfCheckingResourceInterface;

/**
 * Retient, au moment de la compilation du conteneur, si une variable d'environnement était renseignée.
 *
 * Sert aux réglages qui ne peuvent pas suivre une variable à l'exécution (le type d'adaptateur
 * du cache, par exemple) : en mode debug, le conteneur est recompilé dès que la variable passe
 * de vide à renseignée ou l'inverse. En production, le « cache:clear » du déploiement s'en charge.
 */
final class EnvFlagResource implements SelfCheckingResourceInterface
{
    private readonly bool $wasFilled;

    public function __construct(private readonly string $name)
    {
        $this->wasFilled = self::isFilled($name);
    }

    public static function isFilled(string $name): bool
    {
        $value = $_SERVER[$name] ?? $_ENV[$name] ?? getenv($name);

        return \is_string($value) && '' !== trim($value);
    }

    public function isFresh(int $timestamp): bool
    {
        return self::isFilled($this->name) === $this->wasFilled;
    }

    public function __toString(): string
    {
        return 'env_flag.' . $this->name;
    }
}
