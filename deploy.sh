#!/bin/sh
# Deploy to a fresh Ubuntu VPS by IP: sh deploy.sh 1.2.3.4
# Needs SSH access as root by key. Uses .env.server (secrets) as the server's .env.
set -eu
cd "$(dirname "$0")"
ip=${1:?Usage: sh deploy.sh SERVER_IP}
dir=/opt/tele2-hr
[ -s .env.server ] || { echo ".env.server not found" >&2; exit 2; }

sed -i '' "s/^SERVER_IP=.*/SERVER_IP=$ip/" .env.server

echo "== Preparing server (Docker, swap)"
ssh -o StrictHostKeyChecking=accept-new "root@$ip" 'set -e
command -v docker >/dev/null || curl -fsSL https://get.docker.com | sh
if ! swapon --show | grep -q .; then
  fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q "^/swapfile" /etc/fstab || echo "/swapfile none swap sw 0 0" >> /etc/fstab
fi
mkdir -p '"$dir"

echo "== Uploading project"
rsync -az --delete \
  --exclude .git --exclude .idea --exclude .DS_Store \
  --exclude node_modules --exclude .next --exclude .local-bootstrap \
  --exclude 'back/build' --exclude 'back/target' --exclude 'back/.gradle' \
  --exclude .secrets --exclude '*.docx' --exclude '*.log' \
  --exclude '.env' --exclude '.env.*' --exclude compose.override.yaml \
  ./ "root@$ip:$dir/"
scp -q .env.server "root@$ip:$dir/.env"
ssh "root@$ip" "chmod 600 $dir/.env"

echo "== Building and starting (first build takes 10-20 min)"
ssh "root@$ip" "set -e; cd $dir
docker compose config --quiet
docker compose build api web
docker compose up --wait --wait-timeout 900 -d web scheduler
docker compose up --wait --wait-timeout 120 --no-deps --force-recreate -d gateway
docker compose ps"

printf '\nSite:     http://%s\n' "$ip"
printf 'Cabinet:  ssh -N -L 8081:127.0.0.1:8081 -L 8025:127.0.0.1:8025 root@%s\n' "$ip"
printf '          then open http://127.0.0.1:8081/desk (mail: http://127.0.0.1:8025)\n'
