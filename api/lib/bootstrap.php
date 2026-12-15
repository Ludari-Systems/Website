<?php
// Gemeinsame Helfer für alles unter /api. Enthält keine Zugangsdaten:
// die kommen aus /etc/ludari/config.php (Pfad per Umgebungsvariable LUDARI_CONFIG änderbar).
declare(strict_types=1);

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

const LUDARI_SESSION_LIFETIME = 60 * 60 * 24 * 30; // 30 Tage

function ludari_config(): array
{
    static $config = null;
    if ($config === null) {
        $path = getenv('LUDARI_CONFIG') ?: '/etc/ludari/config.php';
        if (!is_file($path)) {
            error_log("Ludari: Konfiguration fehlt ($path)");
            http_response_code(500);
            exit('Serverkonfiguration fehlt.');
        }
        $config = require $path;
    }
    return $config;
}

function ludari_db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $c = ludari_config()['db'];
        $dsn = "mysql:host={$c['host']};dbname={$c['name']};charset=utf8mb4";
        $pdo = new PDO($dsn, $c['user'], $c['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}

function ludari_session_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $config = ludari_config();
    $path = $config['session_path'] ?? '';
    if ($path !== '') {
        if (!is_dir($path)) {
            @mkdir($path, 0700, true);
        }
        session_save_path($path);
        // Eigener Ordner -> PHP räumt selbst auf (Debians Cronjob kennt ihn nicht)
        ini_set('session.gc_probability', '1');
        ini_set('session.gc_divisor', '1000');
    }
    ini_set('session.gc_maxlifetime', (string) LUDARI_SESSION_LIFETIME);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('ludari_sid');
    session_set_cookie_params([
        'lifetime' => LUDARI_SESSION_LIFETIME,
        'path' => '/',
        'secure' => (bool) ($config['cookie_secure'] ?? true),
        'httponly' => true,
        // Lax statt Strict: sonst fehlt das Cookie beim Rücksprung von Discord
        'samesite' => 'Lax',
    ]);
    session_start();
}

function ludari_json(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ludari_redirect(string $location): void
{
    header('Cache-Control: no-store');
    header('Location: ' . $location, true, 302);
    exit;
}

// Nur interne Pfade wie "/maps/" zulassen, keine fremden Domains (kein Open Redirect)
function ludari_safe_return(?string $path): string
{
    $path = (string) $path;
    if ($path === '' || $path[0] !== '/' || str_starts_with($path, '//')
        || str_contains($path, '\\') || preg_match('/[\x00-\x1F\x7F]/', $path)) {
        return '/';
    }
    return $path;
}

function ludari_csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function ludari_require_post_with_csrf(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        ludari_json(['success' => false, 'message' => 'Nur POST erlaubt.'], 405);
    }
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && $origin !== rtrim(ludari_config()['site_url'], '/')) {
        ludari_json(['success' => false, 'message' => 'Ungültige Herkunft.'], 403);
    }
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['csrf'] ?? '');
    if (!is_string($sent) || empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $sent)) {
        ludari_json(['success' => false, 'message' => 'Sitzung abgelaufen, bitte Seite neu laden.'], 403);
    }
}

// Eingeloggten User frisch aus der DB holen (Rolle/Sperre wirken so sofort)
function ludari_current_user(): ?array
{
    static $user = false;
    if ($user !== false) {
        return $user;
    }
    $user = null;
    $id = $_SESSION['user_id'] ?? null;
    if (!is_int($id)) {
        return null;
    }
    $stmt = ludari_db()->prepare(
        'SELECT id, discord_id, discord_name, display_name, avatar_hash, role,
                minecraft_uuid, minecraft_name, minecraft_linked_at, is_banned, created_at
         FROM users WHERE id = ?'
    );
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row || (int) $row['is_banned'] === 1) {
        ludari_logout();
        return null;
    }
    $user = $row;
    return $user;
}

function ludari_logout(): void
{
    $_SESSION = [];
    if (session_status() === PHP_SESSION_ACTIVE) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 3600,
            'path' => $p['path'],
            'secure' => $p['secure'],
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_destroy();
    }
}

function ludari_avatar_url(array $user): ?string
{
    if (empty($user['avatar_hash'])) {
        return null;
    }
    $ext = str_starts_with($user['avatar_hash'], 'a_') ? 'gif' : 'png';
    return sprintf('https://cdn.discordapp.com/avatars/%s/%s.%s?size=64',
        $user['discord_id'], rawurlencode($user['avatar_hash']), $ext);
}

