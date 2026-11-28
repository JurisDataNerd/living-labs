#!/usr/bin/env bash
set -e

# Copy .env.example if .env does not exist
if [ ! -f /var/www/html/.env ]; then
    echo "Creating .env from .env.example..."
    cp /var/www/html/.env.example /var/www/html/.env
fi

# Ensure APP_KEY exists
if ! grep -q "^APP_KEY=base64:" /var/www/html/.env && [ -z "$APP_KEY" ]; then
    echo "Generating application key..."
    php artisan key:generate --force
fi

# Wait for MySQL connection if DB_HOST is configured
if [ -n "$DB_HOST" ]; then
    DB_PORT_VAL=${DB_PORT:-3306}
    DB_NAME_VAL=${DB_DATABASE:-cmsubn}
    DB_USER_VAL=${DB_USERNAME:-cmsubn}
    DB_PASS_VAL=${DB_PASSWORD:-cmsubn_pass}

    echo "Waiting for database connection to ${DB_HOST}:${DB_PORT_VAL} (${DB_NAME_VAL})..."
    max_tries=30
    count=0
    until php -r "try { new PDO('mysql:host=${DB_HOST};port=${DB_PORT_VAL};dbname=${DB_NAME_VAL}', '${DB_USER_VAL}', '${DB_PASS_VAL}'); exit(0); } catch (Exception \$e) { exit(1); }"; do
        count=$((count + 1))
        if [ $count -ge $max_tries ]; then
            echo "Error: Database connection timed out after $max_tries attempts."
            break
        fi
        sleep 2
    done

    if [ $count -lt $max_tries ]; then
        echo "Database is ready!"

        # Run migrations
        echo "Running database migrations..."
        php artisan migrate --force

        # Seed initial data if users table is empty
        USER_COUNT=$(php -r "try { \$pdo = new PDO('mysql:host=${DB_HOST};port=${DB_PORT_VAL};dbname=${DB_NAME_VAL}', '${DB_USER_VAL}', '${DB_PASS_VAL}'); echo \$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(); } catch (Exception \$e) { echo '0'; }")
        if [ "$USER_COUNT" = "0" ]; then
            echo "Seeding initial database data..."
            php artisan db:seed --force
        fi
    fi
fi

# Ensure storage link is created
php artisan storage:link --force 2>/dev/null || true

# Fix permissions
chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

echo "CMS Diseminasi KKN Backend ready. Starting server..."
exec "$@"
