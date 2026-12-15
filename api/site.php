<?php
// Öffentliche Daten für die Startseite: Countdown-Einstellungen + sichtbare News
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

try {
    $settings = ludari_settings(LUDARI_HYPE_KEYS);
    $news = ludari_db()->query(
        'SELECT id, title, body, published_at, is_pinned FROM news
         WHERE is_visible = 1 ORDER BY is_pinned DESC, published_at DESC, id DESC LIMIT 5'
    )->fetchAll();
} catch (Throwable $e) {
    error_log('Ludari: site.php fehlgeschlagen: ' . $e->getMessage());
    ludari_json(['success' => false], 503);
}

header('Cache-Control: public, max-age=60');
header('Content-Type: application/json; charset=utf-8');
echo json_encode([
    'success' => true,
    'hype' => [
        'countdown_target' => ludari_vienna_iso($settings['countdown_target']),
        'title' => $settings['hype_title'],
        'hint' => $settings['hype_hint'],
        'done_text' => $settings['hype_done_text'],
    ],
    'news' => array_map(fn ($n) => [
        'id' => (int) $n['id'],
        'title' => $n['title'],
        'body' => $n['body'],
        'date' => $n['published_at'],
        'pinned' => (bool) $n['is_pinned'],
    ], $news),
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
