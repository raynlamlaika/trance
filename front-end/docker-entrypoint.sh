#!/bin/sh

set -eu

echo "Starting certificate generation..."

if [ -z "${LAN_IP:-}" ]; then
    echo "ERROR: LAN_IP environment variable is required"
    echo "Run 'make up' or './scripts/bootstrap-env.sh' first, or set LAN_IP explicitly."
    exit 1
fi

export CAROOT="${CAROOT:-/mkcert-ca}"

mkdir -p "$CAROOT" /etc/nginx/certs

mkcert -install

rm -f /etc/nginx/certs/server.pem /etc/nginx/certs/server-key.pem

mkcert \
    -cert-file /etc/nginx/certs/server.pem \
    -key-file /etc/nginx/certs/server-key.pem \
    localhost 127.0.0.1 "$LAN_IP"

chmod 644 /etc/nginx/certs/server.pem
chmod 600 /etc/nginx/certs/server-key.pem

echo "Certificates generated successfully!"
echo "Starting Nginx..."

exec nginx -g "daemon off;"
