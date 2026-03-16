#!/bin/bash
set -e

echo "=== Matumi Apache Setup ==="

# Copy vhost config
cp /home/buengenio/Projects/Mutami/matomo-vhost.conf /etc/apache2/sites-available/010-matomo-anthill.conf
echo "[1/4] Vhost config copied"

# Enable the site
a2ensite 010-matomo-anthill.conf
echo "[2/4] Site enabled"

# Enable required modules
a2enmod proxy_fcgi rewrite headers
echo "[3/4] Required modules enabled"

# Test config
apache2ctl configtest
echo "[4/4] Config test passed"

# Reload Apache
systemctl reload apache2
echo ""
echo "=== Done! ==="
echo "Matomo should now be accessible at: http://matomo.anthill.hk"
echo ""
echo "To add HTTPS with Let's Encrypt, run:"
echo "  sudo certbot --apache -d matomo.anthill.hk"
