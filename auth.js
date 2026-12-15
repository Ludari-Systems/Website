// Account-Menü oben rechts: Sprachwahl + Discord-Login. Wird auf allen Seiten geladen.
// Stellt window.ludariAuth bereit: Promise mit { logged_in, user?, csrf? }.
(function () {
    "use strict";

    const ME_URL = "/api/auth/me.php";

    window.ludariAuth = fetch(ME_URL, { credentials: "same-origin", cache: "no-store" })
        .then((res) => (res.ok ? res.json() : { logged_in: false }))
        .catch(() => ({ logged_in: false }));

    function loginUrl() {
        const back = window.location.pathname + window.location.search;
        return "/api/auth/login.php?return=" + encodeURIComponent(back);
    }
    window.ludariLoginUrl = loginUrl;

    function el(tag, attrs, text) {
        const node = document.createElement(tag);
        Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, value));
        if (text) node.textContent = text;
        return node;
    }

    // Sprachwahl im Dropdown (Deutsch / English), merkt sich die Wahl im Browser
    function langSection() {
        const i18n = window.ludariI18n;
        const current = i18n ? i18n.lang : "de";
        const section = el("div", { class: "nav-menu-lang", role: "group", "aria-label": "Sprache / Language" });
        section.append(el("span", { class: "nav-menu-label" }, "🌍 Sprache"));
        const row = el("div", { class: "nav-lang-switch" });
        [["de", "Deutsch"], ["en", "English"]].forEach(([code, label]) => {
            const btn = el("button", {
                type: "button",
                class: "nav-lang-option",
                lang: code,
                "aria-pressed": String(code === current),
            });
            btn.append(el("span", { class: "nav-lang-code", "aria-hidden": "true" }, code.toUpperCase()));
            btn.append(el("span", {}, label));
            btn.addEventListener("click", () => {
                if (i18n && code !== current) i18n.setLang(code);
            });
            row.append(btn);
        });
        section.append(row);
        return section;
    }

    // Button + Dropdown, auf/zu per Klick, Escape oder Klick daneben
    function dropdown(slot, button, menu) {
        const wrap = el("div", { class: "nav-user" });
        button.setAttribute("aria-haspopup", "true");
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-controls", "nav-user-menu");
        menu.id = "nav-user-menu";
        menu.hidden = true;

        const setOpen = (open) => {
            menu.hidden = !open;
            button.setAttribute("aria-expanded", String(open));
        };
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            setOpen(menu.hidden);
        });
        document.addEventListener("click", (event) => {
            if (!wrap.contains(event.target)) setOpen(false);
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !menu.hidden) {
                setOpen(false);
                button.focus();
            }
        });

        wrap.append(button, menu);
        slot.replaceChildren(wrap);
    }

    function langBadge() {
        const lang = window.ludariI18n ? window.ludariI18n.lang : "de";
        return el("span", { class: "nav-lang-badge", "aria-hidden": "true" }, lang.toUpperCase());
    }

    function renderLoggedOut(slot) {
        const button = el("button", { class: "nav-login", type: "button", "aria-label": "Account-Menü" });
        button.append(el("span", { class: "nav-login-icon", "aria-hidden": "true" }, "👤"));
        button.append(el("span", { class: "nav-login-text" }, "Login"));
        button.append(langBadge());
        button.append(el("span", { class: "nav-caret", "aria-hidden": "true" }, "▾"));

        const menu = el("div", { class: "nav-user-menu nav-guest-menu" });
        menu.append(langSection());
        const auth = el("div", { class: "nav-menu-auth" });
        auth.append(el("a", { class: "nav-menu-btn nav-menu-btn--primary", href: loginUrl() }, "🔑 Login"));
        auth.append(el("a", { class: "nav-menu-btn", href: loginUrl() }, "✨ Registrieren"));
        auth.append(el("small", { class: "nav-menu-hint" }, "Beides läuft über Discord, kein extra Passwort nötig."));
        menu.append(auth);

        dropdown(slot, button, menu);
    }

    function renderLoggedIn(slot, data) {
        const user = data.user;

        const button = el("button", { class: "nav-user-button", type: "button" });
        const initial = () => el("span", { class: "nav-user-initial", "aria-hidden": "true" }, (user.name || "?").charAt(0).toUpperCase());
        if (user.avatar) {
            const img = el("img", { src: user.avatar, alt: "", width: "28", height: "28", referrerpolicy: "no-referrer" });
            img.addEventListener("error", () => img.replaceWith(initial()));
            button.append(img);
        } else {
            button.append(initial());
        }
        button.append(el("span", { class: "nav-user-name" }, user.name));
        button.append(langBadge());
        button.append(el("span", { class: "nav-caret", "aria-hidden": "true" }, "▾"));
        button.setAttribute("aria-label", "Account-Menü von " + user.name);

        const menu = el("div", { class: "nav-user-menu" });
        const head = el("div", { class: "nav-user-head" });
        head.append(el("strong", {}, user.name));
        head.append(el("small", {}, "@" + user.username));
        menu.append(head);
        menu.append(el("a", { href: "/profil/" }, "👤 Mein Profil"));
        menu.append(el("a", { href: "/maps/" }, "🗺️ Maps herunterladen"));
        if (user.role === "admin" || user.role === "team") {
            menu.append(el("a", { href: "/admin/" }, "🛠️ Admin-Panel"));
        }
        menu.append(langSection());

        const logout = el("button", { type: "button", class: "nav-user-logout" }, "🚪 Logout");
        logout.addEventListener("click", async () => {
            logout.disabled = true;
            try {
                await fetch("/api/auth/logout.php", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "X-CSRF-Token": data.csrf || "" },
                });
            } finally {
                window.location.reload();
            }
        });
        menu.append(logout);

        dropdown(slot, button, menu);
    }

    function showLoginNotice() {
        const reason = new URLSearchParams(window.location.search).get("login");
        const texts = {
            abgebrochen: "Login abgebrochen.",
            ungueltig: "Login abgelaufen, bitte nochmal versuchen.",
            fehler: "Login hat gerade nicht geklappt, bitte später nochmal versuchen.",
            gesperrt: "Dieser Account ist gesperrt.",
        };
        if (!texts[reason]) return;
        const note = el("div", { class: "login-notice", role: "status" }, texts[reason]);
        document.body.append(note);
        setTimeout(() => note.remove(), 6000);
        const url = new URL(window.location.href);
        url.searchParams.delete("login");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }

    document.addEventListener("DOMContentLoaded", () => {
        showLoginNotice();
        const slot = document.getElementById("nav-auth");
        if (!slot) return;
        window.ludariAuth.then((data) => {
            if (data && data.logged_in && data.user) renderLoggedIn(slot, data);
            else renderLoggedOut(slot);
            slot.hidden = false;
        });
    });
})();
