document.addEventListener("DOMContentLoaded", function () {
    // Partikel-Animation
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
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";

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

    // Scroll-Animation für Teammitglieder
    const teamMembers = document.querySelectorAll(".team-member");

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

    teamMembers.forEach(member => {
        observer.observe(member);
    });
});

const text = "Tauche ein in die Welt von Ludari! Erlebe Abenteuer, baue gigantische Strukturen und werde Teil unserer Community.";
let index = 0;

function typeText() {
    const typingTextElement = document.getElementById("typing-text");
    if (typingTextElement) {
        if (index < text.length) {
            typingTextElement.textContent += text.charAt(index);
            index++;
            setTimeout(typeText, 50);
        }
    }
}

document.addEventListener("DOMContentLoaded", typeText);

const countdownDate = new Date("2025-07-11T16:00:00").getTime();

// Debug-Ausgabe: Zeigt das Zieldatum in der Konsole an
console.log("Countdown-Zieldatum (Timestamp):", countdownDate);
console.log("Countdown-Zieldatum (lesbar):", new Date(countdownDate));


function updateCountdown() {
    const daysElement = document.getElementById("days");
    const hoursElement = document.getElementById("hours");
    const minutesElement = document.getElementById("minutes");
    const secondsElement = document.getElementById("seconds");

    if (daysElement && hoursElement && minutesElement && secondsElement) {
        const now = new Date().getTime();
        const distance = countdownDate - now;

        // Debug-Ausgabe: Zeigt die aktuelle Zeit und die Distanz in der Konsole an
        console.log("Aktuelle Zeit (Timestamp):", now);
        console.log("Aktuelle Zeit (lesbar):", new Date(now));
        console.log("Verbleibende Distanz (ms):", distance);


        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        daysElement.textContent = days;
        hoursElement.textContent = hours;
        minutesElement.textContent = minutes;
        secondsElement.textContent = seconds;

        if (distance < 0) {
            clearInterval(countdownInterval);
            const countdownElement = document.getElementById("countdown");
            if (countdownElement) countdownElement.innerHTML = "Der Server ist jetzt online!";
            console.log("Countdown beendet: Server ist online."); // Debug-Ausgabe
        }
    }
}

const countdownInterval = setInterval(updateCountdown, 1000);

// Initialer Aufruf, um den Countdown sofort zu starten
updateCountdown();

function copyToClipboard(text) {
    if (navigator.clipboard) {
        // Moderne Methode (bevorzugt)
        navigator.clipboard.writeText(text)
            .then(() => {
                showCopyMessage("IP-Adresse kopiert!");
            })
            .catch((error) => {
                // Fehlerbehandlung für moderne Methode
                console.error("Fehler beim Kopieren (navigator.clipboard):", error);
                showCopyMessage("Fehler beim Kopieren: " + error.message);
            });
    } else {
        // Fallback-Methode für ältere Browser oder eingeschränkte Umgebungen (z.B. iFrames)
        const textarea = document.createElement("textarea");
        textarea.value = text;
        // Verhindert, dass die Textarea sichtbar ist und scrollt
        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.left = "0";
        textarea.style.width = "1px";
        textarea.style.height = "1px";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select(); // Wählt den Text in der Textarea aus

        try {
            document.execCommand("copy"); // Führt den Kopierbefehl aus
            showCopyMessage("IP-Adresse kopiert!");
        } catch (error) {
            console.error("Fehler beim Kopieren (document.execCommand):", error);
            showCopyMessage("Fehler beim Kopieren: " + error.message);
        }
        document.body.removeChild(textarea); // Entfernt die Textarea wieder
    }
}

// Funktion zum Anzeigen der Kopiermeldung
function showCopyMessage(message) {
    const copyMessage = document.getElementById("copy-message");
    if (copyMessage) {
        copyMessage.textContent = message;
        copyMessage.style.display = "block";
        copyMessage.style.opacity = "1";
        
        // Timer zum Ausblenden der Nachricht
        setTimeout(() => {
            copyMessage.style.opacity = "0"; // Startet die Fade-Out-Animation
            // Nach dem Fade-Out die Anzeige auf "none" setzen
            setTimeout(() => {
                copyMessage.style.display = "none";
            }, 500); // Muss der Dauer der CSS-Transition entsprechen
        }, 2000); // Nachricht für 2 Sekunden anzeigen
    } else {
        console.error("Das Element 'copy-message' wurde nicht gefunden.");
    }
}

