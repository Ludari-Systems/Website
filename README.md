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
├── 📄 404.html            # Custom 404 Fehlerseite
├── 📄 wartung.html        # Wartungsseite
├── 📂 impressum/          # Impressum & Datenschutz
├── 📄 script.js           # Live-Status, API-Fetches & Dynamics
├── 📄 styles.css          # Styling & Design System
├── 📂 media/              # Bilder, Logos & Assets
└── 📂 .github/workflows/  # Auto-Deploy auf den Webserver
```

> 🔒 **Nicht im Repo:** `php/` (API-Endpoints mit Zugangsdaten), `cache/` und `stats/` liegen nur am Server
> und stehen in der `.gitignore`, damit sie nie aus Versehen committed werden.

---

## 🚀 Auto-Deploy auf den nginx-Server

Jeder Push auf `main` lädt die Website automatisch per **rsync über SSH** auf den Webserver
(`.github/workflows/deploy.yml`). Es werden nur geänderte Dateien übertragen, und es wird **nichts gelöscht**:
`php/`, `cache/`, `stats/` und alles andere, was nur am Server liegt, bleibt unangetastet.
Manuell starten geht auch: *Actions → Deploy to Webserver → Run workflow*.

### Einmaliges Setup

1. **Eigenen Deploy-User anlegen** (als root am Server, **nicht** root selbst fürs Deploy verwenden):
   ```bash
   adduser --disabled-password --gecos "" deploy
   usermod -aG www-data deploy
   find /var/www/ludari -path /var/www/ludari/php -prune -o -exec chmod g+w {} +
   find /var/www/ludari -path /var/www/ludari/php -prune -o -type d -exec chmod g+s {} +
   ```
   Dann als `deploy` den Key erzeugen (`su - deploy`):
   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/ludari_deploy -N "" -C "github-deploy"
   cat ~/.ssh/ludari_deploy.pub >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys
   ```
   > ⚠️ Den privaten Key (`~/.ssh/ludari_deploy`) nur direkt ins GitHub-Secret kopieren – nirgendwo sonst posten.
2. **Host-Fingerprint holen** (auf deinem PC):
   ```bash
   ssh-keyscan -p 22 DEIN-SERVER
   ```
3. **Secrets in GitHub eintragen** unter *Settings → Secrets and variables → Actions*:

   | Secret | Inhalt |
   |---|---|
   | `DEPLOY_HOST` | Server-Adresse (IP oder Domain) |
   | `DEPLOY_USER` | SSH-User |
   | `DEPLOY_PATH` | Web-Root, z. B. `/var/www/ludari.at` |
   | `DEPLOY_SSH_KEY` | Inhalt von `~/.ssh/ludari_deploy` (privater Key) |
   | `DEPLOY_KNOWN_HOSTS` | Ausgabe von `ssh-keyscan` |
   | `DEPLOY_PORT` | *(optional)* SSH-Port, Standard `22` |

Solange die Secrets fehlen, wird der Deploy einfach übersprungen. Nichts geht kaputt.
