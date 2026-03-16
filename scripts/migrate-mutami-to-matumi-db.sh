#!/usr/bin/env bash
# Migrate database and user from Mutami to Matumi.
# Run with MySQL root (e.g. sudo or supply root password).
# Usage: MYSQL_ROOT_PASSWORD='yourrootpass' ./scripts/migrate-mutami-to-matumi-db.sh
#    or: ./scripts/migrate-mutami-to-matumi-db.sh   (will prompt for root password)

set -e
ROOT_PASS="${MYSQL_ROOT_PASSWORD:-}"
MATOMI_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "=== Matumi DB migration: mutami_matomo -> matumi_matomo ==="

if [[ -z "$ROOT_PASS" ]]; then
  echo "Enter MySQL root password when prompted."
  MYSQL_CMD="mysql -u root -p"
  MYSQL_DUMP="mysqldump -u root -p"
else
  MYSQL_CMD="mysql -u root -p${ROOT_PASS}"
  MYSQL_DUMP="mysqldump -u root -p${ROOT_PASS}"
fi

echo "Creating database matumi_matomo and user matumi..."
$MYSQL_CMD <<'SQL'
CREATE DATABASE IF NOT EXISTS matumi_matomo
  CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_ai_ci;
CREATE USER IF NOT EXISTS 'matumi'@'localhost' IDENTIFIED BY 'Matumi2026!Secure';
GRANT ALL PRIVILEGES ON matumi_matomo.* TO 'matumi'@'localhost';
FLUSH PRIVILEGES;
SQL

echo "Copying data from mutami_matomo to matumi_matomo..."
$MYSQL_DUMP mutami_matomo | $MYSQL_CMD matumi_matomo

echo "Done. Matomo config.ini.php is already set to use matumi/matumi_matomo."
echo ""
echo "Important: the Matomo salt was changed, so existing API tokens are invalid."
echo "Generate a new bootstrap token and set server/.env:"
echo "  cd $MATOMI_DIR && php scripts/create-matumi-bootstrap-token.php"
