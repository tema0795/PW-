#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
cd "$DIR"

echo "=== АвтоПрофи CMS (WordPress + MariaDB в Docker) ==="

if [ "$1" == "--down" ]; then
  docker compose down
  exit 0
fi

if [ "$1" == "--reset" ]; then
  docker compose down -v
  docker compose up -d
  exit 0
fi

docker compose up -d

echo ""
echo "Ожидание завершения инициализации WordPress..."
docker wait autoprofi_wp_init >/dev/null 2>&1 || true

echo "Сервисы запущены:"
echo "- Веб-приложение (Frontend): http://localhost:8081/"
echo "- Админ-панель WordPress:    http://localhost:8081/wp-admin/ (admin / autoprofi_admin)"
echo "- REST API АвтоПрофи:        http://localhost:8081/wp-json/autoprofi/v1/health"
echo "- MariaDB:                   localhost:3308 (user: autoprofi / db: autoprofi_wp)"
