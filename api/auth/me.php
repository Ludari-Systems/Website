<?php
// Login-Status für die Navigation: wer bin ich + CSRF-Token
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

// Ohne Session-Cookie gar keine Session anlegen (spart Dateien für Besucher ohne Login)
if (!isset($_COOKIE['ludari_sid'])) {
    ludari_json(['logged_in' => false]);
}

ludari_session_start();
try {
    $user = ludari_current_user();
} catch (Throwable $e) {
    error_log('Ludari: DB-Fehler in me.php: ' . $e->getMessage());
    ludari_json(['logged_in' => false, 'error' => true], 503);
}

if ($user === null) {
    ludari_json(['logged_in' => false]);
}

ludari_json([
    'logged_in' => true,
    'csrf' => ludari_csrf_token(),
    'user' => [
        'name' => $user['display_name'] ?: $user['discord_name'],
        'username' => $user['discord_name'],
        'avatar' => ludari_avatar_url($user),
        'role' => $user['role'],
        'minecraft_name' => $user['minecraft_name'],
    ],
]);
