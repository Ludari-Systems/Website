# 🌐 Ludari.at — Offizielle Website

<div align="center">

  ![Ludari Banner](https://img.shields.io/badge/Ludari-Systems-7289da?style=for-the-badge&logo=minecraft&logoColor=white)
  
  [![Website Status](https://img.shields.io/website?style=for-the-badge&url=https%3A%2F%2Fludari.at&up_message=online&down_message=offline&color=brightgreen)](https://ludari.at)
  [![Discord](https://img.shields.io/badge/Discord-Join%20Community-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://ludari.at)
  [![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/de/docs/Web/HTML)
  [![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/de/docs/Web/CSS)
  [![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/de/docs/Web/JavaScript)

  ### 🚀 Der offizielle Web-Auftritt des **Ludari Minecraft Netzwerks**!

  [🌐 Website besuchen](https://ludari.at) • [💬 Discord Server](https://ludari.at) • [🎮 Server IP: `ludari.at`](https://ludari.at)

</div>

---

## ✨ Features

- 🎮 **Live Server Status:** Automatische Anzeige von Live-Spielerzahlen & Online-Status.
- 📜 **Regelwerk & Infos:** Übersichtliche Serverregeln und Team-Informationen.
- 🤝 **Partner & Community:** Integrationen für Discord & Community-Bots (Ludwin).
- ⚡ **Lightweight & Fast:** Reines, performantes HTML5, CSS3 & JavaScript ohne bloatige Frameworks.
- 📱 **Responsive Design:** Sieht auf PC, Tablet & Smartphone clean aus.

---

## 📁 Repository Struktur

```text
.
├── 📄 index.html          # Hauptseite / Landingpage
├── 📄 about.html          # Über den Server + alte Maps zum Download
├── 📄 regeln.html         # Server-Regelwerk
├── 📄 partner.html        # Partner-Übersicht
├── 📄 ludwin.html         # Ludwin Bot Showcase (Features, Commands, Leaderboard)
├── 📂 maps/               # Alte Server-Maps zum Download (nur mit Discord-Login)
├── 📂 profil/             # Eigenes Profil: MC-Account verknüpfen, Stats, Downloads
├── 📄 404.html            # Custom 404 Fehlerseite
├── 📄 wartung.html        # Wartungsseite
├── 📂 impressum/          # Impressum & Datenschutz
├── 📄 script.js           # Live-Status, API-Fetches & Dynamics
├── 📄 auth.js             # Login-Button / User-Menü oben rechts
├── 📂 api/                # Discord-Login & Map-Downloads (PHP, OHNE Secrets, siehe api/README.md)
├── 📄 styles.css          # Styling & Design System
├── 📂 media/              # Bilder, Logos & Assets
├── 📂 deploy/             # Auto-Deploy Script für den Server
└── 📂 .github/workflows/  # Sicherheitscheck gegen Zugangsdaten im Repo
```

> 🔒 **Nicht im Repo:** `php/` (alte API-Endpoints mit Zugangsdaten), `/etc/ludari/config.php` (Zugangsdaten für `api/`), `cache/` und `stats/` liegen nur am Server
> und stehen in der `.gitignore`, damit sie nie aus Versehen committed werden.

---

## 🚀 Auto-Deploy auf den nginx-Server

Der Server **holt sich Updates selbst** von GitHub (Pull-Prinzip): Ein Cronjob prüft alle 2 Minuten,
ob es auf `main` was Neues gibt, und kopiert es dann in den Web-Ordner (`deploy/ludari-deploy.sh`).

- 🔓 Kein offener Port, keine SSH-Keys, keine GitHub-Secrets nötig
- 🔒 Der Server lädt **nie** etwas zu GitHub hoch – `php/`, `cache/` und `stats/` bleiben nur am Server
- 🧹 Es wird nichts gelöscht, was nur am Server liegt (z. B. `LudariKI.html`)
- 🛡️ Doppelter Check: GitHub Action *Sicherheitscheck* + das Deploy-Script brechen ab, falls Zugangsdaten im Repo landen

### Einmaliges Setup am Server (als root)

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
