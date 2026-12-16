#!/bin/sh
set -e

cd /var/www/html

echo "[WP-Init] Waiting for database connection..."
until wp db check --quiet 2>/dev/null; do
  sleep 2
done

if ! wp core is-installed 2>/dev/null; then
  echo "[WP-Init] Installing WordPress..."
  wp core install \
    --url="http://localhost:8081" \
    --title="АвтоПрофи — Управление автосервисом" \
    --admin_user="admin" \
    --admin_password="autoprofi_admin" \
    --admin_email="admin@autoprofi.local" \
    --skip-email
else
  echo "[WP-Init] WordPress is already installed."
fi

echo "[WP-Init] Activating plugins and theme..."
wp plugin activate autoprofi-cms autoprofi-toolkit
wp theme activate autoprofi-theme

echo "[WP-Init] Creating pages..."
create_page() {
  slug="$1"
  title="$2"
  content="${3:-}"
  existing_id=$(wp post list --post_type=page --name="$slug" --field=ID --format=ids)
  if [ -z "$existing_id" ]; then
    wp post create --post_type=page --post_status=publish --post_name="$slug" --post_title="$title" --post_content="$content" --porcelain
  else
    echo "$existing_id"
  fi
}

HOME_ID=$(create_page "dashboard" "Главная")
create_page "appointments" "Запись клиентов" >/dev/null
create_page "clients" "Клиенты" >/dev/null
create_page "vehicles" "Автомобили" >/dev/null
create_page "orders" "Заказы" >/dev/null
create_page "services" "Работы" >/dev/null
create_page "parts" "Запчасти" >/dev/null
create_page "payments" "Оплата" >/dev/null
create_page "reports" "Отчёты" >/dev/null
create_page "calculator" "Калькулятор ТО и онлайн-запись" "[autoprofi_calculator]" >/dev/null
create_page "tracker" "Статус ремонта и лояльность" "[autoprofi_order_status]" >/dev/null
create_page "settings" "Настройки" >/dev/null

wp option update show_on_front page
wp option update page_on_front "$HOME_ID"
wp option update blogname "АвтоПрофи"
wp option update blogdescription "Управление автосервисом на WordPress CMS"

echo "[WP-Init] Configuring permalinks and .htaccess..."
wp rewrite structure '/%postname%/' --hard
if [ ! -f /var/www/html/.htaccess ]; then
  cat << 'EOF' > /var/www/html/.htaccess
# BEGIN WordPress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
</IfModule>
# END WordPress
EOF
fi
wp rewrite flush --hard

echo "[WP-Init] Seeding АвтоПрофи data..."
wp autoprofi seed

echo "[WP-Init] Initialization complete!"
