const path = require('path');

module.exports = ({ env }) => {
  // 1. Strapi odczyta DATABASE_CLIENT='postgres' z pliku .env
  const client = env('DATABASE_CLIENT', 'sqlite');

  // Domyślne połączenia (użyjemy tylko logiki 'postgres')
  const connections = {
    // Sekcje mysql, mysql2 i sqlite są pominięte dla czytelności, 
    // ale w pełnym domyślnym pliku są zachowane. 
    // Poniższa konfiguracja zapewnia poprawną obsługę Postgresa.

    postgres: {
      connection: {
        // Strapi odczyta rozbite parametry z pliku .env (HOST, USER, PASS, DB, PORT)
        host: env('DATABASE_HOST', 'localhost'),
        port: env.int('DATABASE_PORT', 5432),
        database: env('DATABASE_NAME', 'strapi'),
        user: env('DATABASE_USERNAME', 'strapi'),
        password: env('DATABASE_PASSWORD', 'strapi'),
        
        // 2. KLUCZOWA ZMIANA DLA SUPABASE (SSL)
        ssl: { 
          // Wymusza SSL (który jest wymagany) i ustawia, aby akceptować 
          // certyfikaty wydane przez Supabase (self-signed/pośrednie).
          // Zmienna DATABASE_SSL_REJECT_UNAUTHORIZED jest domyślnie 'false' w dev.
          rejectUnauthorized: env.bool('DATABASE_SSL_REJECT_UNAUTHORIZED', false), 
        },
        schema: env('DATABASE_SCHEMA', 'public'),
      },
      pool: { min: env.int('DATABASE_POOL_MIN', 2), max: env.int('DATABASE_POOL_MAX', 10) },
    },

    // Zachowanie konfiguracji sqlite jako fallback, na wypadek błędu
    sqlite: {
      connection: {
        filename: path.join(
          __dirname,
          '..',
          env('DATABASE_FILENAME', '.tmp/data.db')
        ),
      },
      useNullAsDefault: true,
    },
  };

  return {
    connection: {
      client,
      // Wybiera odpowiednią konfigurację (postgres) z connections[client]
      ...connections[client], 
      acquireConnectionTimeout: env.int('DATABASE_CONNECTION_TIMEOUT', 60000),
      // ...
    },
  };
};