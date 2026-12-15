<?php
// Öffentliche Daten für die Startseite: Countdown-Einstellungen + sichtbare News
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

try {
    $settings = ludari_settings(LUDARI_HYPE_KEYS);
    $en = ludari_news_has_en() ? ', title_en, body_en' : '';
    $news = ludari_db()->query(
        "SELECT id, title, body, published_at, is_pinned$en FROM news
         WHERE is_visible = 1 ORDER BY is_pinned DESC, published_at DESC, id DESC LIMIT 5"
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
        'title_en' => $settings['hype_title_en'],
        'hint_en' => $settings['hype_hint_en'],
        'done_text_en' => $settings['hype_done_text_en'],
    ],
    'news' => array_map(fn ($n) => [
        'id' => (int) $n['id'],
        'title' => $n['title'],
        'body' => $n['body'],
        'title_en' => $n['title_en'] ?? null,
        'body_en' => $n['body_en'] ?? null,
        'date' => $n['published_at'],
        'pinned' => (bool) $n['is_pinned'],
    ], $news),
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
