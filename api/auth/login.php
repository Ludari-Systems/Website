<?php
// Startet den Discord-Login. Aufruf: /api/auth/login.php?return=/maps/
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

ludari_session_start();
$config = ludari_config();

$state = bin2hex(random_bytes(16));
$_SESSION['oauth_state'] = $state;
$_SESSION['oauth_started'] = time();
$_SESSION['oauth_return'] = ludari_safe_return($_GET['return'] ?? '/');

$params = http_build_query([
    'client_id' => $config['discord']['client_id'],
    'redirect_uri' => rtrim($config['site_url'], '/') . '/api/auth/callback.php',
    'response_type' => 'code',
    'scope' => 'identify',
    'state' => $state,
    'prompt' => 'none', // Wer schon zugestimmt hat, muss nicht nochmal bestätigen
]);

ludari_redirect('https://discord.com/oauth2/authorize?' . $params);
