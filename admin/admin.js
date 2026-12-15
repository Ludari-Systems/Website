// Admin-Panel: Countdown, News, Download-Statistik
(function () {
    "use strict";

    const $ = (sel) => document.querySelector(sel);
    let csrf = "";
    let newsCache = [];
    // Vorschau-Sprache im Admin-Panel (startet mit der Sprache der Website)
    let previewLang = window.ludariI18n && window.ludariI18n.lang === "en" ? "en" : "de";
    const newsLangOverride = new Map(); // News-ID -> "de"/"en", wenn einzeln umgeschaltet

    // Wie auf der Startseite: EN nur, wenn das Feld befüllt ist, sonst Deutsch
    function pick(obj, key, lang) {
        const en = lang === "en" ? obj[key + "_en"] : null;
        const useEn = Boolean(en && String(en).trim());
        return { text: useEn ? en : (obj[key] || ""), fallback: lang === "en" && !useEn };
    }

    // [Text](https://...) als Link anzeigen, alles andere als reiner Text
    function bodyNodes(text) {
        const frag = document.createDocumentFragment();
        const re = /\[([^\]]{1,200})\]\((https:\/\/[^\s)]{1,500})\)/g;
        let last = 0;
        let m;
        while ((m = re.exec(text)) !== null) {
            frag.append(document.createTextNode(text.slice(last, m.index)));
            frag.append(el("a", { href: m[2], target: "_blank", rel: "noopener" }, m[1]));
            last = re.lastIndex;
        }
        frag.append(document.createTextNode(text.slice(last)));
        return frag;
    }

    // Schalter 🇩🇪 / 🇬🇧
    function langSwitch(current, onChange, label) {
        const wrap = el("div", { class: "admin-lang-switch", role: "group", "aria-label": label || "Vorschau-Sprache" });
        [["de", "🇩🇪 DE"], ["en", "🇬🇧 EN"]].forEach(([code, text]) => {
            const b = el("button", { type: "button", class: "admin-lang-btn", "aria-pressed": String(code === current) }, text);
            b.addEventListener("click", () => { if (code !== current) onChange(code); });
            wrap.append(b);
        });
        return wrap;
    }

    function el(tag, attrs, text) {
        const node = document.createElement(tag);
        Object.entries(attrs || {}).forEach(([k, v]) => node.setAttribute(k, v));
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    }

    function toast(text, isError) {
        const t = $("#admin-toast");
        t.textContent = text;
        t.classList.toggle("is-error", Boolean(isError));
        t.hidden = false;
        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => { t.hidden = true; }, 3500);
    }

    async function api(url, body) {
        const opts = { credentials: "same-origin", cache: "no-store", headers: {} };
        if (body) {
            opts.method = "POST";
            opts.headers["Content-Type"] = "application/json";
            opts.headers["X-CSRF-Token"] = csrf;
            opts.body = JSON.stringify(body);
        }
        const res = await fetch(url, opts);
        let data = {};
        try { data = await res.json(); } catch { /* leer */ }
        if (!res.ok || !data.success) throw new Error(data.message || "Fehler (" + res.status + ")");
        return data;
    }

    function fmtDateTime(value) {
        if (!value) return "–";
        const d = new Date(value.replace(" ", "T"));
        return isNaN(d) ? value : d.toLocaleString("de-AT", { dateStyle: "short", timeStyle: "short" });
    }

    function fmtDate(value) {
        if (!value) return "–";
        const [y, m, d] = value.split("-");
        return `${d}.${m}.${y}`;
    }

    // ---------- Tabs ----------
    function setupTabs(role) {
        const tabs = [...document.querySelectorAll("#admin-tabs [data-tab]")];
        const allowed = tabs.filter((b) => b.dataset.roles.split(" ").includes(role));
        tabs.forEach((b) => { b.hidden = !allowed.includes(b); });
        const show = (name) => {
            tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
            document.querySelectorAll(".admin-tab").forEach((p) => { p.hidden = p.id !== "tab-" + name; });
            if (name === "downloads") loadStats();
            if (name === "news") loadNews();
            if (name === "countdown") loadSettings();
            if (name === "users") loadUsers();
            history.replaceState(null, "", "#" + name);
        };
        allowed.forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));
        $("#admin-tabs").hidden = false;
        const wanted = location.hash.slice(1);
        show(allowed.some((b) => b.dataset.tab === wanted) ? wanted : allowed[0].dataset.tab);
    }

    // ---------- Countdown ----------
    async function loadSettings() {
        try {
            const { settings } = await api("/api/admin/settings.php");
            const f = $("#form-countdown");
            f.countdown_target.value = settings.countdown_target || "";
            f.hype_title.value = settings.hype_title || "";
            f.hype_hint.value = settings.hype_hint || "";
            f.hype_done_text.value = settings.hype_done_text || "";
            f.hype_title_en.value = settings.hype_title_en || "";
            f.hype_hint_en.value = settings.hype_hint_en || "";
            f.hype_done_text_en.value = settings.hype_done_text_en || "";
            renderCountdownPreview();
        } catch (e) { toast(e.message, true); }
    }

    let countdownLang = previewLang;
    function renderCountdownPreview() {
        const box = $("#countdown-preview");
        if (!box) return;
        const f = $("#form-countdown");
        const values = {
            title: f.hype_title.value, title_en: f.hype_title_en.value,
            hint: f.hype_hint.value, hint_en: f.hype_hint_en.value,
            done: f.hype_done_text.value, done_en: f.hype_done_text_en.value,
        };
        const head = el("div", { class: "admin-preview-head" });
        head.append(el("strong", {}, "👀 Vorschau"), langSwitch(countdownLang, (code) => { countdownLang = code; renderCountdownPreview(); }, "Countdown-Vorschau Sprache"));
        const card = el("div", { class: "admin-preview-card" });
        let anyFallback = false;
        [["title", "Überschrift", "Something big is coming"], ["hint", "Hinweistext", ""], ["done", "Nach Ablauf", "ONLINE! Join NOW!"]].forEach(([key, label, placeholder]) => {
            const r = pick(values, key, countdownLang);
            anyFallback = anyFallback || (r.fallback && r.text.trim() !== "");
            const row = el("p", { class: "admin-preview-row" });
            row.append(el("small", {}, label + (r.fallback && r.text.trim() ? " · 🇩🇪 Fallback" : "")));
            row.append(el("span", {}, r.text.trim() || placeholder || "–"));
            card.append(row);
        });
        box.replaceChildren(head, card);
        if (anyFallback) box.append(el("p", { class: "admin-help" }, "⚠️ Ohne englischen Text sehen englische Besucher hier die deutsche Version."));
    }

    async function saveSettings(clearDate) {
        const f = $("#form-countdown");
        if (clearDate) f.countdown_target.value = "";
        try {
            await api("/api/admin/settings.php", {
                countdown_target: f.countdown_target.value,
                hype_title: f.hype_title.value,
                hype_hint: f.hype_hint.value,
                hype_done_text: f.hype_done_text.value,
                hype_title_en: f.hype_title_en.value,
                hype_hint_en: f.hype_hint_en.value,
                hype_done_text_en: f.hype_done_text_en.value,
            });
            toast(clearDate ? "Countdown entfernt, Startseite zeigt Standby ✅" : "Gespeichert ✅ (Startseite in ~1 Min aktuell)");
        } catch (e) { toast(e.message, true); }
    }

    // ---------- News ----------
    function resetNewsForm() {
        const f = $("#form-news");
        f.reset();
        f.id.value = "";
        f.published_at.value = new Date().toISOString().slice(0, 10);
        f.is_visible.checked = true;
        $("#news-form-title").textContent = "Neue News";
        $("#news-cancel").hidden = true;
        updateNewsEnHint();
    }

    // Nur Titel oder nur Text auf Englisch = gemischte News auf der Website
    function updateNewsEnHint() {
        const f = $("#form-news");
        const hint = $("#news-en-partial");
        if (!hint) return;
        const t = f.title_en.value.trim() !== "";
        const b = f.body_en.value.trim() !== "";
        hint.hidden = t === b;
    }

    function editNews(item) {
        const f = $("#form-news");
        f.id.value = item.id;
        f.title.value = item.title;
        f.body.value = item.body;
        f.title_en.value = item.title_en || "";
        f.body_en.value = item.body_en || "";
        f.published_at.value = item.published_at;
        f.is_visible.checked = item.is_visible === 1 || item.is_visible === "1";
        f.is_pinned.checked = item.is_pinned === 1 || item.is_pinned === "1";
        $("#news-form-title").textContent = "News bearbeiten";
        $("#news-cancel").hidden = false;
        updateNewsEnHint();
        f.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function renderNewsToolbar() {
        const bar = $("#news-preview-lang");
        if (!bar) return;
        bar.replaceChildren(
            el("span", { class: "admin-help" }, "Vorschau:"),
            langSwitch(previewLang, (code) => {
                previewLang = code;
                newsLangOverride.clear();
                renderNewsToolbar();
                renderNews(newsCache);
            }, "Sprache der News-Vorschau")
        );
    }

    function renderNews(list) {
        newsCache = list;
        const wrap = $("#news-list");
        wrap.replaceChildren();
        if (!list.length) {
            wrap.append(el("p", { class: "admin-help" }, "Noch keine News."));
            return;
        }
        list.forEach((item) => {
            const hasEn = Boolean((item.title_en && String(item.title_en).trim()) || (item.body_en && String(item.body_en).trim()));
            const lang = newsLangOverride.get(String(item.id)) || previewLang;
            const title = pick(item, "title", lang);
            const body = pick(item, "body", lang);
            const row = el("div", { class: "admin-item", lang });
            const main = el("div", { class: "admin-item-main" });
            const head = el("div", { class: "admin-item-head" });
            head.append(el("strong", {}, title.text));
            if (String(item.is_pinned) === "1") head.append(el("span", { class: "admin-badge" }, "📌 angepinnt"));
            if (String(item.is_visible) !== "1") head.append(el("span", { class: "admin-badge is-muted" }, "versteckt"));
            if (!hasEn) head.append(el("span", { class: "admin-badge is-muted" }, "nur 🇩🇪"));
            main.append(head);
            main.append(el("small", {}, fmtDate(item.published_at) + (item.author ? " · " + item.author : "")));
            const p = el("p");
            p.append(bodyNodes(body.text));
            main.append(p);
            if (lang === "en" && hasEn && (title.fallback || body.fallback)) {
                main.append(el("small", { class: "admin-warn" }, "⚠️ " + (title.fallback ? "Titel" : "Text") + " fehlt auf Englisch, da wird Deutsch gezeigt."));
            } else if (lang === "en" && !hasEn) {
                main.append(el("small", { class: "admin-warn" }, "Keine englische Version, englische Besucher sehen Deutsch."));
            }

            const actions = el("div", { class: "admin-item-actions" });
            const edit = el("button", { type: "button", class: "btn btn-ghost btn-small" }, "Bearbeiten");
            edit.addEventListener("click", () => editNews(item));
            const del = el("button", { type: "button", class: "btn btn-ghost btn-small is-danger" }, "Löschen");
            del.addEventListener("click", async () => {
                if (del.dataset.armed !== "1") {
                    del.dataset.armed = "1";
                    del.textContent = "Wirklich löschen?";
                    setTimeout(() => { del.dataset.armed = ""; del.textContent = "Löschen"; }, 4000);
                    return;
                }
                try {
                    const data = await api("/api/admin/news.php", { action: "delete", id: item.id });
                    renderNews(data.news);
                    resetNewsForm();
                    toast("News gelöscht 🗑️");
                } catch (e) { toast(e.message, true); }
            });
            if (hasEn) {
                const other = lang === "en" ? "de" : "en";
                const toggle = el("button", {
                    type: "button",
                    class: "btn btn-ghost btn-small admin-lang-toggle",
                    title: other === "en" ? "Englische Version ansehen" : "Deutsche Version ansehen",
                }, other === "en" ? "🇬🇧 EN" : "🇩🇪 DE");
                toggle.addEventListener("click", () => {
                    newsLangOverride.set(String(item.id), other);
                    renderNews(newsCache);
                });
                actions.append(toggle);
            }
            actions.append(edit, del);
            row.append(main, actions);
            wrap.append(row);
        });
    }

    async function loadNews() {
        try {
            const data = await api("/api/admin/news.php");
            const missing = $("#news-en-missing");
            if (missing) missing.hidden = data.en_ready !== false;
            renderNewsToolbar();
            renderNews(data.news);
        } catch (e) { toast(e.message, true); }
    }

    async function saveNews(event) {
        event.preventDefault();
        const f = $("#form-news");
        const isEdit = f.id.value !== "";
        try {
            const data = await api("/api/admin/news.php", {
                action: isEdit ? "update" : "create",
                id: isEdit ? Number(f.id.value) : undefined,
                title: f.title.value,
                body: f.body.value,
                title_en: f.title_en.value,
                body_en: f.body_en.value,
                published_at: f.published_at.value,
                is_visible: f.is_visible.checked,
                is_pinned: f.is_pinned.checked,
            });
            renderNews(data.news);
            resetNewsForm();
            toast(isEdit ? "News aktualisiert ✅" : "News veröffentlicht 🎉");
        } catch (e) { toast(e.message, true); }
    }

    // ---------- Downloads ----------
    function table(target, headers, rows) {
        const t = $(target);
        t.replaceChildren();
        const thead = el("thead");
        const tr = el("tr");
        headers.forEach((h) => tr.append(el("th", {}, h)));
        thead.append(tr);
        const tbody = el("tbody");
        if (!rows.length) {
            const r = el("tr");
            r.append(el("td", { colspan: String(headers.length) }, "Noch keine Downloads."));
            tbody.append(r);
        }
        rows.forEach((cells) => {
            const r = el("tr");
            cells.forEach((c) => r.append(el("td", {}, c)));
            tbody.append(r);
        });
        t.append(thead, tbody);
    }

    async function loadStats() {
        try {
            const data = await api("/api/admin/stats.php");
            const tiles = $("#dl-tiles");
            tiles.replaceChildren();
            [["Downloads gesamt", data.totals.downloads], ["Verschiedene Leute", data.totals.people], ["Accounts", data.totals.accounts]]
                .forEach(([label, value]) => {
                    const tile = el("div", { class: "admin-tile" });
                    tile.append(el("b", {}, value), el("small", {}, label));
                    tiles.append(tile);
                });

            table("#dl-per-map", ["Map", "Downloads", "Leute", "Letzte 30 Tage", "Zuletzt"],
                data.per_map.map((m) => [m.map_name, m.downloads, m.people, m.last30, fmtDateTime(m.last_download)]));

            const bars = $("#dl-weekly");
            bars.replaceChildren();
            const max = Math.max(1, ...data.weekly.map((w) => w.downloads));
            if (!data.weekly.length) bars.append(el("p", { class: "admin-help" }, "In den letzten 12 Wochen keine Downloads."));
            data.weekly.forEach((w) => {
                const row = el("div", { class: "admin-bar-row" });
                row.append(el("span", { class: "admin-bar-label" }, "KW ab " + fmtDate(w.week)));
                const track = el("span", { class: "admin-bar-track" });
                const fill = el("span", { class: "admin-bar-fill" });
                fill.style.width = (w.downloads / max * 100) + "%";
                track.append(fill);
                row.append(track, el("span", { class: "admin-bar-value" }, w.downloads));
                bars.append(row);
            });

            table("#dl-recent", ["Wann", "Map", "Wer", "Minecraft"],
                data.recent.map((r) => [fmtDateTime(r.download_time), r.map_name, r.name || (r.email ? r.email + " (alt, E-Mail)" : "gelöschter Account"), r.minecraft_name || "–"]));
        } catch (e) { toast(e.message, true); }
    }


    // ---------- User ----------
    const ROLE_LABELS = { user: "User", team: "Team", admin: "Admin" };
    let usersCache = [];
    let myId = 0;

    function confirmButton(label, armedLabel, onConfirm, extraClass) {
        const b = el("button", { type: "button", class: "btn btn-ghost btn-small" + (extraClass ? " " + extraClass : "") }, label);
        b.addEventListener("click", async () => {
            if (b.dataset.armed !== "1") {
                b.dataset.armed = "1";
                b.textContent = armedLabel;
                setTimeout(() => { b.dataset.armed = ""; b.textContent = label; }, 4000);
                return;
            }
            b.disabled = true;
            await onConfirm();
            b.disabled = false;
        });
        return b;
    }

    async function userAction(body, okText) {
        try {
            const data = await api("/api/admin/users.php", body);
            myId = data.me;
            renderUsers(data.users);
            toast(okText);
        } catch (e) { toast(e.message, true); }
    }

    function renderUsers(list) {
        usersCache = list;
        const q = ($("#user-search").value || "").trim().toLowerCase();
        const wrap = $("#user-list");
        wrap.replaceChildren();
        const shown = list.filter((u) => !q || [u.display_name, u.discord_name, u.minecraft_name, u.discord_id]
            .some((v) => v && String(v).toLowerCase().includes(q)));
        if (!shown.length) {
            wrap.append(el("p", { class: "admin-help" }, q ? "Niemand gefunden." : "Noch keine User."));
            return;
        }
        shown.forEach((u) => {
            const self = Number(u.id) === myId;
            const banned = String(u.is_banned) === "1";
            const row = el("div", { class: "admin-item admin-user" + (banned ? " is-banned" : "") });
            const main = el("div", { class: "admin-item-main" });
            const head = el("div", { class: "admin-item-head" });
            head.append(el("strong", {}, u.display_name || u.discord_name));
            head.append(el("small", {}, "@" + u.discord_name));
            if (self) head.append(el("span", { class: "admin-badge" }, "du"));
            if (banned) head.append(el("span", { class: "admin-badge is-danger" }, "gesperrt"));
            main.append(head);
            const meta = [
                "⛏️ " + (u.minecraft_name || "kein MC-Account"),
                "⬇️ " + u.downloads + " Downloads",
                "Dabei seit " + fmtDateTime(u.created_at),
                "Zuletzt da " + fmtDateTime(u.last_login_at),
            ];
            main.append(el("small", { class: "admin-user-meta" }, meta.join(" · ")));

            const dlBox = el("div", { class: "admin-user-downloads", hidden: "" });
            main.append(dlBox);

            const actions = el("div", { class: "admin-item-actions admin-user-actions" });
            const roleSel = el("select", { class: "admin-select", "aria-label": "Rolle von " + u.discord_name });
            Object.entries(ROLE_LABELS).forEach(([value, label]) => {
                const o = el("option", { value }, label);
                if (u.role === value) o.selected = true;
                roleSel.append(o);
            });
            if (self) roleSel.disabled = true;
            roleSel.addEventListener("change", () => userAction({ action: "set_role", id: Number(u.id), role: roleSel.value }, "Rolle geändert ✅"));
            actions.append(roleSel);

            const dlBtn = el("button", { type: "button", class: "btn btn-ghost btn-small" }, "Downloads");
            dlBtn.addEventListener("click", async () => {
                if (!dlBox.hidden) { dlBox.hidden = true; return; }
                try {
                    const data = await api("/api/admin/users.php?id=" + encodeURIComponent(u.id));
                    dlBox.replaceChildren();
                    if (!data.downloads.length) dlBox.append(el("p", {}, "Noch nichts geladen."));
                    data.downloads.forEach((d) => dlBox.append(el("p", {}, fmtDateTime(d.download_time) + " · " + d.map_name)));
                    dlBox.hidden = false;
                } catch (e) { toast(e.message, true); }
            });
            actions.append(dlBtn);

            if (!self) {
                actions.append(banned
                    ? confirmButton("Entsperren", "Wirklich entsperren?", () => userAction({ action: "unban", id: Number(u.id) }, "Entsperrt ✅"))
                    : confirmButton("Sperren", "Wirklich sperren?", () => userAction({ action: "ban", id: Number(u.id) }, "Gesperrt 🔒"), "is-danger"));
            }
            if (u.minecraft_name) {
                actions.append(confirmButton("MC lösen", "Wirklich lösen?", () => userAction({ action: "unlink_mc", id: Number(u.id) }, "Minecraft-Verknüpfung gelöst ✅")));
            }
            if (!self) {
                actions.append(confirmButton("Löschen", "Wirklich löschen?", () => userAction({ action: "delete", id: Number(u.id) }, "User gelöscht 🗑️"), "is-danger"));
            }
            row.append(main, actions);
            wrap.append(row);
        });
    }

    async function loadUsers() {
        try {
            const data = await api("/api/admin/users.php");
            myId = data.me;
            renderUsers(data.users);
        } catch (e) { toast(e.message, true); }
    }

    // ---------- Start ----------
    document.addEventListener("DOMContentLoaded", async () => {
        const status = $("#admin-status");
        const auth = await (window.ludariAuth || Promise.resolve({ logged_in: false }));
        if (!auth.logged_in) {
            status.replaceChildren("Bitte zuerst ", el("a", { href: window.ludariLoginUrl ? window.ludariLoginUrl() : "/api/auth/login.php?return=%2Fadmin%2F" }, "mit Discord einloggen"), ".");
            return;
        }
        const role = auth.user.role;
        if (role !== "admin" && role !== "team") {
            status.textContent = "Kein Zugriff. Das Admin-Panel ist nur fürs Ludari-Team.";
            return;
        }
        csrf = auth.csrf || "";
        status.textContent = `Hi ${auth.user.name} 👋 Du bist als ${role === "admin" ? "Admin" : "Team"} eingeloggt.`;

        $("#form-countdown").addEventListener("submit", (e) => { e.preventDefault(); saveSettings(false); });
        $("#countdown-clear").addEventListener("click", () => saveSettings(true));
        $("#form-news").addEventListener("submit", saveNews);
        $("#news-cancel").addEventListener("click", resetNewsForm);
        ["title_en", "body_en"].forEach((n) => $("#form-news")[n].addEventListener("input", updateNewsEnHint));
        $("#form-countdown").addEventListener("input", renderCountdownPreview);
        $("#user-search").addEventListener("input", () => renderUsers(usersCache));
        resetNewsForm();
        setupTabs(role);
    });
})();
