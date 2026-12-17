#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ -d /Applications/Docker.app/Contents/Resources/bin ]; then
  PATH="/Applications/Docker.app/Contents/Resources/bin:$HOME/.docker/bin:$PATH"
  export PATH
fi
if ! command -v docker >/dev/null || ! docker compose version >/dev/null 2>&1; then
  echo "Нужен Docker с Compose v2. Для репетиции без Docker запусти sh rehearsal.sh." >&2
  exit 2
fi
if ! docker info >/dev/null 2>&1; then
  echo "Запусти Docker и дождись готовности движка." >&2
  exit 2
fi
mode=${1:-start}
case "$mode" in
  check)
    export COMPOSE_PROJECT_NAME="spacecheck-$(date +%s)-$$"
    export SITE_PORT=0 TEAM_PORT=0 MAIL_PORT=0
    export FIRST_PASSWORD="Check-$(date +%s)-$$-tmp"
    export COMPOSE_PROFILES=verify
    export CHECK_DEMO_TEAM=yes DEMO_STAFF_PASSWORD="Check-team-$(date +%s)-$$-tmp"
    ;;
  start|sobes)
    if [ "$mode" = sobes ]; then
      if [ -n "${2:-}" ]; then
        python3 tools/configure-sobes.py "$2"
      fi
      if [ ! -s .secrets/sobes.json ]; then
        echo 'Укажи путь к документу с доступами после sh start.sh sobes' >&2
        exit 2
      fi
      export COMPOSE_FILE="compose.yaml:compose.sobes.yaml"
      export SPACE_UID="$(id -u)"
    fi
    ;;
  *) echo "Используй sh start.sh , sh start.sh sobes или sh start.sh check"; exit 2 ;;
esac
docker compose config --quiet
finish(){
  code=$?
  trap - EXIT
  if [ "$code" -ne 0 ]; then
    docker compose ps -a || true
    docker compose logs --tail=40 api web gateway s3 || true
  fi
  if [ "$mode" = check ]; then
    docker compose down --volumes --remove-orphans || true
  fi
  exit "$code"
}
trap finish EXIT
trap 'exit 130' INT TERM
docker compose build api web
docker compose up --wait --wait-timeout 540 -d web scheduler
docker compose up --wait --wait-timeout 120 --no-deps --force-recreate -d gateway
if [ "$mode" = check ]; then
  docker compose run --rm --no-deps checks
  echo "Сквозные проверки прошли на отдельной базе."
else
  docker compose exec -T web node verify.mjs
  printf '\nСайт  http://localhost:8080\nКабинет  http://127.0.0.1:8081/desk\nПочта  http://127.0.0.1:8025\n'
fi
