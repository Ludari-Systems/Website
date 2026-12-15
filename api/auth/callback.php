<?php
// Rücksprung von Discord: Code gegen Token tauschen, User anlegen/aktualisieren, einloggen.
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

ludari_session_start();
$config = ludari_config();

// Egal was schiefgeht: nie eine weiße Seite, sondern zurück mit Fehlermeldung
set_exception_handler(function (Throwable $e): void {
    error_log('Ludari: Login-Fehler: ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    if (!headers_sent()) {
        header('Location: /?login=fehler', true, 302);
    }
    exit;
});

$return = ludari_safe_return($_SESSION['oauth_return'] ?? '/');
$expected = $_SESSION['oauth_state'] ?? '';
$started = (int) ($_SESSION['oauth_started'] ?? 0);
unset($_SESSION['oauth_state'], $_SESSION['oauth_started'], $_SESSION['oauth_return']);

function ludari_login_failed(string $return, string $reason): void
{
    $sep = str_contains($return, '?') ? '&' : '?';
    ludari_redirect($return . $sep . 'login=' . rawurlencode($reason));
}

if (isset($_GET['error'])) {
    ludari_login_failed($return, 'abgebrochen');
}

$state = $_GET['state'] ?? '';
$code = $_GET['code'] ?? '';
if (!is_string($state) || !is_string($code) || $expected === '' || $code === ''
    || !hash_equals($expected, $state) || time() - $started > 600) {
    ludari_login_failed($return, 'ungueltig');
}

$api = ludari_discord_api();

[$status, $token] = ludari_http('POST', $api . '/oauth2/token', ['Content-Type: application/x-www-form-urlencoded'], [
    'client_id' => $config['discord']['client_id'],
    'client_secret' => $config['discord']['client_secret'],
    'grant_type' => 'authorization_code',
    'code' => $code,
    'redirect_uri' => rtrim($config['site_url'], '/') . '/api/auth/callback.php',
]);
if ($status !== 200 || empty($token['access_token'])) {
    error_log("Ludari: Discord-Token-Tausch fehlgeschlagen (HTTP $status)");
    ludari_login_failed($return, 'fehler');
}

[$status, $me] = ludari_http('GET', $api . '/users/@me', ['Authorization: Bearer ' . $token['access_token']]);
unset($token); // Discord-Token wird nirgends gespeichert
if ($status !== 200 || !isset($me['id']) || !ctype_digit((string) $me['id'])) {
    error_log("Ludari: Discord /users/@me fehlgeschlagen (HTTP $status)");
    ludari_login_failed($return, 'fehler');
}

$discordId = (string) $me['id'];
$username = mb_substr((string) ($me['username'] ?? 'unbekannt'), 0, 64);
$globalName = isset($me['global_name']) ? mb_substr((string) $me['global_name'], 0, 64) : null;
$avatar = isset($me['avatar']) && preg_match('/^(a_)?[0-9a-f]{32}$/', (string) $me['avatar']) ? $me['avatar'] : null;

try {
    $db = ludari_db();
    $db->prepare(
        'INSERT INTO users (discord_id, discord_name, display_name, avatar_hash, last_login_at)
         VALUES (?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE discord_name = VALUES(discord_name), display_name = VALUES(display_name),
                                 avatar_hash = VALUES(avatar_hash), last_login_at = NOW()'
    )->execute([$discordId, $username, $globalName, $avatar]);

    $adminIds = array_map('strval', $config['admin_discord_ids'] ?? []);
    if (in_array($discordId, $adminIds, true)) {
        $db->prepare("UPDATE users SET role = 'admin', role_source = 'manual' WHERE discord_id = ?")
           ->execute([$discordId]);
    }

    $stmt = $db->prepare('SELECT id, is_banned FROM users WHERE discord_id = ?');
    $stmt->execute([$discordId]);
    $user = $stmt->fetch();
} catch (Throwable $e) {
    error_log('Ludari: DB-Fehler beim Login: ' . $e->getMessage());
    ludari_login_failed($return, 'fehler');
}

if (!$user || (int) $user['is_banned'] === 1) {
    ludari_login_failed($return, 'gesperrt');
}

// Löschfristen nebenbei durchsetzen (zusätzlich zum Cronjob), Login darf daran nie scheitern
try {
    ludari_retention_cleanup();
} catch (Throwable $e) {
    error_log('Ludari: Aufräumen fehlgeschlagen: ' . $e->getMessage());
}

session_regenerate_id(true);
$_SESSION['user_id'] = (int) $user['id'];
$_SESSION['login_at'] = time();
unset($_SESSION['csrf']); // neuer Token nach Login

ludari_redirect($return);