async function fetchDiscordMembers() {
    const totalMembersElement = document.getElementById("discord-members-total");
    const onlineMembersElement = document.getElementById("discord-members-online");

    if (!totalMembersElement || !onlineMembersElement) {
        console.error("Discord-Mitglieder-Elemente nicht gefunden.");
        return;
    }

    try {
        const response = await fetch('get_members.php');
        
        if (!response.ok) {
            throw new Error(`HTTP-Fehler! Status: ${response.status}`);
        }

        const data = await response.json();

        // PRÜFUNG UND ANZEIGE FÜR ONLINE-MITGLIEDER
        if (typeof data.online_members === 'number') {
            onlineMembersElement.textContent = data.online_members;
        } else {
            console.warn("Online-Mitgliederdaten fehlen oder sind ungültig (keine Zahl). Daten:", data);
            onlineMembersElement.textContent = "N/A";
        }

        // PRÜFUNG UND ANZEIGE FÜR GESAMTMITGLIEDER (optional, da Problem bekannt)
        if (typeof data.total_members === 'number') {
            totalMembersElement.textContent = data.total_members;
        } else if (typeof data.total_members === 'string' && data.total_members.includes('Fehler')) {
            totalMembersElement.textContent = "N/A (Bot-API Fehler)";
            console.warn("Gesamtmitgliederzahl konnte nicht abgerufen werden (Bot-API Fehler).");
        } else {
            console.warn("Gesamtmitgliederdaten fehlen oder sind ungültig. Daten:", data);
            totalMembersElement.textContent = "N/A";
        }

    } catch (error) {
        console.error("Fehler beim Abrufen der Discord-Mitglieder:", error);
        totalMembersElement.textContent = "N/A";
        onlineMembersElement.textContent = "N/A";
    }
}

function toggleMenu() {
    document.querySelector(".menu").classList.toggle("active");
}

function fetchServerStatus() {
    fetch('mcstatus.php')
        .then(response => response.json())
        .then(data => {
            const serverStatusElement = document.getElementById('server-status');
            const playerCountElement = document.getElementById('player-count');
            const versionElement = document.getElementById('server-version');

            if (data.online) {
                serverStatusElement.textContent = 'Server Online';
                serverStatusElement.classList.add('online');
                playerCountElement.textContent = `Aktive Spieler: ${data.players}`;
                playerCountElement.style.display = 'block';
                versionElement.textContent = `Version: ${data.version}`;
            } else {
                serverStatusElement.textContent = 'Server Aktuell Offline oder in Wartung. Komm später wieder!';
                serverStatusElement.classList.add('offline');
                playerCountElement.textContent = '';
                playerCountElement.style.display = 'none';
                versionElement.textContent = '';
            }
        })
        .catch(err => {
            const serverStatusElement = document.getElementById('server-status');
            const playerCountElement = document.getElementById('player-count');
            const versionElement = document.getElementById('server-version');
            
            serverStatusElement.textContent = 'Fehler beim Abrufen!';
            serverStatusElement.className = 'status error';
            playerCountElement.textContent = '';
            playerCountElement.style.display = 'none';
            versionElement.textContent = '';
        });
}

document.addEventListener('DOMContentLoaded', fetchServerStatus);

