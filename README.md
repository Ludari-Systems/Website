<div align="center">

<a href="https://ludari.at"><img src="media/header.png" alt="Ludari" width="460"></a>

### 🟪 Die Website vom Ludari Minecraft-Server aus Österreich 🇦🇹

[![Website](https://img.shields.io/website?style=for-the-badge&url=https%3A%2F%2Fludari.at&up_message=online&down_message=offline&label=ludari.at&color=brightgreen)](https://ludari.at)
[![Discord](https://img.shields.io/badge/Discord-joinen-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.ludari.at)
[![Server-IP](https://img.shields.io/badge/IP-ludari.at-e75fe6?style=for-the-badge&logo=minecraft&logoColor=white)](https://ludari.at)
[![Sicherheitscheck](https://img.shields.io/github/actions/workflow/status/Ludari-Systems/Website/security-check.yml?branch=main&style=for-the-badge&label=Sicherheitscheck)](https://github.com/Ludari-Systems/Website/actions/workflows/security-check.yml)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![PHP](https://img.shields.io/badge/PHP_8.1+-777BB4?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![nginx](https://img.shields.io/badge/nginx-009639?style=flat-square&logo=nginx&logoColor=white)
![Self-hosted](https://img.shields.io/badge/self--hosted-🏠-555?style=flat-square)

[🌐 Website](https://ludari.at) · [💬 Discord](https://discord.ludari.at) · [📖 Regeln](https://ludari.at/regeln.html) · [📊 Stats](https://ludari.at/stats/)

</div>

---

## 👋 Was ist das hier?

Das ist der komplette Code von **[ludari.at](https://ludari.at)**, der Website zu unserem Minecraft-Server **Ludari**.
Ludari ist ein privates Hobbyprojekt, keine Firma 🫶. Alles läuft **selbst gehostet zuhause**: Webserver, Datenbank
und Minecraft-Server, kein externer Hoster.

Kein React, kein Build-Step, kein Bloat: reines **HTML, CSS & Vanilla JS** im Frontend, ein schlankes **PHP-Backend**
für Login & Co., fertig. 🚀

<div align="center">
<img src=".github/readme/home.jpg" alt="Startseite Desktop" width="72%">
&nbsp;
<img src=".github/readme/mobile.jpg" alt="Startseite am Handy" width="22%">
</div>

---

## ✨ Features

| | Feature | Was es macht |
| :-: | --- | --- |
| 🎨 | **Pixel-Design V3.1** | Minecraft-Look mit pixeligen Boxen und der Schrift *Pixelify Sans*, alle Fonts lokal gehostet (kein Google Fonts) |
| 🟢 | **Live-Serverstatus** | Online-Status, Spielerzahl und Version direkt auf der Startseite |
| 🔐 | **Discord-Login** | Einloggen mit dem Discord-Account, Session bleibt 30 Tage |
| 👤 | **Profilseite** | Eigener Account, eigene Downloads, Minecraft-Account verknüpfen |
| 🔗 | **MC-Linking** | Code auf `/profil/` holen, ingame `/link <code>` tippen, fertig. Läuft über das **LudariLink**-Plugin (Purpur) |
| 🗺️ | **Alte Maps** | Vergangene Ludari-Welten zum Download, nur mit Account |
| 📖 | **Regelwerk mit Suche** | Inhaltsverzeichnis, Live-Suche, aufklappbare Abschnitte und „NEU“-Marker |
| 🛠️ | **Admin-Panel** | Unter `/admin/`: Countdown, News, Download-Statistik und User-Verwaltung (Rollen, sperren, MC lösen) |
| 🌍 | **Deutsch & Englisch** | Sprachwahl oben rechts, Übersetzungen zentral in `i18n.js` |
| 🤖 | **Ludwin Bot** | Showcase-Seite für unseren Discord-Bot mit Features, Commands und Leaderboard |
| 🧹 | **Datenschutz by Default** | Inaktive Accounts und alte Logs werden nach 24 Monaten automatisch per Cronjob gelöscht, kein Tracking, kein Cookie-Banner nötig |
| 🚚 | **Auto-Deploy** | Der Server holt sich neue Commits auf `main` selbst ab, ohne offene Ports oder Secrets |
| 📱 | **Responsive** | Sieht am PC, Tablet und Handy clean aus |

<div align="center">
<img src=".github/readme/regeln.jpg" alt="Regeln-Seite mit Suche" width="80%">
</div>

---

## 📁 Struktur

```text
.
├── 📄 index.html            Startseite mit Live-Status, Countdown & News
├── 📄 about.html            Über den Server
├── 📄 regeln.html           Regelwerk mit Suche
├── 📄 partner.html          Partner-Übersicht
├── 📄 ludwin.html           Ludwin Bot Showcase
├── 📄 404.html              Eigene 404-Seite
├── 📄 wartung.html          Wartungsseite
├── 📂 maps/                 Alte Maps (Download nur mit Login)
├── 📂 profil/               Eigenes Profil + MC-Verknüpfung
├── 📂 admin/                Admin-Panel (nur Team/Admin)
├── 📂 stats/                Server-Statistiken
├── 📂 impressum/            Impressum & Datenschutz
├── 📂 api/                  PHP-Backend: Login, Maps, Profil, Admin, Cron (OHNE Secrets)
├── 📄 script.js             Live-Status, API-Fetches & Animationen
├── 📄 auth.js               Login-Button & Account-Menü oben rechts
├── 📄 i18n.js               Alle Übersetzungen DE/EN
├── 📄 styles.css            Das komplette Design
├── 📂 fonts/                Pixelify Sans, Montserrat & Roboto lokal
├── 📂 media/                Bilder, Logos, Font Awesome (lokal)
├── 📂 deploy/               Auto-Deploy-Skript für den Server
└── 📂 .github/              Sicherheitscheck-Workflow + README-Bilder
```

> [!TIP]
> Neue Texte auf der Seite? Dann gleich einen englischen Eintrag in `i18n.js` mit anlegen, sonst bleibt's auf Englisch deutsch. 🇬🇧

---

## 🔒 Secrets bleiben draußen

Zugangsdaten landen **nie** im Repo. Punkt. 🙅

- 🗝️ Alles Geheime (DB-Passwort, Discord Client-Secret …) liegt nur am Server in `/etc/ludari/config.php`
- 📄 Im Repo gibt's nur die Vorlage `api/config.sample.php`
- 🚫 `php/`, `cache/` und `.env` stehen in der `.gitignore`
- 🛡️ Doppelt abgesichert: Die GitHub Action **Sicherheitscheck** und das Deploy-Skript brechen ab, sobald verdächtige Dateien im Repo auftauchen

---

## ⚙️ Setup

Das Backend-Setup (Config, Sessions, Discord-App, Datenbank, Cleanup-Cronjob, nginx) steht Schritt für Schritt in
**[`api/README.md`](api/README.md)**.

Kurz gesagt brauchst du: **nginx**, **PHP 8.1+** mit `pdo_mysql` und `curl`, eine **MySQL/MariaDB** und eine
Discord-Application für den Login.

Lokal reinschauen geht auch ohne Backend:

```bash
git clone https://github.com/Ludari-Systems/Website.git
cd Website
python3 -m http.server 8000   # dann http://localhost:8000 öffnen
```

Login, Profil und Admin brauchen natürlich die API, das Design siehst du aber sofort. 👀

---

## 🚚 Auto-Deploy

Der Server **holt sich Updates selbst** (Pull-Prinzip): Ein Cronjob schaut alle 2 Minuten, ob auf `main` was
Neues ist, und kopiert es per `rsync` in den Web-Ordner.

- 🔓 Kein offener Port, keine SSH-Keys, keine GitHub-Secrets
- ⬆️ Der Server lädt **nie** etwas zu GitHub hoch
- 🧹 Was nur am Server liegt, wird nicht gelöscht

<details>
<summary><b>Einmaliges Setup am Server (als root)</b></summary>

```bash
apt install -y git rsync
adduser --disabled-password --gecos "" deploy
usermod -aG www-data deploy
find /var/www/ludari -path /var/www/ludari/php -prune -o -exec chmod g+w {} +
find /var/www/ludari -path /var/www/ludari/php -prune -o -type d -exec chmod g+s {} +
curl -fsSL https://raw.githubusercontent.com/Ludari-Systems/Website/main/deploy/ludari-deploy.sh -o /home/deploy/ludari-deploy.sh
chown deploy:deploy /home/deploy/ludari-deploy.sh && chmod 755 /home/deploy/ludari-deploy.sh
su - deploy -c '/home/deploy/ludari-deploy.sh --force'
(crontab -u deploy -l 2>/dev/null; echo '*/2 * * * * /home/deploy/ludari-deploy.sh >> /home/deploy/deploy.log 2>&1') | crontab -u deploy -
```

Log anschauen: `tail -f /home/deploy/deploy.log`

</details>

---

## 🕹️ Design-Versionen

Falls mal was zurück soll, hier die wichtigsten Stände:

| Version | Was | Commit |
| --- | --- | --- |
| **V1** | Das Original-Design | [`f6e41d6`](https://github.com/Ludari-Systems/Website/commit/f6e41d6) |
| **V2** | Modernes Redesign | [`50e07a8`](https://github.com/Ludari-Systems/Website/commit/50e07a8) |
| **V3** | Zurück zum V1-Charakter, mit Fixes | [`b934639`](https://github.com/Ludari-Systems/Website/commit/b934639) |
| **V3.1** | Pixel-Schrift & pixelige MC-Boxen | [`3f31502`](https://github.com/Ludari-Systems/Website/commit/3f31502) |
| **V5** 🔥 | V3.1 + Discord-Login, Admin, Profil, MC-Link, DE/EN | `main` |

---

## 💜 Credits

Gebaut von **Sebastian** ([@RedSebREAL](https://github.com/RedSebREAL)), mit KI-Unterstützung 🤖.

- Schrift [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) unter der SIL Open Font License ([`fonts/PixelifySans-OFL.txt`](fonts/PixelifySans-OFL.txt))
- Icons von [Font Awesome Free](https://fontawesome.com) ([`media/fontawesome/LICENSE.txt`](media/fontawesome/LICENSE.txt))
- Minecraft ist eine Marke von Mojang/Microsoft. Ludari ist nicht offiziell mit Mojang verbunden.

<div align="center">

**Wir sehen uns auf `ludari.at`!** ⛏️

</div>
