<?php
// Löscht Daten nach Ablauf der Fristen aus der Datenschutzerklärung.
// Nur per Kommandozeile (Cronjob), nie über den Browser:
//   15 4 * * * www-data php /var/www/ludari/api/cron/cleanup.php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../lib/bootstrap.php';

try {
    $r = ludari_retention_cleanup();
    echo date('c') . " Aufgeräumt: {$r['users']} Konten, {$r['email_downloads']} alte E-Mail-Downloads, {$r['link_codes']} Link-Codes\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Ludari: Aufräumen fehlgeschlagen: ' . $e->getMessage() . "\n");
    exit(1);
}
