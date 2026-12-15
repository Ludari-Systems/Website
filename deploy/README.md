# 🚚 Auto-Deploy

Der Server holt sich Updates selbst von GitHub (Pull-Prinzip): Ein Cronjob prüft alle 2 Minuten, ob es auf `main`
was Neues gibt, und kopiert es per `rsync` in den Web-Ordner (`ludari-deploy.sh`).

- Kein offener Port, keine SSH-Keys, keine GitHub-Secrets nötig
- Der Server lädt nie etwas zu GitHub hoch, `php/`, `cache/` und `stats/` bleiben nur am Server
- Es wird nichts gelöscht, was nur am Server liegt
- Bricht ab, falls Zugangsdaten im Repo landen (zusätzlich zur GitHub Action *Sicherheitscheck*)

## Einmaliges Setup am Server (als root)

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
