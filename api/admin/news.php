<?php
// News verwalten: GET = alle News, POST = create/update/delete (Team + Admin)
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

ludari_session_start();
$user = ludari_require_role(['team', 'admin']);
$db = ludari_db();

function ludari_news_list(PDO $db): array
{
    return $db->query(
        'SELECT n.id, n.title, n.body, n.published_at, n.is_visible, n.is_pinned, n.updated_at,
                COALESCE(u.display_name, u.discord_name) AS author
         FROM news n LEFT JOIN users u ON u.id = COALESCE(n.updated_by, n.created_by)
         ORDER BY n.is_pinned DESC, n.published_at DESC, n.id DESC'
    )->fetchAll();
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    ludari_json(['success' => true, 'news' => ludari_news_list($db)]);
}

ludari_require_post_with_csrf();
$in = ludari_json_body();
$action = (string) ($in['action'] ?? '');
$id = filter_var($in['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

if ($action === 'delete') {
    if (!$id) {
        ludari_json(['success' => false, 'message' => 'Ungültige News.'], 422);
    }
    $db->prepare('DELETE FROM news WHERE id = ?')->execute([$id]);
    ludari_audit((int) $user['id'], 'news.delete', "news:$id");
    ludari_json(['success' => true, 'news' => ludari_news_list($db)]);
}

if ($action !== 'create' && $action !== 'update') {
    ludari_json(['success' => false, 'message' => 'Unbekannte Aktion.'], 422);
}

$title = trim((string) ($in['title'] ?? ''));
$body = trim((string) ($in['body'] ?? ''));
$date = (string) ($in['published_at'] ?? '');
$visible = !empty($in['is_visible']) ? 1 : 0;
$pinned = !empty($in['is_pinned']) ? 1 : 0;

if ($title === '' || mb_strlen($title) > 120) {
    ludari_json(['success' => false, 'message' => 'Titel fehlt oder ist länger als 120 Zeichen.'], 422);
}
if ($body === '' || mb_strlen($body) > 2000) {
    ludari_json(['success' => false, 'message' => 'Text fehlt oder ist länger als 2000 Zeichen.'], 422);
}
$d = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
if (!$d || $d->format('Y-m-d') !== $date) {
    ludari_json(['success' => false, 'message' => 'Ungültiges Datum.'], 422);
}

if ($action === 'create') {
    $db->prepare(
        'INSERT INTO news (title, body, published_at, is_visible, is_pinned, created_by, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    )->execute([$title, $body, $date, $visible, $pinned, $user['id'], $user['id']]);
    $id = (int) $db->lastInsertId();
    ludari_audit((int) $user['id'], 'news.create', "news:$id", ['title' => $title]);
} else {
    if (!$id) {
        ludari_json(['success' => false, 'message' => 'Ungültige News.'], 422);
    }
    $db->prepare(
        'UPDATE news SET title = ?, body = ?, published_at = ?, is_visible = ?, is_pinned = ?, updated_by = ? WHERE id = ?'
    )->execute([$title, $body, $date, $visible, $pinned, $user['id'], $id]);
    ludari_audit((int) $user['id'], 'news.update', "news:$id", ['title' => $title]);
}

ludari_json(['success' => true, 'news' => ludari_news_list($db)]);
