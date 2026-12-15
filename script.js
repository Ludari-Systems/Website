const PHP_BASE = "php/";

document.addEventListener("DOMContentLoaded", function () {
    markActiveNavLink();
    setupMenu();
    setupReveal();

	 // COUNTDOWN
	function startHypeCountdown() {
    const targetDateString = null; //YYYY-MM-DDTHH:MM:SS

    const hypePanel = document.querySelector('.hype-panel');
    const titleEl = document.querySelector('.glitch-text');
    const hintEl = document.querySelector('.hype-hint');
    const countdownEl = document.getElementById("hype-countdown");

    if (!hypePanel) return;

    if (!targetDateString) {
        hypePanel.classList.add("is-standby");
        if(titleEl) {
            titleEl.innerText = "Neues Projekt in Arbeit";
        }
        if(hintEl) {
            hintEl.innerText = "Im Hintergrund wird an etwas Neuem gebaut. Ein Datum gibt's noch nicht, stay tuned!";
        }
        if(countdownEl) {
            countdownEl.style.display = "none";
        }
        return;
    }

    const targetDate = new Date(targetDateString).getTime();
    
    const cdInterval = setInterval(() => {
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) {
            clearInterval(cdInterval);
            if (countdownEl) {
                countdownEl.innerHTML = "<h3 style='color: var(--accent-green); font-size: 24px; font-weight: bold;'>ONLINE! Join NOW!</h3>";
            }
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((distance % (1000 * 60)) / 1000);

        const dEl = document.getElementById("cd-days");
        const hEl = document.getElementById("cd-hours");
        const mEl = document.getElementById("cd-mins");
        const sEl = document.getElementById("cd-secs");

        if(dEl) dEl.innerText = days.toString().padStart(2, '0');
        if(hEl) hEl.innerText = hours.toString().padStart(2, '0');
        if(mEl) mEl.innerText = mins.toString().padStart(2, '0');
        if(sEl) sEl.innerText = secs.toString().padStart(2, '0');
    }, 1000);
}
	
	startHypeCountdown();
    typeText();
    setCurrentYear();
    fetchDiscordMembers();
    setInterval(fetchDiscordMembers, 60000);
    fetchServerStatus();
    loadPartners();
    loadLudariMaps();
    setupEmailModalOutsideClick();
	loadBotServers();
	loadLeaderboard();
});

function setCurrentYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
}

const typingText = "Ludari - Tauche ein in eine Welt voller Fantasie, und einem Server der immer Up-To Date ist - Ludari.at";
let typeIndex = 0;

function typeText() {
    const typingTextElement = document.getElementById("typing-text");
    if (!typingTextElement) return;

    function step() {
        if (typeIndex < typingText.length) {
            typingTextElement.textContent += typingText.charAt(typeIndex);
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

let currentLudariMapIdToDownload = null;

async function loadLudariMaps() {
    const mapDownloadsDiv = document.getElementById('ludariMapDownloads');
    if (!mapDownloadsDiv) return;

    mapDownloadsDiv.innerHTML = '<p>Lade Maps...</p>';

    try {
        const response = await fetch(`${PHP_BASE}get_maps.php`);
        const result = await response.json();

        if (result.success) {
            const maps = result.maps;
            if (maps.length > 0) {
                mapDownloadsDiv.innerHTML = '<h3>Verfügbare Maps:</h3>';
                maps.forEach(map => {
                    const mapElement = document.createElement('div');
                    mapElement.classList.add('ludari-map-item');

                    mapElement.innerHTML = `
                        <h4>${escapeHtml(map.map_name)}</h4>
                        <div class="map-meta-info" style="font-size: 0.9em; color: var(--text-muted); margin-bottom: 8px;">
                            <span><strong>MC Version:</strong> ${escapeHtml(map.mc_version || 'N/A')}</span> | 
                            <span><strong>Größe:</strong> ${escapeHtml(map.file_size || 'N/A')}</span>
                        </div>
                        <p>${escapeHtml(map.description || 'Keine Beschreibung vorhanden.')}</p>
                        <button onclick="openLudariEmailModal(${Number(map.id) || 0})">Download</button>
                    `;
                    mapDownloadsDiv.appendChild(mapElement);
                });
            } else {
                mapDownloadsDiv.innerHTML = '<p>Aktuell sind keine Maps zum Download verfügbar.</p>';
            }
        } else {
            mapDownloadsDiv.innerHTML = `<p style="color: #ff4444;">Fehler beim Laden der Maps: ${escapeHtml(result.message)}</p>`;
        }
    } catch (error) {
        mapDownloadsDiv.innerHTML = '<p style="color: #ff4444;">Netzwerkfehler. Bitte versuche es später erneut.</p>';
    }
}

function openLudariEmailModal(mapId) {
    currentLudariMapIdToDownload = mapId;
    const emailModal = document.getElementById('ludariEmailModal');
    const emailMessage = document.getElementById('ludariEmailMessage');
    const emailInput = document.getElementById('ludariDownloadEmailInput');
    if (!emailModal) return;

    emailModal.style.display = 'block';
    emailMessage.textContent = '';
    emailInput.value = '';
}

function closeLudariEmailModal() {
    const emailModal = document.getElementById('ludariEmailModal');
    if (emailModal) emailModal.style.display = 'none';
}

function setupEmailModalOutsideClick() {
    const ludariEmailModal = document.getElementById('ludariEmailModal');
    if (!ludariEmailModal) return;

    window.addEventListener('click', (event) => {
        if (event.target === ludariEmailModal) {
            closeLudariEmailModal();
        }
    });
}

async function requestLudariDownloadLink() {
    const emailInput = document.getElementById('ludariDownloadEmailInput');
    const emailMessage = document.getElementById('ludariEmailMessage');
    const email = emailInput.value.trim();

    if (!email || !currentLudariMapIdToDownload) {
        emailMessage.style.color = '#ff4444';
        emailMessage.textContent = 'Bitte gib eine gültige E-Mail ein.';
        return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
        emailMessage.style.color = '#ff4444';
        emailMessage.textContent = 'Bitte gib eine gültige E-Mail ein (z.B. user@example.com).';
        return;
    }

    emailMessage.style.color = 'orange';
    emailMessage.textContent = 'Sende Anfrage... Bitte warten.';

    try {
        const response = await fetch(`${PHP_BASE}request_download.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `map_id=${currentLudariMapIdToDownload}&email=${encodeURIComponent(email)}`
        });
        const result = await response.json();

        if (result.success) {
            emailMessage.style.color = 'var(--accent-green)';
            emailMessage.textContent = result.message;
        } else {
            emailMessage.style.color = '#ff4444';
            emailMessage.textContent = result.message;
        }
    } catch (error) {
        emailMessage.style.color = '#ff4444';
        emailMessage.textContent = 'Netzwerkfehler beim Senden.';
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
