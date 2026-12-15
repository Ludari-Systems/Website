<?php
// Vorlage für die Server-Config. NICHT hier ausfüllen!
// Am Server kopieren nach /etc/ludari/config.php (Rechte 640, Gruppe www-data)
// und dort die echten Werte eintragen. Diese Datei enthält absichtlich keine Secrets.
return [
    // Öffentliche Adresse der Website, ohne Slash am Ende
    'site_url' => 'https://ludari.at',

    // MySQL/MariaDB: eingeschränkter User aus ludari_db_setup.sql (nicht root!)
    'db' => [
        'host' => 'localhost',
        'name' => 'ludari_db',
        'user' => 'ludari_web',
        'pass' => '',
    ],

    // Discord-Application (Ludwin): Developer Portal -> OAuth2
    // Redirect-URL dort eintragen: https://ludari.at/api/auth/callback.php
    'discord' => [
        'client_id'     => '',
        'client_secret' => '',
    ],

    // Discord-IDs, die beim Login automatisch Admin werden (Zahlen als Strings)
    'admin_discord_ids' => [
        // '123456789012345678',
    ],

    // Ordner, relativ zu dem die file_path-Werte aus der Tabelle "downloads" gelten.
    // Heute: '/var/www/ludari'. Empfohlen: Maps nach /srv/ludari verschieben,
    // damit sie nicht mehr direkt per URL (ohne Login) erreichbar sind.
    'maps_base_dir' => '/var/www/ludari',

    // Optional: Auslieferung über nginx (X-Accel-Redirect) statt über PHP.
    // Leer lassen = PHP schickt die Datei selbst. Siehe api/README.md.
    'maps_x_accel_prefix' => '',

    // Eigener Ordner für Login-Sessions (muss www-data gehören).
    // Leer lassen = PHP-Standard. Achtung: Debian räumt den Standard-Ordner
    // nach ~24 Min Inaktivität auf, dann wären User schnell wieder ausgeloggt.
    'session_path' => '/var/lib/ludari/sessions',

    // Cookie nur über HTTPS schicken. Nur zum lokalen Testen auf false setzen.
    'cookie_secure' => true,
];