function createConfetti() {
    const confettiContainer = document.getElementById('confetti');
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

document.addEventListener("DOMContentLoaded", function () {
    loadTopics(); // Themen beim Laden der Seite laden
});

// Funktion zum Erstellen eines neuen Themas
function createTopic() {
    const title = document.getElementById("topicTitle").value;
    const content = document.getElementById("topicContent").value;

    if (title && content) {
        const topic = {
            id: Date.now(), // Eindeutige ID für das Thema
            title: title,
            content: content,
            posts: [] // Beiträge in diesem Thema
        };

        saveTopic(topic); // Thema speichern
        addTopicToDOM(topic); // Thema zur Anzeige hinzufügen

        // Formular leeren
        document.getElementById("topicTitle").value = "";
        document.getElementById("topicContent").value = "";
    } else {
        alert("Bitte fülle beide Felder aus.");
    }
}

// Funktion zum Speichern eines Themas (simuliert)
function saveTopic(topic) {
    // Hier könntest du das Thema an einen Server senden oder lokal speichern
    console.log("Thema gespeichert:", topic);
}

// Funktion zum Hinzufügen eines Themas zur Anzeige
function addTopicToDOM(topic) {
    const topicsList = document.getElementById("topicsList");

    const topicElement = document.createElement("div");
    topicElement.classList.add("topic");
    topicElement.setAttribute("data-topic-id", topic.id);

    topicElement.innerHTML = `
        <h4>${topic.title}</h4>
        <p>${topic.content}</p>
        <button onclick="viewTopic(${topic.id})">Beiträge anzeigen</button>
        <button onclick="deleteTopic(${topic.id})">Thema löschen</button>
    `;

    topicsList.appendChild(topicElement);
}

// Funktion zum Anzeigen der Beiträge eines Themas
function viewTopic(topicId) {
    // Hier könntest du die Beiträge des Themas anzeigen
    console.log("Beiträge für Thema anzeigen:", topicId);
}

// Funktion zum Löschen eines Themas
function deleteTopic(topicId) {
    const topicElement = document.querySelector(`[data-topic-id="${topicId}"]`);
    if (topicElement) {
        topicElement.remove(); // Thema aus dem DOM entfernen
        console.log(`Thema mit ID ${topicId} wurde gelöscht.`);
    } else {
        console.error(`Thema mit ID ${topicId} nicht gefunden.`);
    }
}

function loadTopics() {
    fetch('load_topic.php')
        .then(response => response.json())
        .then(topics => {
            const topicsList = document.getElementById("topicsList");
            topicsList.innerHTML = "";
            topics.forEach(topic => {
                const topicElement = document.createElement("div");
                topicElement.classList.add("topic");
                topicElement.setAttribute("data-topic-id", topic.id);
                topicElement.innerHTML = `
                    <h4>${topic.title}</h4>
                    <p>${topic.content}</p>
                    <p>Erstellt von: <strong>${topic.creator}</strong></p>
                    <button onclick="joinTopic(${topic.id})">Beitreten</button>
                    <button onclick="deleteTopic(${topic.id})">Thema löschen</button>
                `;
                topicsList.appendChild(topicElement);
            });
        })
        .catch(error => console.error('Fehler beim Laden der Themen:', error));
}

// Funktion zum Schließen des Modals
function closeModal() {
    document.getElementById("passwordModal").style.display = "none";
}

// Funktion zum Überprüfen des Admin-Passworts
function submitPassword() {
    const password = document.getElementById("passwordInput").value;
    if (password === "") {
        alert("Passwort korrekt!");
        closeModal();
    } else {
        alert("Falsches Passwort!");
    }
}

document.addEventListener("DOMContentLoaded", function () {
function checkPassword() {
    const passwordInput = document.getElementById("adminPasswordInput").value;

    fetch("check_password.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `password=${encodeURIComponent(passwordInput)}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            openMessageModal(); // Öffne das Nachrichten-Modal
        } else {
            alert("Fehler: " + data.error);
        }
    })
    .catch(error => {
        console.error("Fehler:", error);
        alert("Ein Fehler ist aufgetreten.");
    });
}

    const checkPasswordButton = document.getElementById("checkPasswordButton");
    if (checkPasswordButton) {
        checkPasswordButton.addEventListener("click", checkPassword);
    } else {
        console.error("Element mit der ID 'checkPasswordButton' nicht gefunden.");
    }
});

function openMessageModal() {
    document.getElementById("passwordModal").style.display = "block";
}

function MessageModal() {
    document.getElementById("messageModal").style.display = "none";
}

function togglePasswordVisibility() {
    const passwordInput = document.getElementById("adminPasswordInput");
    const toggleButton = document.querySelector(".toggle-password");

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        toggleButton.textContent = "🙈";
    } else {
        passwordInput.type = "password";
        toggleButton.textContent = "👁️";
    }
}

function closePasswordModal() {
    document.getElementById("passwordModal").style.display = "none";
}

function loadMessages() {
    fetch('blackboard_messages.txt')
        .then(response => response.text())
        .then(data => {
            const messagesList = document.getElementById("messagesList");
            if (messagesList) {
                messagesList.innerHTML = "";

                const messages = data.split('\n');
                messages.forEach((message, index) => {
                    if (message) {
                        const [name, comment] = message.split(':');
                        const messageDiv = document.createElement("div");
                        messageDiv.className = "message";
                        messageDiv.innerHTML = `
                            <p><strong>${name}:</strong> ${comment}</p>
                            <button class="remove-button" onclick="openDeleteModal(${index}, 'blackboard')">Löschen</button>
                        `;
                        messagesList.appendChild(messageDiv);
                    }
                });
            }
        })
        .catch(error => {
            console.error('Fehler beim Laden der Nachrichten:', error);
        });
}

