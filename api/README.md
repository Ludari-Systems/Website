# /api – Discord-Login & Map-Downloads

PHP-Endpoints für den Login mit Discord und die Map-Downloads mit Account.
**Hier liegen keine Zugangsdaten.** Alles Geheime steht nur am Server in `/etc/ludari/config.php`.

| Datei | Wofür |
| --- | --- |
| `auth/login.php` | Startet den Discord-Login (`?return=/pfad/` = wohin danach) |
| `auth/callback.php` | Rücksprung von Discord, legt den User in `ludari_db.users` an, loggt ein |
| `auth/logout.php` | Logout (nur POST mit CSRF-Token) |
| `auth/me.php` | Login-Status + CSRF-Token für `/auth.js` |
| `maps/list.php` | Öffentliche Map-Liste aus `downloads` (ohne Dateipfade) |
| `maps/download.php` | Download nur mit Login, schreibt in `download_logs` |
| `site.php` | Öffentlich: Countdown-Einstellungen + sichtbare News für die Startseite |
| `admin/settings.php` | Countdown/Hype-Texte lesen und speichern (nur Admin) |
| `admin/news.php` | News anlegen, bearbeiten, löschen (Team + Admin) |
| `admin/stats.php` | Download-Statistik (nur Admin) |
| `admin/users.php` | User-Verwaltung: Rolle, sperren, MC lösen, löschen, Downloads pro User (nur Admin) |
| `profile.php` | Eigenes Profil: Account, MC-Link-Code für `/link`, MC lösen, eigene Downloads |
| `cron/cleanup.php` | Löschfristen (24 Monate) durchsetzen, nur per Kommandozeile/Cronjob |
| `lib/bootstrap.php` | Gemeinsame Helfer (Config, DB, Session, CSRF) |
| `config.sample.php` | Vorlage für `/etc/ludari/config.php` |

Voraussetzung: PHP 8.1+ mit `pdo_mysql` und `curl`, Tabellen aus `ludari_db_setup.sql`.

## Einmaliges Setup am Server

```bash
# 1. Config anlegen und ausfüllen (DB-Passwort von ludari_web, Discord Client-ID/Secret, deine Discord-ID)
mkdir -p /etc/ludari
cp /var/www/ludari/api/config.sample.php /etc/ludari/config.php
chown root:www-data /etc/ludari/config.php && chmod 640 /etc/ludari/config.php
nano /etc/ludari/config.php

# 2. Ordner für Login-Sessions (bleiben so 30 Tage gültig)
mkdir -p /var/lib/ludari/sessions
chown www-data:www-data /var/lib/ludari/sessions && chmod 700 /var/lib/ludari/sessions
```

3. Im [Discord Developer Portal](https://discord.com/developers/applications) bei der Ludwin-Application unter
   **OAuth2 → Redirects** eintragen: `https://ludari.at/api/auth/callback.php`

4. nginx: `/api/lib/` sperren (in den `server { … }`-Block, vor die PHP-Location), dann `nginx -t && systemctl reload nginx`:

```nginx
location ^~ /api/lib/ { return 404; }
location = /api/config.sample.php { return 404; }
```

PHP-Dateien unter `/api/` laufen über dieselbe `location ~ \.php$` wie `php/`, da muss nichts dazu.

## Löschfristen (Cronjob)

Die Datenschutzerklärung verspricht: Konten ohne Login seit 24 Monaten und alte E-Mail-Downloads (älter als 24 Monate)
werden gelöscht. Das passiert nach jedem Login automatisch, zuverlässig aber erst mit einem täglichen Cronjob:

```bash
echo '15 4 * * * www-data php /var/www/ludari/api/cron/cleanup.php >> /var/log/ludari-cleanup.log 2>&1' > /etc/cron.d/ludari-cleanup
touch /var/log/ludari-cleanup.log && chown www-data /var/log/ludari-cleanup.log
```

Admin-Konten werden nie automatisch gelöscht. Im Browser liefert `cron/cleanup.php` nur 404, sperren schadet trotzdem nicht:
`location ^~ /api/cron/ { return 404; }`

## Maps aus dem Web-Ordner holen (empfohlen)

Heute liegen die Map-Dateien unter `/var/www/ludari/<file_path>` und sind damit auch direkt per URL ohne Login ladbar.
Besser:

```bash
mkdir -p /srv/ludari
mv /var/www/ludari/maps /srv/ludari/maps      # Pfad so wie in downloads.file_path
```

und in `/etc/ludari/config.php` `'maps_base_dir' => '/srv/ludari'` setzen. Optional liefert nginx die Datei aus
(schneller bei großen Maps): `'maps_x_accel_prefix' => '/_ludari_maps'` und in nginx

```nginx
location /_ludari_maps/ { internal; alias /srv/ludari/; }
```

## Danach alt löschen

Sobald der Login läuft, werden diese Server-Dateien nicht mehr gebraucht:
`php/login.php`, `php/logout.php`, `php/download_tracking.php`, `php/request_download.php`, `php/download_map.php`, `php/get_maps.php`.
