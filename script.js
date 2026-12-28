const PHP_BASE = "php/";

redirectOldMapsAnchor();

document.addEventListener("DOMContentLoaded", function () {
    markActiveNavLink();
    setupMenu();
    setupReveal();
    setupRules();

    loadHomeContent();
    typeText();
    setCurrentYear();
    fetchDiscordMembers();
    setInterval(fetchDiscordMembers, 60000);
    fetchServerStatus();
    loadPartners();
    loadLudariMaps();
	loadBotServers();
	loadLeaderboard();
});

// ---------- Startseite: Countdown + News aus dem Admin-Panel ----------
async function loadHomeContent() {
    if (!document.querySelector('.hype-panel') && !document.querySelector('.home-news')) return;
    let data = null;
    try {
        const res = await fetch('/api/site.php');
        if (res.ok) data = await res.json();
    } catch (err) {
        console.error('Startseiten-Daten:', err);
    }
    startHypeCountdown(data && data.success ? data.hype : null);
    if (data && data.success && Array.isArray(data.news) && data.news.length) {
        renderHomeNews(data.news);
    }
}

const NEWS_MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

// Text sicher einsetzen, nur [Text](https://...) wird zum Link
function newsBodyToNodes(text) {
    const frag = document.createDocumentFragment();
    const re = /\[([^\]]{1,200})\]\((https:\/\/[^\s)]{1,500})\)/g;
    let last = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
        frag.append(document.createTextNode(text.slice(last, m.index)));
        const a = document.createElement('a');
        a.href = m[2];
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = m[1];
        frag.append(a);
        last = re.lastIndex;
    }
    frag.append(document.createTextNode(text.slice(last)));
    return frag;
}

// Bei Englisch die EN-Fassung aus dem Admin-Panel nehmen, sonst Deutsch
function pickLang(obj, key) {
    const en = window.ludariI18n && window.ludariI18n.lang === 'en' ? obj[key + '_en'] : null;
    return en && String(en).trim() ? en : obj[key];
}

function renderHomeNews(items) {
    const wrap = document.querySelector('.home-news');
    if (!wrap) return;
    wrap.replaceChildren();
    items.forEach(item => {
        const article = document.createElement('article');
        article.className = 'home-news-item';
        const [y, mo, d] = String(item.date).split('-');
        const time = document.createElement('time');
        time.dateTime = item.date;
        time.append(document.createTextNode(d));
        const span = document.createElement('span');
        span.textContent = NEWS_MONTHS[Number(mo) - 1] || y;
        time.append(span);
        const body = document.createElement('div');
        const h3 = document.createElement('h3');
        h3.textContent = (item.pinned ? '📌 ' : '') + pickLang(item, 'title');
        const p = document.createElement('p');
        p.append(newsBodyToNodes(String(pickLang(item, 'body'))));
        body.append(h3, p);
        article.append(time, body);
        wrap.append(article);
    });
}

function startHypeCountdown(cfg) {
    cfg = cfg || {};
    cfg = Object.assign({}, cfg, {
        title: pickLang(cfg, 'title'),
        hint: pickLang(cfg, 'hint'),
        done_text: pickLang(cfg, 'done_text'),
    });
    const hypePanel = document.querySelector('.hype-panel');
    const titleEl = document.querySelector('.glitch-text');
    const hintEl = document.querySelector('.hype-hint');
    const countdownEl = document.getElementById("hype-countdown");

    if (!hypePanel) return;

    const target = cfg.countdown_target ? new Date(cfg.countdown_target).getTime() : NaN;

    if (isNaN(target)) {
        hypePanel.classList.add("is-standby");
        if (titleEl) titleEl.innerText = cfg.title || "Neues Projekt in Arbeit";
        if (hintEl) hintEl.innerText = cfg.hint || "Im Hintergrund wird an etwas Neuem gebaut. Ein Datum gibt's noch nicht, stay tuned!";
        if (countdownEl) countdownEl.style.display = "none";
        return;
    }

    if (titleEl && cfg.title) titleEl.innerText = cfg.title;
    if (hintEl && cfg.hint) hintEl.innerText = cfg.hint;

    const showDone = () => {
        if (!countdownEl) return;
        const h3 = document.createElement('h3');
        h3.className = 'countdown-done';
        h3.textContent = cfg.done_text || "ONLINE! Join NOW!";
        countdownEl.replaceChildren(h3);
    };

    const tick = () => {
        const distance = target - Date.now();
        if (distance < 0) {
            clearInterval(cdInterval);
            showDone();
            return;
        }
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((distance % (1000 * 60)) / 1000);
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.innerText = String(v).padStart(2, '0'); };
        set("cd-days", days);
        set("cd-hours", hours);
        set("cd-mins", mins);
        set("cd-secs", secs);
    };
    const cdInterval = setInterval(tick, 1000);
    tick();
}

function setCurrentYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = Math.max(new Date().getFullYear(), 2027);
}

const typingText = "Ludari - Tauche ein in eine Welt voller Fantasie, und einem Server der immer Up-To Date ist - Ludari.at";
let typeIndex = 0;

function typeText() {
    const typingTextElement = document.getElementById("typing-text");
    if (!typingTextElement) return;

    // Bei Englisch den übersetzten Satz tippen
    const text = window.ludariI18n ? window.ludariI18n.t(typingText) : typingText;

    function step() {
        if (typeIndex < text.length) {
            typingTextElement.textContent += text.charAt(typeIndex);
            typeIndex++;
            setTimeout(step, 50);
        }
    }
    step();
}

function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text)
            .then(() => showCopyMessage("IP-Adresse kopiert!"))
            .catch((error) => {
                console.error("Fehler beim Kopieren (navigator.clipboard):", error);
                showCopyMessage("Fehler beim Kopieren: " + error.message);
            });
    } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.left = "0";
        textarea.style.width = "1px";
        textarea.style.height = "1px";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();

        try {
            document.execCommand("copy");
            showCopyMessage("IP-Adresse kopiert!");
        } catch (error) {
            console.error("Fehler beim Kopieren (document.execCommand):", error);
            showCopyMessage("Fehler beim Kopieren: " + error.message);
        }
        document.body.removeChild(textarea);
    }
}

function showCopyMessage(message) {
    let copyMessage = document.getElementById("copy-message");
    if (!copyMessage) {
        copyMessage = document.createElement("div");
        copyMessage.id = "copy-message";
        copyMessage.className = "copy-message";
        document.body.appendChild(copyMessage);
    }

    copyMessage.textContent = message;
    copyMessage.style.display = "block";
    copyMessage.style.opacity = "1";

    setTimeout(() => {
        copyMessage.style.opacity = "0";
        setTimeout(() => {
            copyMessage.style.display = "none";
        }, 500);
    }, 2000);
}

async function fetchDiscordMembers() {
    const onlineEl = document.getElementById("discord-members-online");
    if (!onlineEl) return;

    try {
        const response = await fetch(`${PHP_BASE}get_members.php`);
        const data = await response.json();

        if (typeof data.online_members === 'number') {
            onlineEl.textContent = data.online_members;
            setStatVisible(onlineEl, true);
        } else {
            setStatVisible(onlineEl, false);
        }
    } catch (err) {
        console.error("Discord Fetch Error:", err);
        setStatVisible(onlineEl, false);
    }
}

// Stat-Kachel ausblenden, wenn keine Daten da sind (statt "N/A" oder Fehlertext)
function setStatVisible(valueEl, visible) {
    const box = valueEl && valueEl.closest(".home-stat");
    if (!box) return;
    box.hidden = !visible;
    const row = box.parentElement;
    if (row) row.hidden = !row.querySelector(".home-stat:not([hidden])");
}

function toggleMenu(forceOpen) {
    const menu = document.querySelector(".menu");
    const burger = document.querySelector(".hamburger");
    if (!menu) return;
    const open = menu.classList.toggle("active", forceOpen);
    if (burger) {
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    }
}

