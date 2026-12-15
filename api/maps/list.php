<?php
// Öffentliche Map-Liste (ohne Dateipfade)
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

try {
    $maps = ludari_db()->query(
        'SELECT id, map_name, description, mc_version, file_size FROM downloads ORDER BY id ASC'
    )->fetchAll();
} catch (Throwable $e) {
    error_log('Ludari: Maps laden fehlgeschlagen: ' . $e->getMessage());
    ludari_json(['success' => false, 'message' => 'Maps konnten nicht geladen werden.'], 503);
}

header('Cache-Control: public, max-age=60');
header('Content-Type: application/json; charset=utf-8');
echo json_encode(['success' => true, 'maps' => $maps], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
