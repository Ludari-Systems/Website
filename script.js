const PHP_BASE = "php/";

document.addEventListener("DOMContentLoaded", function () {
    let canvas = document.createElement("canvas");
    canvas.id = "backgroundCanvas";
    document.body.prepend(canvas);

    let ctx = canvas.getContext("2d");
    let particles = [];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    function createParticles() {
        for (let i = 0; i < 30; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 5 + 2,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
            ctx.fill();

            p.x += p.speedX;
            p.y += p.speedY;

            if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
            if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;
        });

        requestAnimationFrame(animateParticles);
    }

    createParticles();
    animateParticles();

    const teamMembers = document.querySelectorAll(".team-member");
    if (teamMembers.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.getAttribute("data-delay");
                    setTimeout(() => {
                        entry.target.classList.add("visible");
                    }, delay);
                } else {
                    entry.target.classList.remove("visible");
                }
            });
        }, { threshold: 0.5 });

        teamMembers.forEach(member => observer.observe(member));
    }

    typeText();
    setCurrentYear();
    fetchDiscordMembers();
    setInterval(fetchDiscordMembers, 60000);
    fetchServerStatus();
    loadPartners();
    loadLudariMaps();
    setupEmailModalOutsideClick();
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
            onlineEl.textContent = data.online_members + " online";
        } else {
            onlineEl.textContent = "Fehler";
        }
    } catch (err) {
        console.error("Discord Fetch Error:", err);
        onlineEl.textContent = "N/A";
    }
}

function toggleMenu() {
    document.querySelector(".menu").classList.toggle("active");
}

function fetchServerStatus() {
    const serverStatusElement = document.getElementById('server-status');
    if (!serverStatusElement) return;

    const playerCountElement = document.getElementById('player-count');
    const versionElement = document.getElementById('server-version');

    fetch(`${PHP_BASE}mcstatus.php`)
        .then(response => response.json())
        .then(data => {
            if (data.online) {
                serverStatusElement.textContent = 'Server Online';
                serverStatusElement.classList.add('online');
                if (playerCountElement) {
                    playerCountElement.textContent = `Aktive Spieler: ${data.players} / ${data.maxPlayers}`;
                    playerCountElement.style.display = 'block';
                }
                if (versionElement) versionElement.textContent = `Version: ${data.version}`;
            } else {
                serverStatusElement.textContent = 'Server aktuell offline oder in Wartung. Komm später wieder!';
                serverStatusElement.classList.add('offline');
                if (playerCountElement) {
                    playerCountElement.textContent = '';
                    playerCountElement.style.display = 'none';
                }
                if (versionElement) versionElement.textContent = '';
            }
        })
        .catch(() => {
            serverStatusElement.textContent = 'Fehler beim Abrufen!';
            serverStatusElement.className = 'status error';
            if (playerCountElement) {
                playerCountElement.textContent = '';
                playerCountElement.style.display = 'none';
            }
            if (versionElement) versionElement.textContent = '';
        });
}

function createConfetti() {
    const confettiContainer = document.getElementById('confetti');
    if (!confettiContainer) return;

    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti');
        confetti.style.left = `${Math.random() * 100}vw`;
        confetti.style.animationDelay = `${Math.random() * 2}s`;
        confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
        confettiContainer.appendChild(confetti);
    }

    setTimeout(() => {
        confettiContainer.innerHTML = '';
    }, 2000);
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

                    let werbetextHTML = partner.werbetext
                        .replace(/(?:\r\n|\r|\n)/g, '<br>')
                        .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank">$1</a>');

                    listItem.innerHTML = `
                        <strong>${partner.server_name}</strong> – Owner: ${partner.owner_name}<br>
                        ${werbetextHTML}<br>
                        <em>Seit: ${partner.seit_wann_partner}</em>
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
                        <div class="map-meta-info" style="font-size: 0.9em; color: #888; margin-bottom: 8px;">
                            <span><strong>MC Version:</strong> ${escapeHtml(map.mc_version || 'N/A')}</span> | 
                            <span><strong>Größe:</strong> ${escapeHtml(map.file_size || 'N/A')}</span>
                        </div>
                        <p>${escapeHtml(map.description || 'Keine Beschreibung vorhanden.')}</p>
                        <button onclick="openLudariEmailModal(${map.id})">Download</button>
                    `;
                    mapDownloadsDiv.appendChild(mapElement);
                });
            } else {
                mapDownloadsDiv.innerHTML = '<p>Aktuell sind keine Maps zum Download verfügbar.</p>';
            }
        } else {
            mapDownloadsDiv.innerHTML = `<p style="color: red;">Fehler beim Laden der Maps: ${escapeHtml(result.message)}</p>`;
            console.error('Fehler vom Server beim Laden der Maps:', result.message);
        }
    } catch (error) {
        console.error('Fehler beim Abrufen der Maps:', error);
        mapDownloadsDiv.innerHTML = '<p style="color: red;">Es gab einen Netzwerkfehler beim Laden der Maps. Bitte versuche es später erneut.</p>';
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
    emailMessage.style.color = '';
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
        emailMessage.style.color = 'red';
        emailMessage.textContent = 'Bitte gib eine gültige E-Mail-Adresse ein.';
        return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
        emailMessage.style.color = 'red';
        emailMessage.textContent = 'Bitte gib eine gültige E-Mail-Adresse ein (z.B. user@example.com).';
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
            emailMessage.style.color = 'green';
            emailMessage.textContent = result.message;
        } else {
            emailMessage.style.color = 'red';
            emailMessage.textContent = result.message;
        }
    } catch (error) {
        console.error('Fehler beim Anfordern des Download-Links:', error);
        emailMessage.style.color = 'red';
        emailMessage.textContent = 'Es gab einen Netzwerkfehler beim Senden deiner Anfrage. Bitte versuche es später erneut.';
    }
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}