function setupMenu() {
    document.addEventListener("click", (event) => {
        const menu = document.querySelector(".menu");
        if (!menu || !menu.classList.contains("active")) return;
        if (!event.target.closest(".menu-container")) toggleMenu(false);
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") toggleMenu(false);
    });
}

function markActiveNavLink() {
    const normalize = (path) => path.replace(/\/index\.html$/, "/").replace(/\/$/, "") || "/";
    const current = normalize(window.location.pathname);
    document.querySelectorAll(".menu a").forEach((link) => {
        const target = normalize(new URL(link.href, window.location.href).pathname);
        if (target === current) link.setAttribute("aria-current", "page");
    });
}

function setupReveal() {
    const panels = document.querySelectorAll(".dashboard-wrapper > .glass-panel, .dashboard-wrapper > .stats-row, .home > .home-section");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    panels.forEach((panel) => {
        // Nur Panels animieren, die beim Laden noch nicht sichtbar sind
        if (panel.getBoundingClientRect().top > window.innerHeight) {
            panel.classList.add("reveal");
            observer.observe(panel);
        }
    });
}

function fetchServerStatus() {
    const pill = document.getElementById('live-pill');
    const statusDot = document.getElementById('mc-status-dot');
    const statusText = document.getElementById('mc-status-text');
    const playersEl = document.getElementById('mc-players');
    const versionEl = document.getElementById('mc-version');
    if (!statusDot) return;

    const hideStats = () => {
        if (pill) pill.hidden = true;
        setStatVisible(playersEl, false);
        setStatVisible(versionEl, false);
    };

    fetch(`${PHP_BASE}mcstatus.php`)
        .then(response => response.json())
        .then(data => {
            if (pill) pill.hidden = false;
            if (data.online) {
                statusDot.classList.add('is-online');
                statusDot.classList.remove('is-offline');
                const players = Number(data.players) || 0;
                statusText.textContent = players === 1
                    ? 'Server online · 1 Spieler gerade drauf'
                    : `Server online · ${players} Spieler gerade drauf`;
                if (playersEl) playersEl.textContent = data.maxPlayers ? `${players} / ${data.maxPlayers}` : players;
                if (versionEl) versionEl.textContent = data.version;
                setStatVisible(playersEl, true);
                setStatVisible(versionEl, Boolean(data.version));
            } else {
                statusDot.classList.add('is-offline');
                statusDot.classList.remove('is-online');
                statusText.textContent = 'Server gerade offline';
                setStatVisible(playersEl, false);
                setStatVisible(versionEl, false);
            }
        })
        .catch(hideStats);
}

function loadPartners() {
    const partnerList = document.getElementById("partner-list");
    if (!partnerList) return;

    fetch(`${PHP_BASE}get_partners.php`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                partnerList.innerHTML = "";

                data.partners.forEach(partner => {
                    let listItem = document.createElement("li");

                    // Erst escapen, dann Zeilenumbrüche & Links umwandeln -> kein HTML/JS-Injection möglich
                    const werbetextHTML = escapeHtml(partner.werbetext)
                        .replace(/(?:\r\n|\r|\n)/g, '<br>')
                        .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>');

                    listItem.innerHTML = `
                        <strong>${escapeHtml(partner.server_name)}</strong> – Owner: ${escapeHtml(partner.owner_name)}<br>
                        ${werbetextHTML}<br>
                        <em>Seit: ${escapeHtml(partner.seit_wann_partner)}</em>
                    `;
                    partnerList.appendChild(listItem);
                });
            } else {
                console.error("Fehler beim Laden der Partner:", data.message);
            }
        })
        .catch(error => console.error("Fehler beim Laden der Partner:", error));
}

