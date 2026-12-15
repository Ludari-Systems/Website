<?php
// Map-Download nur mit Login. Aufruf: /api/maps/download.php?id=3
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

ludari_session_start();
$config = ludari_config();

$mapId = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
if ($mapId === false || $mapId === null) {
    http_response_code(400);
    exit('Ungültige Map.');
}

$user = ludari_current_user();
if ($user === null) {
    // Erst einloggen, danach zurück auf die Maps-Seite
    ludari_redirect('/api/auth/login.php?return=' . rawurlencode('/maps/'));
}

$stmt = ludari_db()->prepare('SELECT id, map_name, file_path FROM downloads WHERE id = ?');
$stmt->execute([$mapId]);
$map = $stmt->fetch();
if (!$map || $map['file_path'] === '' || $map['file_path'] === null) {
    http_response_code(404);
    exit('Map nicht gefunden.');
}

// Datei muss innerhalb von maps_base_dir liegen (kein ../ Ausbruch)
$base = realpath($config['maps_base_dir'] ?? '');
$relative = ltrim((string) $map['file_path'], '/');
$full = $base === false ? false : realpath($base . '/' . $relative);
if ($full === false || !str_starts_with($full, $base . DIRECTORY_SEPARATOR) || !is_file($full)) {
    error_log('Ludari: Map-Datei fehlt oder liegt außerhalb von maps_base_dir: ' . $map['file_path']);
    http_response_code(404);
    exit('Die Datei ist gerade nicht verfügbar. Bitte melde dich beim Team.');
}

try {
    ludari_db()->prepare(
        'INSERT INTO download_logs (map_id, user_id, is_verified, download_time) VALUES (?, ?, TRUE, NOW())'
    )->execute([$mapId, $user['id']]);
} catch (Throwable $e) {
    // Download trotzdem erlauben, nur das Logging ist fehlgeschlagen
    error_log('Ludari: Download-Log fehlgeschlagen: ' . $e->getMessage());
}

$filename = basename($full);
$asciiName = preg_replace('/[^A-Za-z0-9._-]/', '_', $filename);
header('Content-Type: application/octet-stream');
header('Content-Disposition: attachment; filename="' . $asciiName . '"; filename*=UTF-8\'\'' . rawurlencode($filename));
header('X-Content-Type-Options: nosniff');
header('Cache-Control: private, no-store');

$accelPrefix = $config['maps_x_accel_prefix'] ?? '';
if ($accelPrefix !== '') {
    // nginx liefert die Datei aus (internal location, siehe api/README.md)
    $rel = substr($full, strlen($base) + 1);
    header('X-Accel-Redirect: ' . rtrim($accelPrefix, '/') . '/' . implode('/', array_map('rawurlencode', explode('/', $rel))));
    exit;
}

header('Content-Length: ' . filesize($full));
while (ob_get_level() > 0) {
    ob_end_clean();
}
readfile($full);
exit;
