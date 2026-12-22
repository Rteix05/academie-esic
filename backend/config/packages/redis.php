<?php

use App\DependencyInjection\EnvFlagResource;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;

/*
 * Redis est optionnel : il n'est utilisé que si REDIS_URL est renseignée (hors tests).
 *
 * - File Messenger et verrous : MESSENGER_TRANSPORT_DSN et LOCK_DSN reprennent REDIS_URL (.env.example),
 *   sinon doctrine:// et flock.
 * - Cache applicatif : adaptateur Redis ici, sinon fichiers. Les pools dédiés de cache.yaml
 *   (cache.rate_limiter pour les limiteurs de débit, cache.jwt_blocklist) suivent.
 *   Le type d'adaptateur est figé à la compilation du conteneur.
 */
return static function (ContainerConfigurator $container, ContainerBuilder $builder, string $env): void {
    if ('test' === $env) {
        return;
    }

    $builder->addResource(new EnvFlagResource('REDIS_URL'));

    if (!EnvFlagResource::isFilled('REDIS_URL')) {
        return;
    }

    $container->extension('framework', [
        'cache' => [
            'app' => 'cache.adapter.redis',
            'default_redis_provider' => '%env(REDIS_URL)%',
        ],
    ]);
};
