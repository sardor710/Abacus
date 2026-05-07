#!/bin/bash
set -e

echo "Deploying Web 2.0 SPA to Nginx..."

# Update Nginx config
cp /home/nick/projects/abacus/web2.actra.uz.conf /etc/nginx/sites-available/actra.uz

# Prepare directory
mkdir -p /var/www/actra.uz
rm -rf /var/www/actra.uz/*

# Copy built SPA files
cp -r "/home/nick/projects/abacus/web 2.0/app/dist/"* /var/www/actra.uz/
chown -R www-data:www-data /var/www/actra.uz

# Test and reload Nginx
nginx -t
systemctl reload nginx

echo "Deployment complete."