// Kleiner HTTP-Client für die Discord-API. Nutzt curl, wenn installiert,
// sonst die eingebauten PHP-Streams (kein Zusatzpaket nötig).
function ludari_http(string $method, string $url, array $headers = [], ?array $form = null): array
{
    $headers = array_merge(['Accept: application/json', 'User-Agent: LudariWebsite (https://ludari.at, 1.0)'], $headers);
    $payload = $form === null ? null : http_build_query($form);

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        $opts = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_CUSTOMREQUEST => $method,
        ];
        if ($payload !== null) {
            $opts[CURLOPT_POSTFIELDS] = $payload;
        }
        curl_setopt_array($ch, $opts);
        $body = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        $error = curl_error($ch);
        curl_close($ch);
    } else {
        $context = stream_context_create(['http' => [
            'method' => $method,
            'header' => implode("\r\n", $headers),
            'content' => $payload ?? '',
            'timeout' => 10,
            'ignore_errors' => true, // auch bei 4xx den Body lesen
        ]]);
        $body = @file_get_contents($url, false, $context);
        $status = 0;
        foreach ($http_response_header ?? [] as $line) {
            if (preg_match('#^HTTP/\S+\s+(\d{3})#', $line, $m)) {
                $status = (int) $m[1]; // letzte Statuszeile zählt (nach Redirects)
            }
        }
        $error = $body === false ? (error_get_last()['message'] ?? 'unbekannt') : '';
    }

    if ($body === false) {
        error_log("Ludari: HTTP-Fehler bei $url: $error");
        return [0, null];
    }
    return [$status, json_decode((string) $body, true)];
}

function ludari_discord_api(): string
{
    // Nur zum lokalen Testen überschreibbar
    return rtrim(ludari_config()['discord']['api_base'] ?? 'https://discord.com/api/v10', '/');
}

function ludari_audit(?int $userId, string $action, ?string $target = null, ?array $details = null): void
{
    try {
        $stmt = ludari_db()->prepare('INSERT INTO audit_log (user_id, action, target, details) VALUES (?, ?, ?, ?)');
        $stmt->execute([$userId, $action, $target, $details === null ? null : json_encode($details, JSON_UNESCAPED_UNICODE)]);
    } catch (Throwable $e) {
        error_log('Ludari: Audit-Log fehlgeschlagen: ' . $e->getMessage());
    }
}

// Für JSON-Endpoints: eingeloggt + passende Rolle, sonst 401/403
function ludari_require_role(array $roles): array
{
    $user = ludari_current_user();
    if ($user === null) {
        ludari_json(['success' => false, 'message' => 'Bitte einloggen.'], 401);
    }
    if (!in_array($user['role'], $roles, true)) {
        ludari_json(['success' => false, 'message' => 'Keine Berechtigung.'], 403);
    }
    return $user;
}

// JSON-Body eines POST-Requests lesen
function ludari_json_body(): array
{
    $data = json_decode((string) file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

// Wiener Ortszeit "2027-01-01T18:00" -> ISO mit Offset, sonst null
function ludari_vienna_iso(?string $local): ?string
{
    if ($local === null || $local === '') {
        return null;
    }
    $dt = DateTimeImmutable::createFromFormat('!Y-m-d\TH:i', substr($local, 0, 16), new DateTimeZone('Europe/Vienna'));
    return $dt ? $dt->format(DATE_ATOM) : null;
}

const LUDARI_HYPE_KEYS = [
    'countdown_target', 'hype_title', 'hype_hint', 'hype_done_text',
    'hype_title_en', 'hype_hint_en', 'hype_done_text_en',
];

// Gibt es die englischen News-Spalten schon? (kommen per SQL-Update dazu)
function ludari_news_has_en(): bool
{
    static $has = null;
    if ($has === null) {
        try {
            $has = (bool) ludari_db()->query("SHOW COLUMNS FROM news LIKE 'title_en'")->fetch();
        } catch (Throwable $e) {
            $has = false;
        }
    }
    return $has;
}

function ludari_settings(array $keys): array
{
    $in = implode(',', array_fill(0, count($keys), '?'));
    $stmt = ludari_db()->prepare("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ($in)");
    $stmt->execute($keys);
    $out = array_fill_keys($keys, null);
    foreach ($stmt->fetchAll() as $row) {
        $out[$row['setting_key']] = $row['setting_value'];
    }
    return $out;
}

// Löschfristen laut Datenschutzerklärung (24 Monate).
// Läuft nach jedem Login (api/auth/callback.php) und per Cronjob (api/cron/cleanup.php).
const LUDARI_RETENTION_MONTHS = 24;

function ludari_retention_cleanup(): array
{
    $db = ludari_db();
    $months = LUDARI_RETENTION_MONTHS;

    // Konten ohne Login seit 24 Monaten (Admins nie automatisch).
    // Downloads/Audit bleiben anonym erhalten (ON DELETE SET NULL).
    $users = $db->prepare(
        "DELETE FROM users
         WHERE role <> 'admin' AND COALESCE(last_login_at, created_at) < NOW() - INTERVAL $months MONTH"
    );
    $users->execute();

    // Alte E-Mail-Downloads (vor dem Discord-Login) 24 Monate nach dem Download
    $emails = $db->prepare(
        "DELETE FROM download_logs
         WHERE user_id IS NULL AND user_email IS NOT NULL AND download_time < NOW() - INTERVAL $months MONTH"
    );
    $emails->execute();

    // Abgelaufene Minecraft-Link-Codes
    $codes = $db->prepare('DELETE FROM mc_link_codes WHERE expires_at <= NOW()');
    $codes->execute();

    $result = [
        'users' => $users->rowCount(),
        'email_downloads' => $emails->rowCount(),
        'link_codes' => $codes->rowCount(),
    ];
    if ($result['users'] > 0 || $result['email_downloads'] > 0) {
        ludari_audit(null, 'cleanup.retention', null, $result);
    }
    return $result;
}
