<?php
/**
 * Create a new API token for the admin user (Matumi bootstrap token).
 * Run from project root: php scripts/create-matumi-bootstrap-token.php
 */
$matomoDir = dirname(__DIR__) . '/matomo';
chdir($matomoDir);

define('PIWIK_DOCUMENT_ROOT', $matomoDir);
define('PIWIK_INCLUDE_PATH', $matomoDir);
define('PIWIK_USER_PATH', $matomoDir);
require_once PIWIK_INCLUDE_PATH . '/core/bootstrap.php';

$env = new \Piwik\Application\Environment(null);
$env->init();

$db = \Piwik\Db::get();
$salt = \Piwik\SettingsPiwik::getSalt();

// Remove any existing Matumi Frontend Token for admin
$db->query('DELETE FROM matomo_user_token_auth WHERE login = ? AND description = ?', ['admin', 'Matumi Frontend Token']);

$rawToken = bin2hex(random_bytes(16));
$hash = hash('sha512', $rawToken . $salt);

$db->query(
    'INSERT INTO matomo_user_token_auth (login, description, password, hash_algo, date_created, system_token) VALUES (?, ?, ?, ?, ?, 0)',
    ['admin', 'Matumi Frontend Token', $hash, 'sha512', date('Y-m-d H:i:s')]
);

echo "New MATOMO_BOOTSTRAP_TOKEN=$rawToken\n";
echo "Add this to server/.env as MATOMO_BOOTSTRAP_TOKEN=$rawToken\n";