// Funktion zum Öffnen des Admin-Passwort-Modals
function openAdminPasswordModal() {
    document.getElementById("adminPasswordModal").style.display = "block";
}

// Funktion zum Schließen des Admin-Passwort-Modals
function closeAdminPasswordModal() {
    document.getElementById("adminPasswordModal").style.display = "none";
}

// Funktion zum Öffnen des Blackboard-Nachrichten-Modals
function openBlackboardMessageModal() {
    document.getElementById("adminPasswordModal").style.display = "none";
    document.getElementById("blackboardMessageModal").style.display = "block";
}

// Funktion zum Schließen des Blackboard-Nachrichten-Modals
function closeBlackboardMessageModal() {
    document.getElementById("blackboardMessageModal").style.display = "none";
}

// Funktion zum Umschalten der Passwortsichtbarkeit
function togglePasswordVisibility() {
    const passwordInput = document.getElementById("adminPasswordInput");
    const toggleButton = document.querySelector(".toggle-password");

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        toggleButton.textContent = "🙈";
    } else {
        passwordInput.type = "password";
        toggleButton.textContent = "👁️";
    }
}

// Funktion zum Hinzufügen einer Blackboard-Nachricht
function addBlackboardMessage() {
    const messageInput = document.getElementById("blackboardMessageInput").value.trim();

    if (messageInput) {
        fetch('save_comment.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `type=blackboard&name=Admin&comment=${encodeURIComponent(messageInput)}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                document.getElementById("blackboardMessageInput").value = "";
                closeBlackboardMessageModal();
                loadMessages();
            } else {
                alert("Fehler beim Speichern der Nachricht.");
            }
        })
        .catch(error => {
            console.error('Fehler:', error);
            alert('Ein Fehler ist aufgetreten. Bitte versuche es später erneut.');
        });
    } else {
        alert("Bitte gib eine Nachricht ein!");
    }
}

/**
 * @fileoverview Dieses Skript ist für das Laden und Anzeigen von Nachrichten von einem PHP-Backend zuständig.
 * Die Funktion `loadMessages` sendet einen Fetch-Request an 'load_blackboard_messages.php'.
 * Die empfangenen Nachrichten werden in einem HTML-Element mit der ID 'messagesList' gerendert.
 * Am Ende des Skripts wird `loadMessages` automatisch aufgerufen, sobald das Fenster geladen ist.
 */

/**
 * Lädt Nachrichten vom Server und zeigt sie in der Nachrichtenliste an.
 * Zeigt Lade-, Erfolgs- oder Fehlermeldungen basierend auf dem Fetch-Ergebnis an.
 * @returns {Promise<void>} Ein Promise, das auflöst, wenn die Nachrichten geladen und angezeigt wurden.
 */
