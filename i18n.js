// Sprachwahl Deutsch / Englisch. Läuft komplett im Browser, keine externen Dienste.
// Deutsch steht direkt im HTML. Für Englisch werden Texte beim Laden über das
// Wörterbuch unten ersetzt, auch Texte, die später per JS dazukommen.
// Neue Texte: deutschen Satz als Schlüssel, englischen als Wert eintragen.
// Fehlt ein Eintrag, bleibt der Text einfach deutsch.
// Bereiche mit data-i18n-skip werden nicht übersetzt (z. B. Impressum, Admin).
(function () {
    "use strict";

    const STORAGE_KEY = "ludari-lang";
    const LANGS = ["de", "en"];

    function readLang() {
        let lang = "de";
        try {
            const fromUrl = new URLSearchParams(window.location.search).get("lang");
            if (LANGS.includes(fromUrl)) localStorage.setItem(STORAGE_KEY, fromUrl);
            const saved = localStorage.getItem(STORAGE_KEY);
            if (LANGS.includes(saved)) lang = saved;
        } catch (e) {
            /* localStorage gesperrt: dann eben Deutsch */
        }
        return lang;
    }

    const lang = readLang();
    document.documentElement.lang = lang;

    const EN = {
        // ---------- Seitentitel & Beschreibungen ----------
        "Ludari.at – Minecraft-Netzwerk aus Österreich": "Ludari.at – Minecraft network from Austria",
        "Ludari – das Minecraft-Netzwerk aus Österreich. Live-Serverstatus, Discord-Community, der Ludwin Bot und alle News auf einen Blick.": "Ludari – the Minecraft network from Austria. Live server status, Discord community, the Ludwin bot and all the news at a glance.",
        "Über den Server | Ludari.at": "About the server | Ludari.at",
        "Was ist Ludari? Infos zum Minecraft-Server und unserer Mission.": "What is Ludari? Info about the Minecraft server and our mission.",
        "Regeln | Ludari.at": "Rules | Ludari.at",
        "Die offiziellen Server-, Discord- und Community-Regeln von Ludari.": "The official server, Discord and community rules of Ludari.",
        "Alle Features, Commands und Minigames von Ludwin – dem offiziellen Ludari Discord Bot.": "All features, commands and minigames of Ludwin – the official Ludari Discord bot.",
        "Unsere Partner-Server – Communities, die Ludari unterstützen und die wir unterstützen.": "Our partner servers – communities that support Ludari and that we support.",
        "Server-Maps | Ludari.at": "Server maps | Ludari.at",
        "Alte Ludari Minecraft-Server-Maps zum Download, mit deinem Discord-Account.": "Old Ludari Minecraft server maps to download, with your Discord account.",
        "Mein Profil | Ludari.at": "My profile | Ludari.at",
        "Dein Ludari-Profil: Minecraft-Account verknüpfen, Stats und Downloads.": "Your Ludari profile: link your Minecraft account, stats and downloads.",
        "404 – Seite nicht gefunden | Ludari.at": "404 – Page not found | Ludari.at",
        "Hoppla! Die gesuchte Seite auf Ludari.at wurde leider nicht gefunden.": "Oops! The page you were looking for on Ludari.at doesn't exist.",
        "Ludari.at | Wartungsarbeiten": "Ludari.at | Maintenance",
        "Datenschutz - Ludari.at": "Privacy policy - Ludari.at",
        "Impressum - Ludari.at": "Legal notice - Ludari.at",

        // ---------- Navigation, Footer, Account-Menü ----------
        "Ludari Startseite": "Ludari home",
        "Zur Ludari Startseite": "To the Ludari home page",
        "Hauptmenü": "Main menu",
        "Start": "Home",
        "Über uns": "About us",
        "Regeln": "Rules",
        "Partner": "Partners",
        "Discord joinen": "Join Discord",
        "Menü öffnen": "Open menu",
        "Menü schließen": "Close menu",
        "Alle Rechte vorbehalten": "All rights reserved",
        "Ludari Systems · Alle Rechte vorbehalten ·": "Ludari Systems · All rights reserved ·",
        "Ludari Systems | Alle Rechte vorbehalten |": "Ludari Systems | All rights reserved |",
        "Impressum": "Legal notice",
        "Datenschutz": "Privacy",
        "Account-Menü": "Account menu",
        "🌍 Sprache": "🌍 Language",
        "🔑 Login": "🔑 Log in",
        "✨ Registrieren": "✨ Sign up",
        "Beides läuft über Discord, kein extra Passwort nötig.": "Both go through Discord, no extra password needed.",
        "👤 Mein Profil": "👤 My profile",
        "🗺️ Maps herunterladen": "🗺️ Download maps",
        "🛠️ Admin-Panel": "🛠️ Admin panel",
        "🚪 Logout": "🚪 Log out",
        "Login abgebrochen.": "Login cancelled.",
        "Login abgelaufen, bitte nochmal versuchen.": "Login expired, please try again.",
        "Login hat gerade nicht geklappt, bitte später nochmal versuchen.": "Login didn't work right now, please try again later.",
        "Dieser Account ist gesperrt.": "This account is banned.",
        "Diese Seite gibt's nur auf Deutsch, weil die deutsche Fassung rechtlich verbindlich ist.": "This page is only available in German, because the German version is the legally binding one.",

        // ---------- Startseite ----------
        "Ludari – Minecraft-Netzwerk aus Österreich": "Ludari – Minecraft network from Austria",
        "Ludari - Tauche ein in eine Welt voller Fantasie, und einem Server der immer Up-To Date ist - Ludari.at": "Ludari - Dive into a world full of fantasy, on a server that's always up to date - Ludari.at",
        "💬 Discord joinen": "💬 Join Discord",
        "Server wird geprüft…": "Checking server…",
        "Server gerade offline": "Server is offline right now",
        "Server online · 1 Spieler gerade drauf": "Server online · 1 player on right now",
        "Spieler online": "Players online",
        "Discord online": "Discord online",
        "Version": "Version",
        "🎮 Was gibt's bei Ludari?": "🎮 What's up at Ludari?",
        "Server, Bot und ein paar Web-Helferlein direkt aus der Ludari-Küche.": "Server, bot and a few little web tools straight from the Ludari kitchen.",
        "🤖 Ludwin Bot": "🤖 Ludwin Bot",
        "Economy, Bingo-Minigame und Live-Leaderboard für deinen Discord.": "Economy, a bingo minigame and a live leaderboard for your Discord.",
        "🗺️ Alte Maps": "🗺️ Old maps",
        "Lad dir vergangene Ludari-Welten runter und schwelg in Erinnerungen.": "Download past Ludari worlds and take a trip down memory lane.",
        "📖 Regelwerk": "📖 Rulebook",
        "Kurz reinschauen, bevor du joinst. Fair Play first.": "Take a quick look before you join. Fair play first.",
        "Brauchst du ein 100% sicheres Passwort? Unser Generator regelt das für dich.": "Need a 100% secure password? Our generator has you covered.",
        "Der Ludari Globus, kann auch als Bildschirmschoner verwendet werden.": "The Ludari globe, also works as a screensaver.",
        "🤝 Partner": "🤝 Partners",
        "Server und Projekte, mit denen wir zusammenarbeiten.": "Servers and projects we team up with.",
        "👑 Unser Team": "👑 Our team",
        "CEO, Owner & Head of Ludari": "CEO, owner & head of Ludari",
        "Organisation": "Organisation",
        "Administration": "Administration",
        "Tage": "Days",
        "Std": "Hrs",
        "Min": "Min",
        "Sek": "Sec",
        "Neues Projekt in Arbeit": "New project in the works",
        "Im Hintergrund wird an etwas Neuem gebaut. Ein Datum gibt's noch nicht, stay tuned!": "Something new is being built behind the scenes. No date yet, stay tuned!",
        "📰 Neuigkeiten & Updates": "📰 News & updates",
        "Plugins & Server sind in Entwicklung.": "Plugins & server are in development.",
        "Ludari Create 2 in Entwicklung": "Ludari Create 2 in development",
        "Die Server-Infrastruktur steht und die ersten 3D-Assets sind im Blockbench fertig. Macht euch ready für das krasseste Create-Erlebnis!": "The server infrastructure is up and the first 3D assets are done in Blockbench. Get ready for the sickest Create experience ever!",
        "Neuer Passwort-Generator": "New password generator",
        "Wir haben ein eigenes Web-Tool gelauncht! Check es unter": "We launched our own web tool! Check it out at",
        "ab.": ".",
        "Mär": "Mar",
        "Mai": "May",
        "Okt": "Oct",
        "Dez": "Dec",
        "IP-Adresse kopiert!": "IP address copied!",

        // ---------- Über uns ----------
        "Was ist Ludari?": "What is Ludari?",
        "Ludari ist ein einzigartiger Minecraft-Server aus Österreich, der sich auf Abenteuer, Community und Spaß konzentriert. Unser Server bietet eine Vielzahl von Features, darunter:": "Ludari is a one-of-a-kind Minecraft server from Austria, all about adventure, community and fun. Our server has loads of features, including:",
        "Survival Multiplayer Server - SMP Server": "Survival multiplayer server - SMP server",
        "Gigantische Bauprojekte": "Gigantic build projects",
        "Aktive und freundliche Community": "Active and friendly community",
        "Unsere Mission": "Our mission",
        "Ludari dient dazu gemeinsam mit Freunden auf einem Server zusammenzukommen oder neue Freunde zu finden.": "Ludari is a place to hang out with your friends on one server, or to make new ones.",
        "Alte Server-Maps": "Old server maps",
        "Vergangene Ludari-Welten zum Download findest du jetzt auf einer eigenen Seite.": "Past Ludari worlds to download now have their own page.",
        "🗺️ Zu den Maps": "🗺️ Go to the maps",

        // ---------- Regeln ----------
        "Ludari Regelwerk": "Ludari rulebook",
        "Letzte Aktualisierung: Dezember 2026 · Bei Fragen:": "Last updated: December 2026 · Questions:",
        "Inhaltsverzeichnis": "Table of contents",
        "📖 Inhalt": "📖 Contents",
        "📌 Allgemeine Regeln": "📌 General rules",
        "🧱 Minecraft-Regeln": "🧱 Minecraft rules",
        "1. Cheats & Modifikationen": "1. Cheats & mods",
        "2. Spielverhalten": "2. Gameplay",
        "3. Bauen & Gebiete": "3. Building & areas",
        "4. Community & Meldungen": "4. Community & reports",
        "5. Exploits & Server-Sicherheit": "5. Exploits & server security",
        "💬 Discord-Regeln": "💬 Discord rules",
        "1. Verhalten & Kommunikation": "1. Behaviour & communication",
        "2. Voice & Technik": "2. Voice & tech",
        "3. Werbung & Inhalte": "3. Advertising & content",
        "4. Rechtliches & Datenschutz": "4. Legal & privacy",
        "🎭 Roleplay-Regeln": "🎭 Roleplay rules",
        "1. Grundprinzipien": "1. Core principles",
        "2. Konflikte & Gewalt": "2. Conflicts & violence",
        "3. Charakter & Verhalten": "3. Character & behaviour",
        "4. Aufbau & Territorien": "4. Building & territories",
        "5. Sonstiges": "5. Other",
        "6. Eigentum & Besitzverhältnisse": "6. Property & ownership",
        "7. Strafen & Sanktionen": "7. Punishments & sanctions",
        "🔍 Regel suchen, z. B. X-Ray, Werbung, PvP …": "🔍 Search rules, e.g. X-ray, advertising, PvP …",
        "Regeln durchsuchen": "Search rules",
        "Alle aufklappen": "Expand all",
        "Alle zuklappen": "Collapse all",
        "Keine Regel gefunden 🤔 Probier ein anderes Wort.": "No rule found 🤔 Try another word.",
        "NEU": "NEW",
        // Allgemein
        "Alle Mitglieder verhalten sich respektvoll und fair.": "All members treat each other with respect and play fair.",
        "Beleidigungen, Hetze, Diskriminierung (Rassismus, Sexismus, etc.) sind streng verboten.": "Insults, hate speech and discrimination (racism, sexism, etc.) are strictly forbidden.",
        "Privatsphäre ist zu achten. Kein Doxxing, Aufzeichnen ohne Zustimmung, etc.": "Respect people's privacy. No doxxing, no recording without consent, etc.",
        "Anweisungen des Teams (Admins, Moderatoren, Support) sind bindend.": "Instructions from the team (admins, moderators, support) are binding.",
        "Bugs dürfen nicht ausgenutzt werden – bitte sofort melden.": "Bugs must not be exploited – please report them right away.",
        "Sicherheitslücken (Server, Website, Bot) nur privat ans Team melden, nicht öffentlich posten, weitergeben oder ausprobieren.": "Report security holes (server, website, bot) privately to the team only. Don't post them publicly, share them or try them out.",
        "Multiaccounts zur Umgehung von Strafen oder Manipulation sind verboten.": "Alt accounts to dodge punishments or to manipulate things are forbidden.",
        "Wer einen Bann mit anderen Accounts, VPN oder über Freunde umgeht, wird auf allen Accounts dauerhaft gebannt.": "Anyone who dodges a ban with other accounts, a VPN or through friends gets permanently banned on all accounts.",
        "Accounts dürfen nicht geteilt, verliehen oder verkauft werden. Du haftest für alles, was mit deinem Account passiert.": "Accounts must not be shared, lent or sold. You're responsible for everything that happens with your account.",
        "Sich als Teammitglied ausgeben oder falsche Team-Aussagen verbreiten ist verboten.": "Pretending to be a team member or spreading fake team statements is forbidden.",
        "Betrug (Scamming) bei Handel, Absprachen oder Gewinnspielen ist verboten. Spielinhalte gegen Echtgeld zu handeln ist ebenfalls verboten.": "Scamming in trades, deals or giveaways is forbidden. Trading in-game stuff for real money is also forbidden.",
        "Fremdwerbung nur mit ausdrücklicher Genehmigung.": "Advertising for others only with explicit permission.",
        "Verstöße in Ludari-Gemeinschaften (Clans, Nationen) können zu Ausschluss führen.": "Violations in Ludari groups (clans, nations) can get you kicked out of them.",
        "Weitere Regeln können jederzeit ergänzt werden. Änderungen werden im Discord angekündigt.": "More rules can be added at any time. Changes are announced on Discord.",
        "Mit dem Joinen akzeptierst du dieses Regelwerk. Unwissenheit schützt nicht vor Strafe.": "By joining you accept this rulebook. Not knowing the rules doesn't protect you from punishment.",
        "Es zählt der Sinn einer Regel, nicht nur der Wortlaut. Wer offensichtlich Schlupflöcher sucht, kann trotzdem bestraft werden.": "What counts is the spirit of a rule, not just its wording. Anyone obviously hunting for loopholes can still be punished.",
        "Strafen gelten auf Minecraft-Server und Discord gleichermaßen. Bei schweren Verstößen (Cheats, Doxxing, Betrug, Bann-Umgehung, Server-Angriffe) kann ohne Verwarnung sofort ein permanenter Bann folgen.": "Punishments apply equally on the Minecraft server and on Discord. Serious violations (cheats, doxxing, scams, ban evasion, attacks on the server) can lead to an instant permanent ban without a warning.",
        "Einspruch gegen eine Strafe ist einmalig per Ticket im Discord möglich. Danach ist die Entscheidung des Teams endgültig.": "You can appeal a punishment once via a ticket on Discord. After that, the team's decision is final.",
        // Minecraft 1
        "Verboten:": "Forbidden:",
        "Hacks (KillAura, Fly, Speed, X-Ray), AutoClicker, Scriptbots": "Hacks (KillAura, fly, speed, X-ray), autoclickers, script bots",
        "Ebenfalls verboten:": "Also forbidden:",
        "Hacked Clients, Freecam, Baritone & andere Bots, Auto-Fish, Makros, Schematica-Printer und alle Mods, die einen unfairen Vorteil verschaffen": "Hacked clients, freecam, Baritone & other bots, auto-fish, macros, Schematica printer and any mod that gives you an unfair advantage",
        "Erlaubt:": "Allowed:",
        "OptiFine, LabyMod (nur Cosmetics), Minimap (ohne Entity-Radar und ohne Höhlen-/Erz-Ansicht)": "OptiFine, LabyMod (cosmetics only), minimap (without entity radar and without cave/ore view)",
        "Nicht sicher?": "Not sure?",
        "Was hier nicht als erlaubt steht, ist nicht automatisch erlaubt. Frag vorher das Team": "Anything not listed as allowed isn't automatically allowed. Ask the team first",
        "Texturepacks:": "Texture packs:",
        "Nur visuelle Änderungen, keine X-Ray Texturen": "Visual changes only, no X-ray textures",
        // Minecraft 2
        "Griefing & Diebstahl:": "Griefing & stealing:",
        "Nur in PvP-Zonen erlaubt": "Only allowed in PvP zones",
        "PvP:": "PvP:",
        "Nur mit beidseitiger Zustimmung oder in PvP-Welten (/PVP während RP aktiv)": "Only if both sides agree or in PvP worlds (/PVP active during RP)",
        "Redstone:": "Redstone:",
        "Kein Lag-Spamming (schnelle Clocks, TNT-Duper)": "No lag spamming (fast clocks, TNT dupers)",
        "AFK-Farmen:": "AFK farms:",
        "Nur, wenn Serverleistung nicht überlastet wird": "Only as long as they don't overload the server",
        "Chat:": "Chat:",
        "Keine NSFW Inhalte, zivilisiertes Verhalten im öffentlichen Chat": "No NSFW content, keep it civil in public chat",
        "Duping:": "Duping:",
        "Items oder Blöcke vervielfältigen ist verboten, egal ob per Bug, Mod oder Mechanik": "Duplicating items or blocks is forbidden, whether by bug, mod or game mechanic",
        "Combat-Logging:": "Combat logging:",
        "Ausloggen während eines Kampfes, um nicht zu sterben, ist verboten": "Logging out during a fight so you don't die is forbidden",
        "Spawn-Killing & Fallen:": "Spawn killing & traps:",
        "Spieler am Spawn oder in Fallen immer wieder töten ist verboten": "Killing players over and over at spawn or in traps is forbidden",
        "Diebstahl bleibt Diebstahl:": "Stealing is stealing:",
        "Auch wer in einem Claim getrusted ist, darf dort nichts ohne Erlaubnis nehmen oder abbauen": "Even if you're trusted in a claim, you can't take or mine anything there without permission",
        // Minecraft 3
        "Baustil:": "Building style:",
        "Rücksicht auf Umgebung, kein Spam-Bauen": "Respect your surroundings, no spam building",
        "Claims:": "Claims:",
        "Unbenutzte Claims können nach Rücksprache entfernt werden": "Unused claims can be removed after checking with the owner",
        "Städte / Nationen:": "Towns / nations:",
        "Roleplay-Kriege nur mit Zustimmung aller Beteiligten": "Roleplay wars only with everyone involved agreeing",
        "Scherze:": "Pranks:",
        "Nur erlaubt, wenn kein Schaden entsteht": "Only allowed if nothing gets damaged",
        "Gebäude:": "Buildings:",
        "Keine FSK-18 Gebäude (Strip Clubs, etc.)": "No 18+ buildings (strip clubs, etc.)",
        // Minecraft 4
        "Zivilisiertes Verhalten im Chat, kein Spam, Flame oder Capslock": "Keep it civil in chat, no spam, flaming or caps lock",
        "Regelverstöße diskret beim Team melden, nicht öffentlich anprangern": "Report rule breaks quietly to the team, don't call people out in public",
        "Bei Verstößen kann temporärer oder permanenter Bann folgen": "Violations can lead to a temporary or permanent ban",
        "Das Serverteam behält sich das Recht vor, private Nachrichten im Spiel ausschließlich bei Verdacht auf Regelverstöße einzusehen": "The server team reserves the right to view private in-game messages, but only if a rule break is suspected",
        // Minecraft 5
        "Absichtliches Crashen oder Lahmlegen des Servers (Lag-Maschinen, Crash-Bücher/-Items, Packet-Exploits, Chunk-Ban) = permanenter Bann": "Deliberately crashing or freezing the server (lag machines, crash books/items, packet exploits, chunk bans) = permanent ban",
        "Kein Ausnutzen von Plugin-Befehlen, Shops oder Economy-Fehlern. Fehler sofort melden, nicht weitergeben": "No abusing plugin commands, shops or economy bugs. Report bugs right away, don't share them",
        "Keine Bots, Skripte oder automatisierten Tools zum Verbinden, Spammen oder Abfragen des Servers": "No bots, scripts or automated tools to connect to, spam or query the server",
        "Keine Versuche, Teamrechte, Passwörter oder Zugang zu Server, Website oder Admin-Panel zu bekommen": "No attempts to get team permissions, passwords or access to the server, website or admin panel",
        "Wer eine Lücke verantwortungsvoll meldet, bekommt keinen Ärger, sondern ein Danke 💜": "If you report a hole responsibly, you won't get in trouble, you'll get a thank-you 💜",
        // Discord
        "Respektvoller Umgang Pflicht, keine beleidigende Sprache": "Be respectful, no offensive language",
        "Spam, Capslock, Kettennachrichten, nervige Emojis vermeiden": "Avoid spam, caps lock, chain messages and annoying emojis",
        "NSFW, Gewalt, extremistische Inhalte = sofortiger Bann": "NSFW, violent or extremist content = instant ban",
        "Nickname, Profilbild & Status müssen angemessen sein": "Nickname, profile picture & status must be appropriate",
        "DM-Werbung oder Mod-DMs ohne Zustimmung verboten": "Advertising via DM or DMing mods without consent is forbidden",
        "Keine Links zu Phishing, Schadsoftware, IP-Loggern oder Fake-Gewinnspielen (z. B. „Gratis Nitro“)": "No links to phishing, malware, IP loggers or fake giveaways (e.g. “free Nitro”)",
        "Keine Selfbots, keine Raids und kein Massen-Pingen (@everyone, @here, viele Rollen oder User)": "No selfbots, no raids and no mass pinging (@everyone, @here, lots of roles or users)",
        "Soundboards nur in erlaubten Channels": "Soundboards only in channels where they're allowed",
        "Aufnahmen nur mit vorheriger Zustimmung aller Beteiligten": "Recordings only with everyone's consent beforehand",
        "Keine absichtliche Störung von Gesprächen (Trolling, Musik-Spam)": "No deliberately disrupting conversations (trolling, music spam)",
        "Eigenwerbung nur in freigegebenen Channels": "Self-promotion only in approved channels",
        "Fremdwerbung nur mit Admin-Genehmigung": "Advertising for others only with admin permission",
        "Spoiler nur mit Spoiler-Tags": "Spoilers only with spoiler tags",
        "Keine Raubkopien, Cracks, geleakten Inhalte oder Account-Verkäufe posten": "Don't post pirated stuff, cracks, leaked content or account sales",
        "Team darf Inhalte löschen oder Nutzer entfernen": "The team may delete content or remove users",
        "Nutzung = Zustimmung zur": "Using the server = agreeing to the",
        "Datenschutzerklärung": "privacy policy",
        "Minecraft- & Discord-Account können mit IP verknüpft werden": "Minecraft & Discord accounts may be linked to your IP",
        "Es gelten": "Applicable:",
        "Discord TOS": "Discord ToS",
        "Minecraft EULA": "Minecraft EULA",
        // Roleplay
        "RP basiert auf freiwilligem, respektvollem Miteinander": "RP is based on voluntary, respectful interaction",
        "OOC bleibt strikt von IC getrennt": "OOC stays strictly separate from IC",
        "Meta-Gaming verboten": "No metagaming",
        "Power-RP untersagt": "No power RP",
        "RP-Handlungen sollen logisch, nachvollziehbar und fair sein": "RP actions should be logical, understandable and fair",
        "Gewalt im RP nur mit Zustimmung der Beteiligten": "Violence in RP only with the consent of those involved",
        "/pvp muss bei RP-Kämpfen aktiv sein": "/pvp must be active during RP fights",
        "Random-Kills oder Provokationen ohne RP-Hintergrund verboten": "Random kills or provoking without an RP reason are forbidden",
        "RP-Kriege vorher absprachepflichtig": "RP wars must be agreed on beforehand",
        "Charakter soll konsistent mit Hintergrund sein": "Your character should be consistent with their backstory",
        "Mehrfachcharaktere nur ohne Missbrauch für Vorteile": "Multiple characters only if not abused for advantages",
        "Respektiere Grenzen anderer, keine erzwungenen Handlungen": "Respect other people's boundaries, no forced actions",
        "RP mit sensiblen Inhalten nur nach OOC-Absprache": "RP with sensitive content only after agreeing OOC",
        "Territorien müssen gekennzeichnet oder im Discord dokumentiert sein": "Territories must be marked or documented on Discord",
        "Bau von RP-Gebieten nur nach Absprache mit Team/Fraktionsführern": "Building RP areas only after checking with the team/faction leaders",
        "Fremdes RP-Territorium nur mit Erlaubnis nutzen": "Only use someone else's RP territory with permission",
        "Redstone darf andere Spieler nicht behindern oder Lags verursachen": "Redstone must not get in other players' way or cause lag",
        "RP-Chats nicht für OOC nutzen": "Don't use RP chats for OOC",
        "Technische Hilfen nur nach Absprache mit Admins": "Technical aids only after checking with the admins",
        "Magische Gegenstände müssen RP-logisch eingebunden sein": "Magic items have to fit the RP logically",
        "RP-Verstöße können IC & OOC Konsequenzen haben": "RP violations can have IC & OOC consequences",
        "Story-Events dürfen nicht sabotiert werden": "Story events must not be sabotaged",
        "Privates Eigentum darf nur vom Besitzer betreten/verändert werden": "Private property may only be entered/changed by its owner",
        "Alles innerhalb privater Strukturen gilt als Eigentum": "Everything inside private buildings counts as property",
        "Gemeinschaftseigentum unterliegt Leitung der Fraktion/Stadt": "Shared property is managed by the faction/town leadership",
        "Fremde RP-Territorien nur mit Erlaubnis betreten": "Only enter other RP territories with permission",
        "Unbenutzte Claims können vom Team übernommen oder gelöscht werden": "Unused claims can be taken over or deleted by the team",
        "Gebäude mit sensiblen Inhalten müssen klar RP-gekennzeichnet sein": "Buildings with sensitive content must be clearly marked as RP",
        "Verstöße werden geahndet: Verwarnung → temporärer Bann → permanenter Bann": "Violations are punished: warning → temporary ban → permanent ban",
        "Teamentscheidungen sind endgültig": "Team decisions are final",
        "Wiederholte Verstöße = sofortige Sanktionen": "Repeated violations = immediate sanctions",
        "Belästigung, Sabotage oder RP-Zerstörung = dauerhafte Strafen möglich": "Harassment, sabotage or wrecking RP = permanent punishments possible",

        // ---------- Ludwin ----------
        "Der offizielle Discord-Bot für das Ludari Netzwerk. Next-Level Economy, packende Minigames, smarte Dashboards und Minecraft-Integration – alles in einem sicken System vereint. Hol ihn dir auf deinen Server! 🚀": "The official Discord bot of the Ludari network. Next-level economy, addictive minigames, smart dashboards and Minecraft integration – all in one sick system. Get him on your server! 🚀",
        "🔗 Ludwin Einladen": "🔗 Invite Ludwin",
        "Was kann er? 👀": "What can he do? 👀",
        "💰 Economy & Bank": "💰 Economy & bank",
        "Verdiene Coins, trade mit deinen Homies, klettere das Live-Leaderboard hoch und halte deine Kasse sicher.": "Earn coins, trade with your homies, climb the live leaderboard and keep your cash safe.",
        "🎱 Bingo Minigame": "🎱 Bingo minigame",
        "Zocke epische 3x3 Bingo-Matches gegen andere User, markiere gezogene Zahlen live und räum den fetten Pot ab!": "Play epic 3x3 bingo matches against other users, mark drawn numbers live and take the fat pot!",
        "⚙️ Smart Setup": "⚙️ Smart setup",
        "Vergiss komplizierte Befehle. Konfiguriere Kanäle, Broadcasts und die Minecraft-IP ganz entspannt über interaktive Dashboards.": "Forget complicated commands. Set up channels, broadcasts and the Minecraft IP the chill way with interactive dashboards.",
        "Wichtige Commands 💻": "Key commands 💻",
        "Öffnet das interaktive Dashboard zur Server-Konfiguration.": "Opens the interactive dashboard for server setup.",
        "Check deinen Kontostand und verwalte deine Coins.": "Check your balance and manage your coins.",
        "Schaufel Coins rüber an andere Spieler im Netzwerk.": "Shovel coins over to other players in the network.",
        "Starte eine spannende Bingo-Lobby mit anpassbarem Einsatz.": "Start an exciting bingo lobby with a custom stake.",
        "Checkt das Ludari-Netzwerk und liefert Live-Serverinfos.": "Checks the Ludari network and delivers live server info.",
        "🛡️ Ludwin's Home": "🛡️ Ludwin's home",
        "Auf diesen Servern mischt der Bot gerade das Netz auf:": "These are the servers the bot is currently shaking up:",
        "Lade Server-Daten... ⏳": "Loading server data... ⏳",
        "Lade Top-Liste... ⏳": "Loading top list... ⏳",
        "Noch keine Einträge in der Bank vorhanden.": "No bank entries yet.",
        "Fehler beim Laden der Rangliste.": "Couldn't load the leaderboard.",
        "Bot-Server werden aktuell synchronisiert... ⏳": "Bot servers are syncing right now... ⏳",

        // ---------- Partner ----------
        "Unsere Partner": "Our partners",
        "Hier findest du eine Liste unserer Partner-Server. Diese Server unterstützen uns und wir sie im Gegenzug.": "Here's a list of our partner servers. They support us and we support them back.",

        // ---------- Maps ----------
        "Ludari Server-Maps": "Ludari server maps",
        "Hier findest du vergangene Server-Maps von Ludari zum Download. Tauche ein in die Geschichte unserer Welten!": "Download past Ludari server maps here. Dive into the history of our worlds!",
        "Lade Maps...": "Loading maps...",
        "Die Maps konnten gerade nicht geladen werden. Versuch es später nochmal.": "The maps couldn't be loaded right now. Try again later.",
        "Aktuell sind keine Maps zum Download verfügbar.": "No maps available for download right now.",
        "🔒 Zum Herunterladen brauchst du einen Ludari-Account. Einfach": "🔒 You need a Ludari account to download. Just",
        "mit Discord einloggen": "log in with Discord",
        ", das dauert nur ein paar Sekunden.": ", it only takes a few seconds.",
        "⬇️ Download": "⬇️ Download",
        "🔒 Einloggen zum Download": "🔒 Log in to download",
        "MC Version:": "MC version:",
        "Größe:": "Size:",
        "Keine Beschreibung vorhanden.": "No description available.",
        "Netzwerkfehler. Bitte versuche es später erneut.": "Network error. Please try again later.",

        // ---------- Profil ----------
        "👤 Dein Profil": "👤 Your profile",
        "Log dich mit Discord ein, dann kannst du hier deinen Minecraft-Account verknüpfen und deine Stats und Downloads sehen.": "Log in with Discord, then you can link your Minecraft account here and see your stats and downloads.",
        "🎮 Mit Discord einloggen": "🎮 Log in with Discord",
        "⛏️ Minecraft-Account": "⛏️ Minecraft account",
        "📊 Alle meine Stats": "📊 All my stats",
        "Verknüpfung lösen": "Unlink",
        "Sicher? Nochmal klicken": "Sure? Click again",
        "Verknüpf deinen Minecraft-Account, dann siehst du hier deinen Skin und deine Server-Stats. So geht's:": "Link your Minecraft account and you'll see your skin and server stats here. Here's how:",
        "Code holen": "Get a code",
        "Auf": "Join",
        "joinen": "",
        "Im Chat": "Type",
        "eingeben, fertig ✨": "in chat, done ✨",
        "Dein Code": "Your code",
        "Befehl kopieren": "Copy command",
        "Klick drauf zum Kopieren · gültig noch": "Click to copy · valid for",
        "⏳ Warte auf deinen": "⏳ Waiting for your",
        "im Spiel…": "in game…",
        "🔗 Code holen": "🔗 Get a code",
        "🔄 Neuen Code holen": "🔄 Get a new code",
        "Der Code ist abgelaufen. Hol dir einfach einen neuen.": "The code expired. Just grab a new one.",
        "📊 Deine Server-Stats": "📊 Your server stats",
        "🗺️ Deine Map-Downloads": "🗺️ Your map downloads",
        "Noch keine Maps geladen.": "No maps downloaded yet.",
        "Zu den Maps →": "Go to the maps →",
        "Sobald dein Minecraft-Account verknüpft ist, siehst du hier deine Stats.": "Once your Minecraft account is linked, you'll see your stats here.",
        "Die Stats sind gerade nicht erreichbar. Probier es später nochmal.": "Stats aren't reachable right now. Try again later.",
        "Verknüpfung gelöst. Du kannst jederzeit einen neuen Code holen.": "Unlinked. You can get a new code any time.",
        "Da ist was schiefgelaufen, probier es nochmal.": "Something went wrong, try again.",
        "👑 Admin": "👑 Admin",
        "🛡️ Team": "🛡️ Team",
        "🎮 Spieler": "🎮 Player",

        // ---------- Stats ----------
        "📊 Ludari Attack 2: Live-Statistiken": "📊 Ludari Attack 2: live stats",
        "Spielerzahlen, Bestenlisten und alles, was gerade auf dem Server passiert.": "Player counts, leaderboards and everything happening on the server right now.",
        "Server aktuell Offline": "Server currently offline",
        "Der Minecraft-Server ist momentan nicht erreichbar. Du siehst den zuletzt gespeicherten Stand der Statistiken.": "The Minecraft server can't be reached right now. You're seeing the last saved stats.",
        "Live-Übersicht": "Live overview",
        "Live Synchronisiert": "Live synced",
        "Server Online · Live": "Server online · live",
        "Server Offline": "Server offline",
        "Spieler Online": "Players online",
        "Blöcke Abgebaut (Gesamt)": "Blocks mined (total)",
        "Stunden Gespielt (Gesamt)": "Hours played (total)",
        "Tode Gesamt": "Total deaths",
        "Spielerprofil öffnen": "Open player profile",
        "💡 Wusstest du schon?": "💡 Did you know?",
        "Lade spannende Fakten vom Server...": "Loading fun facts from the server...",
        "Klicken für nächsten Fun Fact": "Click for the next fun fact",
        "🎲 Nächster Fact": "🎲 Next fact",
        "💀 Neustes Opfer auf dem Server": "💀 Latest victim on the server",
        "Noch niemand ist bisher gestorben.": "Nobody has died yet.",
        "🟢 Gerade Online (": "🟢 Online now (",
        "👥 Bekannte Spieler (": "👥 Known players (",
        "Klicke auf einen Spieler, um sein vollständiges Profil zu öffnen.": "Click a player to open their full profile.",
        "Aktuell ist kein Spieler registriert oder online.": "No players registered or online right now.",
        "⚡ Letzte Server-Events": "⚡ Latest server events",
        "Die aktuellsten Fortschritte, Challenges und Tode.": "The latest advancements, challenges and deaths.",
        "Noch keine Events aufgezeichnet.": "No events recorded yet.",
        "🏆 Bestenlisten": "🏆 Leaderboards",
        "🔍 Spielername + Enter zum Öffnen...": "🔍 Player name + Enter to open...",
        "Noch keine Daten vorhanden.": "No data yet.",
        "← Zurück zur Gesamtübersicht": "← Back to the overview",
        "Teilnehmer · Ludari Attack 2": "Participant · Ludari Attack 2",
        "SPIELER": "PLAYER",
        "Gerade live auf dem Server": "Live on the server right now",
        "Gerade auf dem Server online": "Online on the server right now",
        "Gerade nicht auf dem Server": "Not on the server right now",
        "📊 Haupt-Statistiken": "📊 Main stats",
        "Ranking auf dem Server": "Server ranking",
        "🔢 Noch mehr Zahlen": "🔢 Even more numbers",
        "⭐ Lieblinge": "⭐ Favourites",
        "Was dieser Spieler am meisten abbaut, nutzt und erlebt": "What this player mines, uses and experiences the most",
        "⚡ Zuletzt passiert": "⚡ Recent activity",
        "Die letzten Fortschritte und Tode dieses Spielers.": "This player's latest advancements and deaths.",
        "Für diesen Spieler liegen noch keine Detail-Daten vor.": "No detailed data for this player yet.",
        "Noch nichts": "Nothing yet",
        "⛏️ Meist abgebaut": "⛏️ Most mined",
        "🛠️ Meist genutzt": "🛠️ Most used",
        "⚔️ Meist erledigt": "⚔️ Most killed",
        "💀 Todesursachen": "💀 Causes of death",
        "Noch keine Daten": "No data yet",
        "💎 Diamantenbank": "💎 Diamond bank",
        "🪙 Großverdiener": "🪙 Big earner",
        "💀 Respawn-Profi": "💀 Respawn pro",
        "⛏️ Abrissbirne": "⛏️ Wrecking ball",
        "⏳ Spielzeit": "⏳ Playtime",
        "💀 Tode": "💀 Deaths",
        "⛏️ Blöcke abgebaut": "⛏️ Blocks mined",
        "⚔️ Monsterjäger": "⚔️ Monster hunter",
        "🥾 Strecke": "🥾 Distance",
        "🛡️ Unsterblich": "🛡️ Immortal",
        "❤️ Kampfmaschine": "❤️ Fighting machine",
        "🍖 Vielfraß": "🍖 Glutton",
        "Herzen": "hearts",
        "besitzt bereits": "already has",
        "im Tresor!": "in the vault!",
        "hat aktuell": "currently has",
        "auf dem Bankkonto!": "in the bank!",
        "ist bisher": "has died",
        "gestorben.": ".",
        "hat sich durch": "has dug through",
        "gegraben!": "!",
        "Klicke auf einen Spielernamen wie": "Click a player name like",
        ", um alle Detail-Statistiken und Top-10-Lieblinge zu öffnen!": " to open all detailed stats and top 10 favourites!",

        // ---------- 404 ----------
        "Uups! Da ist wohl etwas schiefgelaufen.": "Oops! Looks like something went wrong.",
        "Die Seite, die du suchst, existiert auf Ludari.at leider nicht oder wurde verschoben.": "The page you're looking for doesn't exist on Ludari.at or has been moved.",
        "Seite nicht gefunden": "Page not found",
        "Keine Sorge, du bist nicht allein! Vielleicht hilft dir dieser Link weiter:": "Don't worry, you're not alone! Maybe this link helps:",
        "Zur Startseite": "Back to the home page",

        // ---------- Wartung ----------
        "Wir bauen das Netzwerk gerade komplett für euch um! Die Website ist gleich wieder mit fetten neuen Features am Start. Schau in der Zwischenzeit auf unserem Discord vorbei!": "We're rebuilding the whole network for you right now! The website will be back soon with big new features. Swing by our Discord in the meantime!",
        "Zum Discord Server": "To the Discord server",
    };

    // Texte mit Zahlen oder Namen drin
    const PATTERNS = [
        [/^Server online · (\d+) Spieler gerade drauf$/, "Server online · $1 players on right now"],
        [/^([\d.,]+) Member$/, "$1 members"],
        [/^Seit: (.*)$/, "Since: $1"],
        [/^Platz (\d+) von (\d+)$/, "Rank $1 of $2"],
        [/^Verglichen mit (\d+) Spielern$/, "Compared to $1 players"],
        [/^Spielerprofil: (.+) 👤$/, "Player profile: $1 👤"],
        [/^💡 Wusstest du schon\? · (.*)$/, "💡 Did you know? · $1"],
        [/^Noch keine Events für (.+) aufgezeichnet\.$/, "No events recorded for $1 yet."],
        [/^Spieler "(.+)" wurde nicht gefunden!$/, "Player \"$1\" wasn't found!"],
        [/^(.+) Diamanten$/, "$1 diamonds"],
        [/^(.+)-mal$/, "$1 times"],
        [/^(.+) Blöcke$/, "$1 blocks"],
        [/^Verknüpft seit (.+)$/, "Linked since $1"],
        [/^Dabei seit (.+)$/, "Member since $1"],
        [/^Skin von (.+)$/, "$1's skin"],
        [/^Profilbild von (.+)$/, "$1's profile picture"],
        [/^Account-Menü von (.+)$/, "Account menu of $1"],
        [/^✅ Verknüpft! Willkommen, (.+) 🎉$/, "✅ Linked! Welcome, $1 🎉"],
        [/^📋 Befehl kopiert: (.+)$/, "📋 Command copied: $1"],
        [/^Für (.+) gibt's noch keine Stats\. Einfach mal auf dem Server spielen 😉$/, "No stats for $1 yet. Just go play on the server 😉"],
        [/^Fehler beim Kopieren: (.*)$/, "Copy failed: $1"],
    ];

    const has = Object.prototype.hasOwnProperty;
    const norm = (s) => String(s).replace(/\s+/g, " ").trim();

    function t(text) {
        if (lang !== "en" || text == null) return text;
        const key = norm(text);
        if (!key) return text;
        if (has.call(EN, key)) return EN[key];
        for (const [re, rep] of PATTERNS) {
            if (re.test(key)) return key.replace(re, rep);
        }
        return text;
    }

    const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "CODE"]);
    const ATTRS = ["placeholder", "title", "aria-label", "alt", "data-text"];

    function skipped(el) {
        return !el || SKIP_TAGS.has(el.tagName) || Boolean(el.closest("[data-i18n-skip]"));
    }

    function translateText(node) {
        if (skipped(node.parentElement)) return;
        const value = node.nodeValue;
        const key = norm(value);
        if (!key) return;
        const result = t(key);
        if (result === key) return;
        // Vor Satzzeichen kein Leerzeichen ("ab." -> ".")
        const lead = /^\s/.test(value) && !/^[.,!?:;]/.test(result) ? " " : "";
        const trail = /\s$/.test(value) ? " " : "";
        node.nodeValue = result ? lead + result + trail : (lead || trail);
    }

    function translateAttrs(el) {
        if (skipped(el)) return;
        ATTRS.forEach((name) => {
            const value = el.getAttribute(name);
            if (!value) return;
            const result = t(value);
            if (result !== value) el.setAttribute(name, result);
        });
    }

    function translateTree(root) {
        if (!root) return;
        if (root.nodeType === Node.TEXT_NODE) {
            translateText(root);
            return;
        }
        if (root.nodeType !== Node.ELEMENT_NODE) return;
        translateAttrs(root);
        root.querySelectorAll("[placeholder], [title], [aria-label], [alt], [data-text]").forEach(translateAttrs);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) translateText(node);
    }

    function addLegalNotice() {
        const target = document.querySelector("[data-i18n-de-only]");
        if (!target) return;
        const note = document.createElement("p");
        note.className = "lang-notice";
        note.setAttribute("role", "note");
        note.textContent = "🇩🇪 " + t("Diese Seite gibt's nur auf Deutsch, weil die deutsche Fassung rechtlich verbindlich ist.");
        target.prepend(note);
    }

    function run() {
        document.title = t(document.title);
        const desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute("content", t(desc.getAttribute("content")));
        addLegalNotice();
        translateTree(document.body);
        new MutationObserver((mutations) => {
            mutations.forEach((m) => {
                if (m.type === "characterData") translateText(m.target);
                else if (m.type === "attributes") translateAttrs(m.target);
                else m.addedNodes.forEach(translateTree);
            });
        }).observe(document.body, {
            childList: true,
            characterData: true,
            subtree: true,
            attributes: true,
            attributeFilter: ATTRS,
        });
        document.documentElement.classList.remove("i18n-pending");
    }

    function setLang(next) {
        if (!LANGS.includes(next)) return;
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch (e) {
            /* ignorieren */
        }
        const url = new URL(window.location.href);
        url.searchParams.delete("lang");
        if (next === lang && url.href === window.location.href) return;
        window.location.replace(url.href);
    }

    window.ludariI18n = { lang, t, setLang, languages: LANGS };

    if (lang === "en") {
        // Kurz verstecken, damit kein deutscher Text aufblitzt (max. 1,5 s)
        document.documentElement.classList.add("i18n-pending");
        setTimeout(() => document.documentElement.classList.remove("i18n-pending"), 1500);
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
        else run();
    }
})();
