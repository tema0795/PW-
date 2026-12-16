#!/usr/bin/env bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
cd "$DIR"

echo "=== Запуск проекта АвтоПрофи (Практические работы 7-8) ==="

if [ "$1" == "--docker" ]; then
  echo "Запуск в Docker Compose..."
  docker compose up -d --build
  echo "Сервисы запущены:"
  echo "- Клиент (Frontend): http://localhost:3000"
  echo "- Сервер (Backend): http://localhost:5000"
  echo "- MongoDB: localhost:27017"
  exit 0
fi

# Проверка MongoDB в Docker
if ! docker ps | grep -q "mongo"; then
  echo "Запуск контейнера MongoDB..."
  docker run -d --name autoprofi-mongodb -p 27017:27017 -v autoprofi_data:/data/db mongo:7 2>/dev/null || docker start autoprofi-mongodb 2>/dev/null || true
fi

echo "Запуск бэкенда (Express.js)..."
cd "$DIR/server"
npm run dev &
SERVER_PID=$!

echo "Запуск фронтенда (React + Vite)..."
cd "$DIR/client"
npm run dev &
CLIENT_PID=$!

cleanup() {
  echo "Остановка сервисов..."
  kill $SERVER_PID 2>/dev/null || true
  kill $CLIENT_PID 2>/dev/null || true
}

trap cleanup EXIT INT TERM

echo ""
echo "Сервисы активны:"
echo "- Backend API: http://localhost:5000/api"
echo "- Frontend:    http://localhost:8443 (или порт, указанный Vite)"
echo ""
echo "Нажмите Ctrl+C для остановки"
wait