// Maps-Seite (/maps/): Liste laden, Download nur mit Discord-Login
async function loadLudariMaps() {
    const mapDownloadsDiv = document.getElementById('ludariMapDownloads');
    if (!mapDownloadsDiv) return;

    mapDownloadsDiv.innerHTML = '<p>Lade Maps...</p>';

    try {
        const [response, auth] = await Promise.all([
            fetch('/api/maps/list.php'),
            window.ludariAuth || Promise.resolve({ logged_in: false })
        ]);
        const result = await response.json();
        const loggedIn = Boolean(auth && auth.logged_in);

        if (!result.success) {
            mapDownloadsDiv.innerHTML = '<p class="maps-error">Die Maps konnten gerade nicht geladen werden. Versuch es später nochmal.</p>';
            return;
        }

        const maps = result.maps || [];
        if (maps.length === 0) {
            mapDownloadsDiv.innerHTML = '<p>Aktuell sind keine Maps zum Download verfügbar.</p>';
            return;
        }

        const loginHref = window.ludariLoginUrl ? window.ludariLoginUrl() : '/api/auth/login.php?return=%2Fmaps%2F';
        mapDownloadsDiv.innerHTML = loggedIn
            ? ''
            : `<p class="maps-login-hint">🔒 Zum Herunterladen brauchst du einen Ludari-Account. Einfach <a href="${escapeHtml(loginHref)}">mit Discord einloggen</a>, das dauert nur ein paar Sekunden.</p>`;

        maps.forEach(map => {
            const mapElement = document.createElement('div');
            mapElement.classList.add('ludari-map-item');
            const id = Number(map.id) || 0;
            const action = loggedIn
                ? `<a class="map-download-btn" href="/api/maps/download.php?id=${id}">⬇️ Download</a>`
                : `<a class="map-download-btn is-locked" href="${escapeHtml(loginHref)}">🔒 Einloggen zum Download</a>`;

            mapElement.innerHTML = `
                <h4>${escapeHtml(map.map_name)}</h4>
                <div class="map-meta-info">
                    <span><strong>MC Version:</strong> ${escapeHtml(map.mc_version || 'N/A')}</span> |
                    <span><strong>Größe:</strong> ${escapeHtml(map.file_size || 'N/A')}</span>
                </div>
                <p>${escapeHtml(map.description || 'Keine Beschreibung vorhanden.')}</p>
                ${action}
            `;
            mapDownloadsDiv.appendChild(mapElement);
        });
    } catch (error) {
        mapDownloadsDiv.innerHTML = '<p class="maps-error">Netzwerkfehler. Bitte versuche es später erneut.</p>';
    }
}