function loadMessages() {
    // Holen Sie sich das HTML-Element, in dem die Nachrichten angezeigt werden sollen.
    const messagesList = document.getElementById("messagesList");

    // Überprüfen Sie, ob das Nachrichtenlisten-Element gefunden wurde.
    if (!messagesList) {
        console.error("Element mit ID 'messagesList' nicht gefunden.");
        return;
    }

    // Zeigen Sie eine Lade-Nachricht an, während die Daten abgerufen werden.
    messagesList.innerHTML = '<p class="text-center text-gray-500" id="loadingMessage">Nachrichten werden geladen...</p>';

    // Führen Sie den Fetch-Request zur PHP-Datei aus, die die Nachrichten lädt.
    fetch('load_blackboard_messages.php')
        .then(response => {
            // Protokollieren Sie das vollständige Antwortobjekt für Debugging-Zwecke.
            console.log('Antwort vom Server erhalten:', response);

            // Überprüfen Sie, ob die HTTP-Antwort erfolgreich war (Status 200-299).
            if (!response.ok) {
                // Wenn die Antwort nicht OK ist, lesen Sie den Antworttext, um detailliertere Fehlerinformationen zu erhalten.
                return response.text().then(text => {
                    throw new Error(`HTTP error! Status: ${response.status}. Antwort: ${text}`);
                });
            }
            // Parsen Sie die Antwort als JSON.
            return response.json();
        })
        .then(messages => {
            // Protokollieren Sie die geparsten JSON-Daten.
            console.log('Empfangene Nachrichten (JSON):', messages);

            // Löschen Sie alle vorhandenen Nachrichten im Container.
            messagesList.innerHTML = "";

            // Wenn keine Nachrichten empfangen wurden, zeigen Sie eine entsprechende Nachricht an.
            if (messages.length === 0) {
                messagesList.innerHTML = '<p class="text-center text-gray-500">Keine Nachrichten vorhanden.</p>';
                return;
            }

            // Iterieren Sie durch das Array der Nachrichtenobjekte und erstellen Sie HTML-Elemente für jede Nachricht.
            messages.forEach((msg, index) => {
                // Stellen Sie sicher, dass das Nachrichtenobjekt die erwarteten Eigenschaften hat.
                if (msg.name && msg.message && msg.timestamp) {
                    const messageDiv = document.createElement("div");
                    messageDiv.className = "message"; // CSS class for message styling
                    messageDiv.innerHTML = `
                        <p><strong>${msg.name}:</strong> ${msg.message}</p>
                        <span class="timestamp">${msg.timestamp}</span>
                        <button class="remove-button" onclick="openDeleteModal(${index}, 'blackboard')">Löschen</button>
                    `;
                    messagesList.appendChild(messageDiv);
                } else {
                    // Protokollieren Sie eine Warnung für Nachrichten mit unerwarteter Struktur.
                    console.warn("Empfangene Nachricht mit unerwarteter Struktur:", msg);
                    // Zeigen Sie dem Benutzer eine Warnung für fehlerhafte Nachrichten an.
                    const warningDiv = document.createElement("div");
                    warningDiv.className = "message bg-yellow-50 border-yellow-200 text-yellow-800"; // Tailwind classes for warning style
                    warningDiv.innerHTML = `<p><strong>Warnung:</strong> Unerwartetes Nachrichtenformat.</p><pre>${JSON.stringify(msg)}</pre>`;
                    messagesList.appendChild(warningDiv);
                }
            });
        })
        .catch(error => {
            // Protokollieren Sie jeden Fehler, der während des Fetch-Vorgangs auftritt.
            console.error('Fehler beim Laden der Nachrichten:', error);
            // Zeigen Sie eine benutzerfreundliche Fehlermeldung an.
            messagesList.innerHTML = `
                <p class="text-center text-red-500">
                    Fehler beim Laden der Nachrichten. Bitte versuchen Sie es später erneut.
                </p>
                <p class="text-center text-red-400 text-sm mt-2">
                    Mögliche Ursache: Das PHP-Skript ist nicht erreichbar oder gibt keine gültigen Daten zurück.
                    Prüfen Sie die Konsole (F12) für Details.
                </p>
            `;
        });
}

// Nachrichten laden, wenn das Fenster geladen ist
window.onload = loadMessages;

// Funktion zum Öffnen des Lösch-Modals (muss implementiert werden)
function openDeleteModal(messageId, type) {
    // Implementieren Sie hier die Logik zum Öffnen des Lösch-Modals
    // Sie müssen ein Modal erstellen und die Nachricht-ID und den Typ an dieses Modal übergeben
    console.log("Lösch-Modal öffnen für Nachricht-ID:", messageId, "und Typ:", type);
}

