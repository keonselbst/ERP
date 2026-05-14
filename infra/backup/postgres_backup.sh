#!/usr/bin/env sh
set -eu

TS="$(date +%Y%m%d_%H%M%S)"
OUT_DIR="${OUT_DIR:-/backups}"
DB_HOST="${DB_HOST:-db}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${POSTGRES_DB:-erp}"
DB_USER="${POSTGRES_USER:-erp}"

mkdir -p "$OUT_DIR"

# Use custom format, includes large objects by default when using pg_dump.
pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -F c -f "$OUT_DIR/${DB_NAME}_${TS}.dump" "$DB_NAME"