// Alte Links auf about.html#maps zur neuen Maps-Seite schicken
function redirectOldMapsAnchor() {
    if (/\/about(\.html)?$/.test(window.location.pathname) && window.location.hash === '#maps') {
        window.location.replace('/maps/');
    }
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Nur http(s)-URLs als Bildquelle zulassen
function safeUrl(url, fallback = '/media/favicon.ico') {
    try {
        const parsed = new URL(url, window.location.href);
        return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : fallback;
    } catch {
        return fallback;
    }
}

async function loadLeaderboard() {
    const lbContainer = document.getElementById("ludwin-leaderboard");
    const serverNameEl = document.getElementById("lb-server-name");
    const serverIconEl = document.getElementById("lb-server-icon");

    if(!lbContainer) return;

    try {
        const response = await fetch(`${PHP_BASE}get_leaderboard.php`);
        const data = await response.json();

        if (data.success) {
            if(data.server) {
                if(serverNameEl) serverNameEl.innerText = data.server.name;
                if(serverIconEl && data.server.icon) serverIconEl.src = safeUrl(data.server.icon);
            }

            if (data.leaderboard.length > 0) {
                lbContainer.innerHTML = data.leaderboard.map(player => {
                    const rank = Number(player.rank) || 0;
                    const rankClass = rank >= 1 && rank <= 3 ? `rank-${rank}` : "rank-other";
                    const rankDisplay = rank === 1 ? "👑" : `#${rank}`;

                    return `
                        <div class="lb-item">
                            <div class="lb-rank ${rankClass}">${rankDisplay}</div>
                            <img src="${escapeHtml(safeUrl(player.avatar))}" alt="" class="lb-avatar" loading="lazy">
                            <div class="lb-info">
                                <span class="lb-name">${escapeHtml(player.name)}</span>
                            </div>
                            <div class="lb-coins">${escapeHtml(player.coins)} 💰</div>
                        </div>
                    `;
                }).join("");
            } else {
                lbContainer.innerHTML = '<p style="color: var(--text-muted);">Noch keine Einträge in der Bank vorhanden.</p>';
            }
        }
    } catch (error) {
        console.error("Leaderboard Error:", error);
        lbContainer.innerHTML = '<p style="color: #ff4444;">Fehler beim Laden der Rangliste.</p>';
    }
}

async function loadBotServers() {
    const container = document.getElementById('bot-servers-list');
    if (!container) return;

    try {
        const response = await fetch('/cache/bot_servers.json');
        if (!response.ok) {
            throw new Error(`Server antwortet mit Status: ${response.status}`);
        }

        const servers = await response.json();
        container.innerHTML = servers.map(server => `
            <div class="server-item">
                <img src="${escapeHtml(safeUrl(server.icon))}" alt="" class="server-icon" loading="lazy">
                <div class="server-info">
                    <span class="server-name">${escapeHtml(server.name)}</span>
                    <span class="server-members">${escapeHtml(server.member_count)} Member</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error("Fehler beim Laden der Bot-Server:", error);
        container.innerHTML = '<p style="color: var(--text-muted);">Bot-Server werden aktuell synchronisiert... ⏳</p>';
    }
}


// Regeln-Seite: Suche, Alle auf-/zuklappen, Abschnitt per Link öffnen
function setupRules() {
    const boxes = Array.from(document.querySelectorAll(".rules-container details.rule-box"));
    if (!boxes.length) return;

    const search = document.getElementById("rules-search");
    const toggle = document.getElementById("rules-toggle");
    const empty = document.getElementById("rules-empty");
    const allBoxes = Array.from(document.querySelectorAll(".rules-container .rule-box"));
    const titles = Array.from(document.querySelectorAll(".rules-section-title"));

    const updateToggle = () => {
        if (toggle) toggle.textContent = boxes.every(b => b.open) ? "Alle zuklappen" : "Alle aufklappen";
    };

    if (toggle) {
        toggle.addEventListener("click", () => {
            const open = !boxes.every(b => b.open);
            boxes.forEach(b => { b.open = open; });
            updateToggle();
        });
    }
    boxes.forEach(b => b.addEventListener("toggle", updateToggle));

    const openFromHash = () => {
        const id = decodeURIComponent(location.hash.slice(1));
        const target = id && document.getElementById(id);
        if (target && target.tagName === "DETAILS") target.open = true;
    };
    window.addEventListener("hashchange", openFromHash);
    openFromHash();

    if (!search) return;
    search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        let hits = 0;
        allBoxes.forEach(box => {
            const items = Array.from(box.querySelectorAll("li"));
            const title = (box.querySelector("h3") || {}).textContent || "";
            const titleHit = q && title.toLowerCase().includes(q);
            let boxHits = 0;
            items.forEach(li => {
                const hit = !q || titleHit || li.textContent.toLowerCase().includes(q);
                li.hidden = !hit;
                if (hit) boxHits++;
            });
            box.hidden = boxHits === 0;
            if (q && box.tagName === "DETAILS") box.open = boxHits > 0;
            hits += boxHits;
        });
        // Abschnittsüberschriften ohne Treffer ausblenden
        titles.forEach(h2 => {
            let el = h2.nextElementSibling, visible = false;
            while (el && !el.classList.contains("rules-section-title")) {
                if (el.classList.contains("rule-box") && !el.hidden) visible = true;
                el = el.nextElementSibling;
            }
            h2.hidden = !visible;
        });
        if (empty) empty.hidden = hits > 0;
        if (!q) boxes.forEach(b => { b.open = false; });
        updateToggle();
    });
}
