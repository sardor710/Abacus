#!/bin/bash
set -e

echo "Restoring Nginx configurations..."
cp /home/nick/projects/abacus/web-landing/nginx.conf /etc/nginx/sites-available/actra.uz
cp /home/nick/projects/abacus/web-admin/nginx-web3.conf /etc/nginx/sites-available/web3.actra.uz

nginx -t
systemctl reload nginx
echo "Nginx reloaded successfully."