function formatMessage(message) {
    message = message.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    message = message.replace(/\*(.*?)\*/g, '<em>$1</em>');
    message = message.replace(/__(.*?)__/g, '<u>$1</u>');
    message = message.replace(/\|\|(.*?)\|\|/g, '<span class="spoiler">$1</span>');
    message = message.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
    message = message.replace(/^# (.*$)/gm, '<h1>$1</h1>');
    message = message.replace(/^## (.*$)/gm, '<h2>$1</h2>');
    message = message.replace(/^### (.*$)/gm, '<h3>$1</h3>');

    return message;
}

function createTopic() {
    const title = document.getElementById("topicTitle").value;
    const content = document.getElementById("topicContent").value;
    const mcUsername = loadUsername();

    if (!mcUsername) {
        alert("Bitte melde dich zuerst an!");
        return;
    }

    if (title && content) {
        fetch('save_topic.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ title, content, creator: mcUsername })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert("Thema erfolgreich erstellt!");
                loadTopics(); // Themen neu laden
            } else {
                alert("Fehler beim Erstellen des Themas.");
            }
        })
        .catch(error => console.error('Fehler:', error));
    } else {
        alert("Bitte fülle alle Felder aus!");
    }
}

document.addEventListener("DOMContentLoaded", function() {
function loadTopics() {
    fetch('load_topic.php')
        .then(response => response.json())
        .then(topics => {
            const topicsList = document.getElementById("topicsList");
            topicsList.innerHTML = "";
            topics.forEach(topic => {
                const topicElement = document.createElement("div");
                topicElement.classList.add("topic");
                topicElement.setAttribute("data-topic-id", topic.id);
                topicElement.innerHTML = `
                    <h4>${topic.title}</h4>
                    <p>${topic.content}</p>
                    <p>Erstellt von: <strong>${topic.creator}</strong></p>
                    <button onclick="joinTopic(${topic.id})">Beitreten</button>
                    <button onclick="deleteTopic(${topic.id})">Thema löschen</button>
                `;
                topicsList.appendChild(topicElement);
            });
        })
        .catch(error => console.error('Fehler beim Laden der Themen:', error));
   }
});

function deleteTopic(topicId) {
    const password = prompt("Bitte gib das Admin-Passwort ein:");
    if (password) {
        fetch('check_password.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ password: password })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                fetch(`delete_topic.php?topicId=${topicId}`)
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            loadTopics(); // Themen neu laden
                        } else {
                            alert("Fehler beim Löschen des Themas.");
                        }
                    })
                    .catch(error => console.error('Fehler:', error));
            } else {
                alert("Falsches Passwort!");
            }
        })
        .catch(error => console.error('Fehler:', error));
    }
}

function loadPartners() {
    fetch("load_partner.php")
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                let partnerList = document.getElementById("partner-list");
                partnerList.innerHTML = "";

                data.partners.forEach(partner => {
                    let listItem = document.createElement("li");

                    let werbetextHTML = partner.werbetext.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>');

                    listItem.innerHTML = `<strong>${partner.server_name}</strong> – Owner: ${partner.owner_name}<br>${werbetextHTML}<br><em>Seit: ${partner.seit_wann_partner}</em>`;
                    partnerList.appendChild(listItem);
                });
            } else {
                console.error("Fehler beim Laden der Partner:", data.message);
            }
        })
        .catch(error => console.error("Fehler:", error));
}

window.addEventListener("DOMContentLoaded", loadPartners);

function loadChangelogs() {
    fetch("changelog.php")
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                let changelogList = document.getElementById("changelog-list");
                changelogList.innerHTML = "";

                data.changelogs.forEach(changelog => {
                    let listItem = document.createElement("li");

                    let descriptionHTML = changelog.description.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>');

                    // Autor-Bild dynamisch laden aus changelog.skin
                    let authorImage = `<img src="${changelog.skin}" alt="${changelog.author}" style="width: 30px; height: 30px; border-radius: 50%; margin-left: 10px;">`;

                    let changelogHTML = `
                        <h3 class="changelog-title">${changelog.title}</h3>
                        <em>${changelog.created_at} - Von: ${changelog.author} ${authorImage}</em><br>
                        ${descriptionHTML}
                    `;
                    
                    listItem.innerHTML = changelogHTML;
                    changelogList.appendChild(listItem);
                });
            } else {
                console.error("Fehler beim Laden der Changelogs:", data.message);
            }
        })
        .catch(error => console.error("Fehler:", error));
}

window.addEventListener("DOMContentLoaded", loadChangelogs);

let currentLudariMapIdToDownload = null;

/**
 * Lädt die Liste der verfügbaren Maps vom Server und zeigt sie an.
 */
