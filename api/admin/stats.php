<?php
// Download-Statistik (nur Admin). Zählt alte E-Mail-Downloads und neue Account-Downloads.
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

ludari_session_start();
ludari_require_role(['admin']);
$db = ludari_db();

$perMap = $db->query(
    "SELECT d.id, d.map_name,
            COUNT(dl.id) AS downloads,
            COUNT(DISTINCT COALESCE(CONCAT('u', dl.user_id), dl.user_email)) AS people,
            SUM(dl.download_time >= NOW() - INTERVAL 30 DAY) AS last30,
            MAX(dl.download_time) AS last_download
     FROM downloads d
     LEFT JOIN download_logs dl ON dl.map_id = d.id AND dl.is_verified = TRUE
     GROUP BY d.id, d.map_name
     ORDER BY downloads DESC, d.id ASC"
)->fetchAll();

$weekly = $db->query(
    "SELECT DATE_FORMAT(DATE_SUB(DATE(download_time), INTERVAL WEEKDAY(download_time) DAY), '%Y-%m-%d') AS week,
            COUNT(*) AS downloads
     FROM download_logs
     WHERE is_verified = TRUE AND download_time >= DATE_SUB(CURDATE(), INTERVAL 12 WEEK)
     GROUP BY week ORDER BY week"
)->fetchAll();

$recent = $db->query(
    "SELECT d.map_name, dl.download_time,
            COALESCE(u.display_name, u.discord_name) AS name, u.minecraft_name,
            CASE WHEN dl.user_id IS NULL THEN dl.user_email END AS email
     FROM download_logs dl
     JOIN downloads d ON d.id = dl.map_id
     LEFT JOIN users u ON u.id = dl.user_id
     WHERE dl.is_verified = TRUE
     ORDER BY dl.download_time DESC LIMIT 100"
)->fetchAll();

$totals = $db->query(
    "SELECT COUNT(*) AS downloads,
            COUNT(DISTINCT COALESCE(CONCAT('u', user_id), user_email)) AS people,
            (SELECT COUNT(*) FROM users) AS accounts
     FROM download_logs WHERE is_verified = TRUE"
)->fetch();

ludari_json([
    'success' => true,
    'totals' => array_map('intval', $totals),
    'per_map' => array_map(fn ($r) => [
        'map_name' => $r['map_name'],
        'downloads' => (int) $r['downloads'],
        'people' => (int) $r['people'],
        'last30' => (int) $r['last30'],
        'last_download' => $r['last_download'],
    ], $perMap),
    'weekly' => array_map(fn ($r) => ['week' => $r['week'], 'downloads' => (int) $r['downloads']], $weekly),
    'recent' => $recent,
]);
