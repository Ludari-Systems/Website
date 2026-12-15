// Profilseite: Account, Minecraft-Link per /link CODE, Server-Stats, eigene Downloads
(function () {
    "use strict";

    const API = "/api/profile.php";
    const ROLE_LABELS = { admin: "👑 Admin", team: "🛡️ Team", user: "🎮 Spieler" };
    const $ = (id) => document.getElementById(id);

    let csrf = "";
    let pollTimer = null;
    let countdownTimer = null;

    function formatDate(value, withTime) {
        if (!value) return "";
        const date = new Date(String(value).replace(" ", "T"));
        if (Number.isNaN(date.getTime())) return "";
        const opts = { day: "2-digit", month: "2-digit", year: "numeric" };
        if (withTime) Object.assign(opts, { hour: "2-digit", minute: "2-digit" });
        return date.toLocaleString("de-AT", opts);
    }

    function setMsg(text, isError) {
        const msg = $("mc-msg");
        msg.textContent = text || "";
        msg.classList.toggle("is-error", Boolean(isError));
    }

    async function api(method, body) {
        const res = await fetch(API, {
            method,
            credentials: "same-origin",
            cache: "no-store",
            headers: body ? { "Content-Type": "application/json", "X-CSRF-Token": csrf } : {},
            body: body ? JSON.stringify(body) : undefined,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) {
            const err = new Error(data.message || "Da ist was schiefgelaufen, probier es nochmal.");
            err.status = res.status;
            throw err;
        }
        return data;
    }

    function stopCodeTimers() {
        clearInterval(pollTimer);
        clearInterval(countdownTimer);
        pollTimer = null;
        countdownTimer = null;
    }

    function showCode(linkCode) {
        stopCodeTimers();
        const box = $("mc-code-box");
        if (!linkCode) {
            box.hidden = true;
            $("mc-get-code").textContent = "🔗 Code holen";
            return;
        }
        box.hidden = false;
        $("mc-code").textContent = "/link " + linkCode.code;
        $("mc-get-code").textContent = "🔄 Neuen Code holen";

        const endsAt = Date.now() + linkCode.expires_in * 1000;
        const tick = () => {
            const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
            $("mc-code-timer").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
            if (left === 0) {
                stopCodeTimers();
                box.hidden = true;
                $("mc-get-code").textContent = "🔗 Code holen";
                setMsg("Der Code ist abgelaufen. Hol dir einfach einen neuen.");
            }
        };
        tick();
        countdownTimer = setInterval(tick, 1000);

        // Schauen, ob der /link im Spiel schon durch ist
        pollTimer = setInterval(async () => {
            try {
                const data = await api("GET");
                if (data.minecraft) {
                    stopCodeTimers();
                    render(data);
                    setMsg("✅ Verknüpft! Willkommen, " + data.minecraft.name + " 🎉");
                }
            } catch (e) { /* nächster Versuch */ }
        }, 4000);
    }

    function renderMinecraft(data) {
        const mc = data.minecraft;
        $("profile-mc").hidden = false;
        $("mc-linked").hidden = !mc;
        $("mc-unlinked").hidden = Boolean(mc);
        if (mc) {
            $("mc-head").src = "/php/avatar.php?user=" + encodeURIComponent(mc.name);
            $("mc-head").alt = "Skin von " + mc.name;
            $("mc-name").textContent = mc.name;
            $("mc-since").textContent = mc.linked_at ? "Verknüpft seit " + formatDate(mc.linked_at) : "";
            $("mc-stats-link").href = "/stats/?player=" + encodeURIComponent(mc.name);
            showCode(null);
        } else {
            showCode(data.link_code);
        }
    }

    function renderDownloads(list) {
        const ul = $("downloads-list");
        ul.replaceChildren();
        if (!list.length) {
            const li = document.createElement("li");
            li.className = "profile-empty";
            li.append("Noch keine Maps geladen. ");
            const a = document.createElement("a");
            a.href = "/maps/";
            a.textContent = "Zu den Maps →";
            li.append(a);
            ul.append(li);
        }
        list.forEach((d) => {
            const li = document.createElement("li");
            const name = document.createElement("strong");
            name.textContent = d.map_name;
            const time = document.createElement("span");
            time.textContent = formatDate(d.download_time, true);
            li.append(name, time);
            ul.append(li);
        });
        $("profile-downloads").hidden = false;
    }

    async function renderStats(mc) {
        const section = $("profile-stats");
        const grid = $("stats-grid");
        section.hidden = false;
        grid.replaceChildren();
        const note = (text) => {
            const p = document.createElement("p");
            p.className = "profile-empty";
            p.textContent = text;
            grid.replaceChildren(p);
        };
        if (!mc) {
            note("Sobald dein Minecraft-Account verknüpft ist, siehst du hier deine Stats.");
            return;
        }
        try {
            const res = await fetch("/php/stats_cache.json", { cache: "no-store" });
            if (!res.ok) throw new Error("keine Stats");
            const players = (await res.json()).players || {};
            const key = Object.keys(players).find((k) => k.toLowerCase() === mc.name.toLowerCase());
            const stats = key && Array.isArray(players[key].mainStats) ? players[key].mainStats : [];
            if (!stats.length) {
                note("Für " + mc.name + " gibt's noch keine Stats. Einfach mal auf dem Server spielen 😉");
                return;
            }
            const tr = (text) => (window.ludariI18n ? window.ludariI18n.t(text) : text);
            stats.forEach((st, i) => {
                const box = document.createElement("div");
                box.className = "player-stat-box profile-stat" + (i % 2 === 1 ? " pink-top" : "");
                // "💎 Diamantenbank" -> Icon + Label getrennt, damit nichts komisch umbricht
                const fullTitle = String(tr(st.title) || "");
                const m = fullTitle.match(/^(\S+)\s+(.+)$/);
                const hasIcon = m && !/[A-Za-zÄÖÜäöüß0-9]/.test(m[1]);
                const icon = document.createElement("span");
                icon.className = "profile-stat-icon";
                icon.setAttribute("aria-hidden", "true");
                icon.textContent = hasIcon ? m[1] : "📊";
                const title = document.createElement("span");
                title.className = "player-stat-title";
                title.textContent = hasIcon ? m[2] : fullTitle;
                title.title = title.textContent;
                // "4.618 Herzen" -> Zahl groß, Einheit klein daneben
                const val = document.createElement("span");
                val.className = "player-stat-val";
                const raw = String(st.value == null ? "" : st.value).trim();
                const vm = raw.match(/^([\d.,]+)\s+(\S.*)$/);
                if (vm) {
                    const unit = document.createElement("small");
                    unit.className = "profile-stat-unit";
                    unit.textContent = vm[2];
                    val.append(vm[1] + " ", unit);
                } else {
                    val.textContent = raw;
                }
                box.append(icon, title, val);
                if (st.rankText) {
                    const rank = document.createElement("span");
                    rank.className = "player-stat-rank";
                    rank.textContent = st.rankText;
                    box.append(rank);
                }
                grid.append(box);
            });
        } catch (e) {
            note("Die Stats sind gerade nicht erreichbar. Probier es später nochmal.");
        }
    }

    function render(data) {
        csrf = data.csrf || csrf;
        const u = data.user;
        $("profile-hero").hidden = false;
        $("profile-name").textContent = u.name;
        $("profile-username").textContent = "@" + u.username;
        $("profile-role").textContent = ROLE_LABELS[u.role] || u.role;
        $("profile-since").textContent = u.created_at ? "Dabei seit " + formatDate(u.created_at) : "";
        const avatar = $("profile-avatar");
        if (u.avatar) {
            avatar.src = u.avatar;
            avatar.alt = "Profilbild von " + u.name;
        } else {
            avatar.hidden = true;
        }
        renderMinecraft(data);
        renderStats(data.minecraft);
        renderDownloads(data.downloads || []);
    }

    // Bild kaputt (z. B. Discord-CDN blockiert): lieber weglassen als ein Platzhalter-Icon
    ["profile-avatar", "mc-head"].forEach((id) => {
        $(id).addEventListener("error", () => { $(id).hidden = true; });
        $(id).addEventListener("load", () => { $(id).hidden = false; });
    });

    $("mc-get-code").addEventListener("click", async (event) => {
        const btn = event.currentTarget;
        btn.disabled = true;
        setMsg("");
        try {
            const data = await api("POST", { action: "link_code" });
            showCode(data.link_code);
        } catch (e) {
            setMsg(e.message, true);
        } finally {
            btn.disabled = false;
        }
    });

    $("mc-code").addEventListener("click", () => {
        const text = $("mc-code").textContent;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => setMsg("📋 Befehl kopiert: " + text), () => {});
        }
    });

    // Lösen braucht zwei Klicks, damit man's nicht aus Versehen macht
    $("mc-unlink").addEventListener("click", async (event) => {
        const btn = event.currentTarget;
        if (!btn.dataset.armed) {
            btn.dataset.armed = "1";
            btn.textContent = "Sicher? Nochmal klicken";
            setTimeout(() => {
                delete btn.dataset.armed;
                btn.textContent = "Verknüpfung lösen";
            }, 4000);
            return;
        }
        btn.disabled = true;
        try {
            await api("POST", { action: "unlink_mc" });
            render(await api("GET"));
            setMsg("Verknüpfung gelöst. Du kannst jederzeit einen neuen Code holen.");
        } catch (e) {
            setMsg(e.message, true);
        } finally {
            btn.disabled = false;
            delete btn.dataset.armed;
            btn.textContent = "Verknüpfung lösen";
        }
    });

    api("GET")
        .then(render)
        .catch((e) => {
            if (e.status === 401) {
                $("profile-guest").hidden = false;
                return;
            }
            const guest = $("profile-guest");
            guest.hidden = false;
            guest.querySelector("p").textContent = e.message;
            $("profile-login").hidden = true;
        });
})();