async function loadLudariMaps() {
    const mapDownloadsDiv = document.getElementById('ludariMapDownloads');
    if (!mapDownloadsDiv) {
        console.error('Element mit ID "ludariMapDownloads" nicht gefunden.');
        return;
    }

    mapDownloadsDiv.innerHTML = '<p>Lade Maps...</p>'; // Ladeanzeige

    try {
        const response = await fetch('get_maps.php');
        const result = await response.json(); // Erwarte ein JSON-Objekt mit 'success' und 'maps'

        if (result.success) {
            const maps = result.maps;
            if (maps.length > 0) {
                mapDownloadsDiv.innerHTML = '<h3>Verfügbare Maps:</h3>';
                maps.forEach(map => {
                    const mapElement = document.createElement('div');
                    mapElement.classList.add('ludari-map-item'); // Eindeutiger Klassenname
                    mapElement.innerHTML = `
                        <h4>${escapeHtml(map.map_name)}</h4>
                        <p>${escapeHtml(map.description)}</p>
                        <button onclick="openLudariEmailModal(${map.id})">Download</button>
                    `;
                    mapDownloadsDiv.appendChild(mapElement);
                });
            } else {
                mapDownloadsDiv.innerHTML = '<p>Aktuell sind keine Maps zum Download verfügbar.</p>';
            }
        } else {
            // Fehler vom PHP-Skript
            mapDownloadsDiv.innerHTML = `<p style="color: red;">Fehler beim Laden der Maps: ${escapeHtml(result.message)}</p>`;
            console.error('Fehler vom Server beim Laden der Maps:', result.message);
        }
    } catch (error) {
        console.error('Fehler beim Abrufen der Maps:', error);
        mapDownloadsDiv.innerHTML = '<p style="color: red;">Es gab einen Netzwerkfehler beim Laden der Maps. Bitte versuche es später erneut.</p>';
    }
}

/**
 * Öffnet das Modal-Fenster für die E-Mail-Eingabe.
 * @param {number} mapId - Die ID der Map, die heruntergeladen werden soll.
 */
function openLudariEmailModal(mapId) {
    currentLudariMapIdToDownload = mapId;
    const emailModal = document.getElementById('ludariEmailModal');
    const emailMessage = document.getElementById('ludariEmailMessage');
    const emailInput = document.getElementById('ludariDownloadEmailInput');

    if (emailModal) {
        emailModal.style.display = 'block';
        emailMessage.textContent = ''; // Nachricht zurücksetzen
        emailMessage.style.color = ''; // Farbe zurücksetzen
        emailInput.value = ''; // Eingabefeld leeren
    }
}

/**
 * Schließt das Modal-Fenster für die E-Mail-Eingabe.
 */
function closeLudariEmailModal() {
    const emailModal = document.getElementById('ludariEmailModal');
    if (emailModal) {
        emailModal.style.display = 'none';
    }
}

/**
 * Sendet die E-Mail-Adresse und die Map-ID an das PHP-Backend, um einen Download-Link anzufordern.
 */
async function requestLudariDownloadLink() {
    const emailInput = document.getElementById('ludariDownloadEmailInput');
    const emailMessage = document.getElementById('ludariEmailMessage');
    const email = emailInput.value.trim(); // Leerzeichen entfernen

    if (!email || !currentLudariMapIdToDownload) {
        emailMessage.style.color = 'red';
        emailMessage.textContent = 'Bitte gib eine gültige E-Mail-Adresse ein.';
        return;
    }

    // Einfache E-Mail-Validierung
    if (!/\S+@\S+\.\S+/.test(email)) {
        emailMessage.style.color = 'red';
        emailMessage.textContent = 'Bitte gib eine gültige E-Mail-Adresse ein (z.B. user@example.com).';
        return;
    }

    emailMessage.style.color = 'orange'; // Farbe für "Sende Anfrage..."
    emailMessage.textContent = 'Sende Anfrage... Bitte warten.';

    try {
        const response = await fetch('request_download.php', {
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
            // Optional: Modal nach erfolgreicher Anforderung nach kurzer Zeit schließen
            // setTimeout(() => closeLudariEmailModal(), 3000);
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

/**
 * Hilfsfunktion zum Escaping von HTML-Sonderzeichen, um XSS zu verhindern.
 * @param {string} str - Der zu escapende String.
 * @returns {string} Der escapte String.
 */
function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}


// --- Initialisierung beim Laden der Seite ---
document.addEventListener('DOMContentLoaded', () => {
    // Lade die Maps, wenn die Seite geladen ist
    loadLudariMaps();

    // Event Listener für das Schließen des Modals bei Klick außerhalb
    const ludariEmailModal = document.getElementById('ludariEmailModal');
    if (ludariEmailModal) {
        window.addEventListener('click', (event) => {
            if (event.target === ludariEmailModal) {
                closeLudariEmailModal();
            }
        });
    }

    // Füge hier weitere DOMContentLoaded-Logik hinzu, falls vorhanden
    // Beispiel: Initialisierung für das Schwarze Brett, falls dies auch in script.js ist
    // if (typeof loadMessages === 'function') {
    //     loadMessages();
    // }
});
