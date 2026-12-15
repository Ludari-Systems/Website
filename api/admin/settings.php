<?php
// Countdown / Hype-Texte lesen (GET) und speichern (POST, nur Admin)
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

ludari_session_start();
$user = ludari_require_role(['admin']);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    ludari_json(['success' => true, 'settings' => ludari_settings(LUDARI_HYPE_KEYS)]);
}

ludari_require_post_with_csrf();
$in = ludari_json_body();

$target = trim((string) ($in['countdown_target'] ?? ''));
if ($target !== '' && ludari_vienna_iso($target) === null) {
    ludari_json(['success' => false, 'message' => 'Ungültiges Datum.'], 422);
}
$values = [
    'countdown_target' => $target === '' ? null : substr($target, 0, 16),
    'hype_title' => mb_substr(trim((string) ($in['hype_title'] ?? '')), 0, 120),
    'hype_hint' => mb_substr(trim((string) ($in['hype_hint'] ?? '')), 0, 300),
    'hype_done_text' => mb_substr(trim((string) ($in['hype_done_text'] ?? '')), 0, 120),
    'hype_title_en' => mb_substr(trim((string) ($in['hype_title_en'] ?? '')), 0, 120),
    'hype_hint_en' => mb_substr(trim((string) ($in['hype_hint_en'] ?? '')), 0, 300),
    'hype_done_text_en' => mb_substr(trim((string) ($in['hype_done_text_en'] ?? '')), 0, 120),
];

$stmt = ludari_db()->prepare(
    'INSERT INTO site_settings (setting_key, setting_value, updated_by) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by)'
);
foreach ($values as $key => $value) {
    $stmt->execute([$key, $value === '' ? null : $value, $user['id']]);
}
ludari_audit((int) $user['id'], 'settings.hype', null, $values);
ludari_json(['success' => true, 'settings' => ludari_settings(LUDARI_HYPE_KEYS)]);
