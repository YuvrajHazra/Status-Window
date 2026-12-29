(function () {
  "use strict";

  var COACHES = window.AppData.COACHES;
  var EXERCISES = window.AppData.EXERCISES;
  var EQUIPMENT_OPTIONS = window.AppData.EQUIPMENT_OPTIONS;
  var Engine = window.AppEngine;
  var Store = window.AppStore;

  var state = Store.get();
  var currentView = "chat";
  var planCache = { key: "", plan: null };
  var aiAbort = null;

  /* ---------------- Solo Leveling Multi-SFX & Particles ---------------- */
  var SFX_FILES = {
    notify: "assets/sfx/system-notification.mp3",
    click: "assets/sfx/ui-click.wav",
    equip: "assets/sfx/equip-toggle.wav",
    send: "assets/sfx/msg-send.wav",
    receive: "assets/sfx/msg-receive.wav",
    quest: "assets/sfx/quest-complete.wav",
    levelup: "assets/sfx/level-up.wav",
    warn: "assets/sfx/warning-error.wav"
  };
  var sfxCache = {};
  function soundEnabled() {
    return !(state.settings && state.settings.sound === false);
  }
  function updateSoundBtn() {
    var on = soundEnabled();
    var icoOn = $("#soundIconOn");
    var icoOff = $("#soundIconOff");
    if (icoOn) icoOn.style.display = on ? "" : "none";
    if (icoOff) icoOff.style.display = on ? "none" : "";
  }
  function playSfx(name, vol) {
    if (!soundEnabled()) return;
    var src = SFX_FILES[name] || SFX_FILES.notify;
    try {
      var a = sfxCache[src];
      if (!a) {
        a = new Audio(src);
        a.preload = "auto";
        sfxCache[src] = a;
      }
      a.volume = typeof vol === "number" ? vol : (name === "notify" ? 0.72 : 0.55);
      a.currentTime = 0;
      var p = a.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) {}
  }
  function playSysSfx() { playSfx("notify", 0.72); }
  function equipLogoHtml(e) {
    if (e && e.png) {
      return '<div class="equip-png-wrap"><img class="equip-png" src="' + esc(e.png) + '" alt="' + esc(e.label || "") + '" loading="lazy" /></div>';
    }
    return '<div class="equip-ico">' + (EQUIP_ICONS[(e && e.icon) || "body"] || EQUIP_ICONS.body) + "</div>";
  }
  function initParticles() {
    var host = $("#sysParticles");
    if (!host || host._init) return;
    host._init = true;
    var html = "";
    for (var i = 0; i < 18; i++) {
      var left = Math.round(Math.random() * 100);
      var size = (2 + Math.random() * 3.5).toFixed(1);
      var dur = (9 + Math.random() * 11).toFixed(1);
      var delay = (-Math.random() * 16).toFixed(1);
      html += '<span class="mana-dot" style="left:' + left + "%;width:" + size + "px;height:" + size + "px;animation-duration:" + dur + "s;animation-delay:" + delay + 's"></span>';
    }
    host.innerHTML = html;
  }
  function showSystemNotify(heading, lines, opts) {
    opts = opts || {};
    var overlay = $("#slNotifyOverlay");
    if (!overlay) return;
    playSfx(opts.sfx || "notify");
    var bodyHtml = (lines || []).map(function (ln) { return "<p>" + ln + "</p>"; }).join("");
    overlay.innerHTML =
      '<div class="sl-window">' +
        '<div class="sl-rail sl-rail-top"></div>' +
        '<div class="sl-inner-frame"><div class="sl-inner-frame-2">' +
          '<div class="sl-head"><div class="sl-alert-ico">!</div><div class="sl-head-box">' + esc(heading || "NOTIFICATION") + "</div></div>" +
          '<div class="sl-body">' + bodyHtml + "</div>" +
          '<div class="sl-actions"><button class="sl-btn sl-btn-yes" id="slNotifyOk">' + esc(opts.okLabel || "OK") + "</button></div>" +
        "</div></div>" +
        '<div class="sl-rail sl-rail-bottom"></div>' +
      "</div>";
    overlay.style.display = "grid";
    function close() { overlay.style.display = "none"; overlay.innerHTML = ""; }
    $("#slNotifyOk", overlay).addEventListener("click", close);
    overlay.onclick = function (e) { if (e.target === overlay) close(); };
  }

  var EQUIP_ICONS = {
    body: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><path d="M12 8v6M8 10l4 1 4-1M10 14l-2 7M14 14l2 7"/></svg>',
    chair: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12h12v4H6z"/><path d="M7 16v5M17 16v5M7 12V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v7"/></svg>',
    backpack: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9z"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M9 13h6"/></svg>',
    band: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12c2-6 14-6 16 0-2 6-14 6-16 0z"/><path d="M8 12h8"/></svg>',
    bar: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M5 6v14M19 6v14"/><path d="M9 10v3M15 10v3"/></svg>',
    dumbbells: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/></svg>'
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function coach() {
    return COACHES.find(function (c) { return c.id === state.activeCoachId; }) || COACHES[0];
  }
  function logToday(dateStr) {
    return state.logs.find(function (l) { return l.date === dateStr; });
  }
  function xp() { return state.logs.filter(function (l) { return l.source !== "skipped"; }).length * 25; }
  function levelInfo() { return Engine.xpToNext(xp()); }
  function rankInfo() { return Engine.rankForXp(xp()); }
  function today() { return Store.todayStr(); }

  function portraitHtml(c, cls) {
    var pos = c.portraitPos || "50% 25%";
    var scale = c.portraitScale || 1.05;
    if (c.portrait) {
      return '<div class="portrait-frame ' + cls + '" style="--c:' + c.color + ";--cglow:" + c.glow + ";--pscale:" + scale + '">' +
        '<img src="' + esc(c.portrait) + '" alt="' + esc(c.name) + '" style="object-position:' + pos + ";transform:scale(" + scale + ')" loading="lazy" />' +
        "</div>";
    }
    return '<div class="portrait-frame ' + cls + '" style="--c:' + c.color + ";--cglow:" + c.glow + ";color:" + c.color + '">' + c.avatar + "</div>";
  }

  function toast(message) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  function fmtDate(ds) {
    var d = new Date(ds + "T00:00:00");
    return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  }
  function sumReps(log) {
    return (log.entries || []).reduce(function (a, e) { return a + Number(e.value || 0); }, 0);
  }

  /* ---------------- SVG holographic graphs ---------------- */

  function radarChartSvg(stats, color) {
    var cx = 130, cy = 115, maxR = 78;
    var labels = [
      { key: "str", name: "STR" },
      { key: "agi", name: "AGI" },
      { key: "vit", name: "VIT" },
      { key: "end", name: "END" },
      { key: "tec", name: "TEC" }
    ];
    function pt(i, frac) {
      var ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [cx + Math.cos(ang) * maxR * frac, cy + Math.sin(ang) * maxR * frac];
    }
    var rings = [0.25, 0.5, 0.75, 1].map(function (f) {
      var pts = labels.map(function (_, i) { return pt(i, f).map(function (n) { return n.toFixed(1); }).join(","); }).join(" ");
      return '<polygon points="' + pts + '" fill="none" stroke="rgba(0,229,255,0.16)" stroke-width="1"/>';
    }).join("");
    var axes = labels.map(function (_, i) {
      var p = pt(i, 1);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="rgba(0,229,255,0.18)" stroke-width="1"/>';
    }).join("");
    var valPts = labels.map(function (lb, i) {
      var frac = Math.max(0.14, Math.min(1, (stats[lb.key] || 15) / 100));
      return pt(i, frac).map(function (n) { return n.toFixed(1); }).join(",");
    }).join(" ");
    var dots = labels.map(function (lb, i) {
      var frac = Math.max(0.14, Math.min(1, (stats[lb.key] || 15) / 100));
      var p = pt(i, frac);
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="' + (color || "#00e5ff") + '" />';
    }).join("");
    var texts = labels.map(function (lb, i) {
      var p = pt(i, 1.24);
      var val = stats[lb.key] || 0;
      return '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" fill="#cfeaff" font-size="11" font-family="ui-monospace,Consolas,monospace">' +
        lb.name + ' <tspan fill="#00e5ff" font-weight="700">' + val + "</tspan></text>";
    }).join("");

    return '<svg class="radar-svg" viewBox="0 0 260 230" role="img" aria-label="Player stats radar">' +
      rings + axes +
      '<polygon class="radar-poly" points="' + valPts + '" />' +
      dots + texts + "</svg>";
  }

  function weeklyBarSvg(logs) {
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      var ds = Store.todayStr(d);
      var log = logs.find(function (l) { return l.date === ds && l.source !== "skipped"; });
      var val = log ? Math.max(1, (log.entries ? log.entries.length : 0) + 1) : 0;
      days.push({ label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2), val: val, active: !!log });
    }
    var maxV = Math.max(4, Math.max.apply(null, days.map(function (x) { return x.val; })));
    var w = 320, h = 180, padB = 28, padT = 18, slot = w / days.length;
    var bars = days.map(function (d, idx) {
      var bh = d.val > 0 ? Math.max(12, ((d.val / maxV) * (h - padB - padT))) : 6;
      var x = idx * slot + slot * 0.22;
      var bw = slot * 0.56;
      var y = h - padB - bh;
      var delay = (idx * 0.06).toFixed(2) + "s";
      var fill = d.active ? "url(#barGrad)" : "rgba(255,255,255,0.08)";
      return '<rect class="bar-rect" style="animation-delay:' + delay + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="5" fill="' + fill + '" />' +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (h - 9) + '" text-anchor="middle" fill="#8aa4c9" font-size="10.5" font-family="ui-monospace,Consolas,monospace">' + d.label + "</text>" +
        (d.val > 0 ? '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" fill="#00e5ff" font-size="10" font-family="ui-monospace,Consolas,monospace">' + d.val + "</text>" : "");
    }).join("");

    return '<svg class="bar-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Last 7 days activity">' +
      '<defs><linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#00e5ff"/><stop offset="100%" stop-color="#3b82f6" stop-opacity="0.7"/>' +
      "</linearGradient></defs>" +
      '<line x1="8" y1="' + (h - padB) + '" x2="' + (w - 8) + '" y2="' + (h - padB) + '" stroke="rgba(0,229,255,0.22)" stroke-width="1"/>' +
      bars + "</svg>";
  }

  function xpCurveSvg(logs) {
    var activeLogs = logs.filter(function (l) { return l.source !== "skipped"; });
    var points = [0];
    var total = 0;
    if (activeLogs.length) {
      activeLogs.slice(-10).forEach(function () {
        total += 25;
        points.push(total);
      });
    } else {
      points = [0, 0];
    }
    var w = 320, h = 150, pad = 20;
    var maxY = Math.max(50, points[points.length - 1]);
    var stepX = (w - pad * 2) / Math.max(1, points.length - 1);
    var coords = points.map(function (v, i) {
      return [pad + i * stepX, h - pad - (v / maxY) * (h - pad * 2)];
    });
    var d = coords.map(function (p, i) { return (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    var area = d + " L" + coords[coords.length - 1][0].toFixed(1) + "," + (h - pad) + " L" + pad + "," + (h - pad) + " Z";
    var dots = coords.map(function (p) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="#00e5ff" />';
    }).join("");

    return '<svg class="bar-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="XP growth curve">' +
      '<defs><linearGradient id="xpArea" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#00e5ff" stop-opacity="0.32"/><stop offset="100%" stop-color="#00e5ff" stop-opacity="0"/>' +
      "</linearGradient></defs>" +
      '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) + '" stroke="rgba(0,229,255,0.22)" stroke-width="1"/>' +
      '<path d="' + area + '" fill="url(#xpArea)"/>' +
      '<path class="xp-line-path" d="' + d + '"/>' +
      dots +
      '<text x="' + (w - pad) + '" y="14" text-anchor="end" fill="#00e5ff" font-size="11" font-family="ui-monospace,Consolas,monospace">' + xp() + " XP</text>" +
      "</svg>";
  }

  /* ---------------- onboarding ---------------- */

  var onboardStep = 0;
  var onboardSelectedEquipment = ["none"];

  function renderOnboardCoaches() {
    var host = $("#onboardCoaches");
    if (!host) return;
    host.innerHTML = COACHES.map(function (c, i) {
      var active = c.id === state.activeCoachId;
      return '<div class="coach-card ' + (active ? "active" : "") + '" data-coach="' + c.id + '" style="--c:' + c.color + ";--cglow:" + c.glow + ";animation:slideUpFade 0.35s ease " + (i * 0.04).toFixed(2) + 's both">' +
        '<div class="top">' + portraitHtml(c, "avatar") +
        '<div><h4>' + esc(c.name) + (active ? " &#10003;" : "") + '</h4><div class="ep">' + esc(c.epithet) + " &middot; " + esc(c.series) + "</div>" +
        (c.martialArt ? '<div class="ma-badge">' + esc(c.martialArt) + "</div>" : "") +
        "</div></div>" +
        '<div class="tag">' + esc(c.tagline) + "</div>" +
        '<div class="sig">' + esc(c.signature) + "</div></div>";
    }).join("");
    $$("[data-coach]", host).forEach(function (el) {
      el.addEventListener("click", function () {
        state.activeCoachId = el.dataset.coach;
        Store.set({ activeCoachId: el.dataset.coach });
        renderOnboardCoaches();
        renderTopbar();
        toast("Mentor selected: " + coach().name);
      });
    });
  }

  function renderDots() {
    var dots = $("#dots");
    if (dots) {
      dots.innerHTML = Array.from({ length: 4 }, function (_, i) {
        return '<i class="' + (i === onboardStep ? "on" : "") + '"></i>';
      }).join("");
    }
    var fill = $("#obProgressFill");
    if (fill) fill.style.width = ((onboardStep + 1) * 25) + "%";
  }

  function renderEquipmentChips() {
    var host = $("#obEquipment");
    if (!host) return;
    host.innerHTML = EQUIPMENT_OPTIONS.map(function (e, i) {
      var on = onboardSelectedEquipment.indexOf(e.id) !== -1;
      var bwCls = e.id === "none" ? " bw-card" : "";
      return '<div class="equip-card' + bwCls + (on ? " on" : "") + '" data-equip="' + e.id + '" style="animation-delay:' + (i * 0.035).toFixed(2) + 's">' +
        '<div class="eq-ripple"></div>' +
        equipLogoHtml(e) +
        '<div class="equip-text"><strong>' + esc(e.label) + "</strong><span>" + esc(e.desc || "") + "</span></div>" +
        '<div class="equip-check">&#10003;</div></div>';
    }).join("");
    $$("[data-equip]", host).forEach(function (el) {
      el.addEventListener("click", function () {
        var id = el.dataset.equip;
        playSfx("equip", 0.55);
        // Bodyweight ("none") can now be freely combined with ANY other equipment!
        if (onboardSelectedEquipment.indexOf(id) === -1) {
          onboardSelectedEquipment.push(id);
        } else {
          onboardSelectedEquipment = onboardSelectedEquipment.filter(function (x) { return x !== id; });
        }
        if (onboardSelectedEquipment.length === 0) onboardSelectedEquipment = ["none"];
        renderEquipmentChips();
      });
    });
  }

  function showOnboardStep(i) {
    onboardStep = i;
    $$(".onboard-step").forEach(function (el) { el.classList.toggle("active", Number(el.dataset.step) === i); });
    renderDots();
    var btn = $("#btnNext");
    var prev = $("#btnPrev");
    if (prev) prev.style.display = i === 0 ? "none" : "inline-flex";
    if (i === 0 && btn) btn.style.display = "none";
    else if (btn) btn.style.display = "inline-flex";
    if (btn) btn.textContent = i === 3 ? "Awaken & Start" : "Next Step →";
    if (i === 1) renderOnboardCoaches();
    if (i === 2) renderEquipmentChips();
  }

  function initOnboarding() {
    showOnboardStep(0);
    var yesBtn = $("#btnAcceptYes");
    var noBtn = $("#btnAcceptNo");
    if (yesBtn) {
      yesBtn.addEventListener("click", function () {
        playSysSfx();
        showOnboardStep(1);
      });
    }
    if (noBtn) {
      noBtn.addEventListener("click", function () {
        playSfx("warn", 0.65);
        var win = $("#slWelcomeWindow");
        var warn = $("#slRefuseMsg");
        if (warn) warn.style.display = "block";
        if (win) {
          win.classList.remove("shake");
          void win.offsetWidth;
          win.classList.add("shake");
        }
      });
    }
    var btn = $("#btnNext");
    var prev = $("#btnPrev");
    if (prev) {
      prev.addEventListener("click", function () {
        if (onboardStep > 0) showOnboardStep(onboardStep - 1);
      });
    }
    if (!btn) return;
    btn.addEventListener("click", function () {
      playSysSfx();
      if (onboardStep < 3) { showOnboardStep(onboardStep + 1); return; }
      finishOnboarding();
    });
    var saveBtn = $("#btnSaveKey");
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        var key = $("#aiKey").value.trim();
        var ai = Object.assign({}, state.ai, {
          provider: $("#aiProvider").value,
          apiKey: key,
          model: $("#aiModel").value.trim() || state.ai.model,
          endpoint: $("#aiEndpoint").value.trim() || state.ai.endpoint || ""
        });
        Store.set({ ai: ai });
        state = Store.get();
        toast(key ? "AI link key saved locally." : "No key entered. Built-in coach stays active.");
      });
    }
    var prov = $("#aiProvider");
    if (prov) {
      prov.addEventListener("change", function () {
        var f = $("#aiEndpointField");
        if (f) f.style.display = (prov.value === "custom" || prov.value === "gemini") ? "flex" : "none";
      });
    }
  }

  function finishOnboarding() {
    var profile = {
      age: Number($("#obAge").value) || null,
      sex: $("#obSex").value || null,
      height: Number($("#obHeight").value) || null,
      weight: Number($("#obWeight").value) || null,
      goal: $("#obGoal").value,
      daysPerWeek: Number($("#obDays").value) || 4,
      sessionMinutes: Number($("#obMinutes").value) || 30,
      equipment: onboardSelectedEquipment.slice(),
      createdAt: new Date().toISOString()
    };
    Store.set({ profile: profile });
    state = Store.get();

    var provider = $("#aiProvider").value;
    var key = $("#aiKey").value.trim();
    if (key) {
      var ai = Object.assign({}, state.ai, {
        provider: provider,
        apiKey: key,
        model: $("#aiModel").value.trim() || state.ai.model,
        endpoint: $("#aiEndpoint").value.trim() || state.ai.endpoint || ""
      });
      Store.set({ ai: ai });
      state = Store.get();
    }

    planCache = { key: "", plan: null };
    $("#onboarding").style.display = "none";
    initChat();
    renderAll();
    pushSystem("[SYSTEM] Player Awakened! Mentor assigned: " + coach().name + " (" + coach().series + "). Type /help to view commands.");
    showSystemNotify("NOTIFICATION", [
      "You have awakened as a <strong>Player</strong>.",
      "Mentor assigned: <strong class=\"cyan\">" + esc(coach().name) + "</strong>",
      "Your Daily Quest awaits."
    ], { okLabel: "Begin" });
  }

  /* ---------------- rendering ---------------- */

  function coachChatBubble(msg) {
    if (msg.system) return '<div class="bubble system">' + esc(msg.text) + "</div>";
    var c = coach();
    if (msg.typing) {
      return '<div class="msg-row coach">' + portraitHtml(c, "msg-avatar") +
        '<div class="bubble coach typing"><span class="typing-bars"><i></i><i></i><i></i><i></i></span></div></div>';
    }
    var isUser = msg.from === "user";
    var inner = '<div class="bubble ' + (isUser ? "user" : "coach") + '">' +
      (msg.text ? "<p>" + formatInline(msg.text) + "</p>" : "") +
      '<div class="meta">' + (isUser ? "PLAYER" : esc(c.name.toUpperCase()) + " &middot; " + new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })) + "</div>" +
      "</div>";
    if (isUser) return '<div class="msg-row user">' + inner + "</div>";
    return '<div class="msg-row coach">' + portraitHtml(c, "msg-avatar") + inner + "</div>";
  }

  function formatInline(text) {
    var escaped = esc(text);
    escaped = escaped.replace(/\n/g, "<br>");
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    escaped = escaped.replace(/`([^`\n]+)`/g, "<span class='mono'>$1</span>");
    return escaped;
  }

  function renderMessages() {
    var host = $("#messages");
    if (!host) return;
    host.innerHTML = state.chat.map(coachChatBubble).join("");
    host.scrollTop = host.scrollHeight;
  }

  function renderChatHeader() {
    var c = coach();
    $("#chatHeader").innerHTML =
      portraitHtml(c, "avatar-lg") +
      '<div class="who"><h2>' + esc(c.name) + ' <span class="muted small">&middot; ' + esc(c.epithet) + "</span></h2>" +
      '<p><span class="online-dot">&#9679;</span> ' + esc(c.series) + (c.martialArt ? " &middot; " + esc(c.martialArt) : "") + "</p></div>" +
      '<button class="btn ghost small" id="btnSwitchCoach">Switch</button>';
    $("#btnSwitchCoach").addEventListener("click", switchCoachPrompt);
  }

  function renderQuickRow() {
    var quicks = ["/plan", "/log done", "/stats", "/coach", "/help"];
    $("#quickRow").innerHTML = quicks.map(function (q) {
      return '<button class="quick-btn" data-q="' + q + '">' + esc(q) + "</button>";
    }).join("");
    $$("[data-q]", $("#quickRow")).forEach(function (b) {
      b.addEventListener("click", function () {
        $("#chatInput").value = b.dataset.q;
        $("#chatInput").focus();
      });
    });
  }

  function renderTopbar() {
    var li = levelInfo();
    var ri = rankInfo();
    var streak = Engine.calcStreaks(state.logs);
    var host = $("#topbarStats");
    if (host) {
      host.innerHTML =
        '<div class="chip streak-chip">&#128293; <strong>' + streak.current + "</strong>d</div>" +
        '<div class="chip">LV <strong>' + li.level + "</strong></div>" +
        '<div class="chip">' + esc(ri.rank.short) + "-RANK <strong>" + esc(ri.rank.name.split(" ")[0]) + "</strong></div>";
    }
    var sb = $("#sidebarStreak");
    if (sb) {
      sb.innerHTML =
        '<div class="row between"><span class="tiny muted">Streak</span><span class="tiny"><strong class="cyan">' + streak.current + "</strong> days</span></div>" +
        '<div class="tiny muted" style="margin-top:4px">Best: <strong>' + streak.best + "</strong> &middot; Cleared: <strong>" + state.logs.filter(function (l) { return l.source !== "skipped"; }).length + "</strong></div>";
    }
  }

  /* ---------------- navigation ---------------- */

  function switchView(name) {
    currentView = name;
    ["plan", "log", "stats", "coaches"].forEach(function (n) {
      var pane = $("#" + n + "Pane");
      if (pane) pane.style.display = n === name ? "flex" : "none";
    });
    $("#chatPane").style.display = name === "chat" ? "flex" : "none";
    $$(".nav-item, .bnav-item").forEach(function (el) { el.classList.toggle("active", el.dataset.nav === name); });
    if (name === "plan") renderPlan();
    if (name === "log") renderLog();
    if (name === "stats") renderStats();
    if (name === "coaches") renderCoaches();
  }

  function initNav() {
    $$(".nav-item, .bnav-item").forEach(function (el) {
      el.addEventListener("click", function () { playSfx("click", 0.45); switchView(el.dataset.nav); });
    });
  }

  /* ---------------- chat plumbing ---------------- */

  function saveChat() {
    if (state.chat.length > 400) state.chat = state.chat.slice(-400);
    Store.set({ chat: state.chat });
  }

  function pushSystem(text) {
    state.chat.push({ id: "sys" + Date.now() + Math.random().toString(36).slice(2, 6), from: "system", system: true, text: text, createdAt: new Date().toISOString() });
    saveChat();
    renderMessages();
  }

  function coachReply(text) {
    state.chat.push({ id: "msg" + Date.now() + Math.random().toString(36).slice(2, 6), from: "coach", text: text, createdAt: new Date().toISOString() });
    saveChat();
    renderMessages();
    playSfx("receive", 0.5);
  }

  function coachPick() {
    var c = coach();
    var pool = c.catchphrases.slice();
    var last = state.chat.filter(function (m) { return m.from === "coach" && !m.system && m.text; }).slice(-1)[0];
    if (last && last.text === pool[0]) pool = pool.slice(1).concat(pool.slice(0, 1));
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function todayPlan() {
    if (!state.profile) return null;
    try {
      var key = state.activeCoachId + "|" + state.profile.goal + "|" + state.profile.daysPerWeek + "|" + state.profile.sessionMinutes + "|" + (state.profile.equipment || []).join(",") + "|" + levelInfo().level + "|" + today();
      if (planCache.key !== key) {
        planCache = { key: key, plan: Engine.planForProfile(state.profile, { level: levelInfo().level, coachId: state.activeCoachId }) };
      }
      return planCache.plan;
    } catch (e) {
      console.error("plan error:", e);
      return null;
    }
  }

  function planText(plan) {
    if (!plan) return "You need a profile first. Complete onboarding to get a plan.";
    var lines = ["[DAILY QUEST] " + coach().name + " — " + (coach().martialArt || plan.goal) + " (Lv " + plan.level + "):", ""];
    plan.sessions.forEach(function (s, i) {
      lines.push("**" + (i + 1) + ". " + s.day + " — " + s.title + "**");
      s.blocks.forEach(function (b) {
        var ex = EXERCISES.find(function (e) { return e.id === b.exercise.id; }) || b.exercise;
        var unit = ex.unit === "seconds" ? "sec" : ex.unit === "minutes" ? "min" : "reps";
        lines.push("- " + b.label + ": " + ex.name + " — " + b.reps + " " + unit + " x " + b.sets + " sets");
      });
      lines.push("");
    });
    lines.push("Log a session with /log done.");
    return lines.join("\n");
  }

  function switchCoachPrompt() {
    var names = COACHES.map(function (c, i) { return (i + 1) + ". " + c.name + " (" + c.series + ")"; }).join("\n");
    coachReply("Switch with /switch <name>. Mentors:\n" + names);
    switchView("coaches");
  }

  function handleCommand(text) {
    var t = text.trim();
    var cmd = t.split(/\s+/)[0].toLowerCase();

    if (cmd === "/help") {
      coachReply(
        "Commands:\n" +
        "/plan - show your current martial arts & training plan\n" +
        "/log done - complete today's Daily Quest (+25 XP)\n" +
        "/log skipped - mark today skipped\n" +
        "/stats - Status Window, radar & activity graphs\n" +
        "/coach - current mentor profile & martial art\n" +
        "/switch <name> - change mentor (e.g. /switch Gun Park)\n" +
        "/api - set your AI API key\n" +
        "/reset - clear all data\n\n" +
        "Or talk naturally: \"I finished my workout\" or \"make me a plan for fat loss\"."
      );
      return;
    }

    if (cmd === "/plan") {
      var p = todayPlan();
      if (!p) { coachReply("No plan yet - add a profile in onboarding first."); return; }
      coachReply(planText(p));
      return;
    }

    if (cmd === "/log") {
      var arg = t.slice(4).trim().toLowerCase();
      if (arg.indexOf("skip") !== -1) {
        if (logToday(today())) {
          coachReply("You already logged today. To change it, delete it in Today's Log.");
          return;
        }
        Store.addLog({ date: today(), source: "skipped", entries: [], xp: 0 });
        state = Store.get();
        coachReply("Logged today as skipped. Recover and return tomorrow.");
        renderTopbar();
        return;
      }
      if (logToday(today())) {
        coachReply("Daily Quest already cleared today. Edit entries in Today's Log.");
        return;
      }
      Store.addLog({ date: today(), source: "manual", entries: [], xp: 25, note: "Daily Quest cleared" });
      state = Store.get();
      coachReply("[QUEST CLEARED +25 XP] " + coachPick());
      checkLevelUp();
      streakChanged();
      renderTopbar();
      return;
    }

    if (cmd === "/stats") { switchView("stats"); coachReply("Opening Status Window with radar & progress graphs."); return; }

    if (cmd === "/coach") {
      var c = coach();
      coachReply(
        c.name + " - " + c.epithet + " (" + c.series + ")\n" +
        (c.martialArt ? "Martial Art: " + c.martialArt + "\n" : "") +
        c.tagline + "\n\n" + c.bio + "\n\nSignature: " + c.signature + "\n\nNutrition: " + c.nutrition
      );
      return;
    }

    if (cmd === "/switch") {
      var name = t.slice(7).trim().toLowerCase();
      var found = COACHES.find(function (x) { return x.name.toLowerCase() === name || x.id === name || x.name.toLowerCase().indexOf(name) !== -1; });
      if (!found) {
        coachReply("I don't see that mentor. Available: " + COACHES.map(function (x) { return x.name; }).join(", "));
        return;
      }
      Store.set({ activeCoachId: found.id });
      state = Store.get();
      planCache = { key: "", plan: null };
      renderChatHeader();
      renderTopbar();
      coachReply("Switched to " + found.name + " (" + found.series + "). " + found.tagline);
      if (currentView === "coaches") renderCoaches();
      return;
    }

    if (cmd === "/api") { openSettings(); coachReply("Opening AI System Link settings. Your key stays on this device."); return; }

    if (cmd === "/reset") {
      Store.resetAll();
      state = Store.get();
      planCache = { key: "", plan: null };
      $("#onboarding").style.display = "block";
      showOnboardStep(0);
      renderTopbar();
      return;
    }

    if (cmd === "/start") { coachReply("Ready. " + coachPick()); return; }

    var lower = t.toLowerCase();
    if (/(did|done|completed|finished)\s+(my\s+)?(workout|session|training|today)|^(done|completed)\b/.test(lower)) {
      if (!logToday(today())) {
        Store.addLog({ date: today(), source: "natural", entries: [], xp: 25, note: "Natural language check-in" });
        state = Store.get();
        checkLevelUp();
        streakChanged();
        renderTopbar();
      }
      coachReply("[QUEST CLEARED +25 XP] " + coachPick());
      return;
    }

    if (/plan|program|workout routine|training schedule/.test(lower)) {
      var goal = null;
      if (/fat\s?loss|weight loss|cut\b/.test(lower)) goal = "fatloss";
      else if (/recover|mobility|stretch/.test(lower)) goal = "recovery";
      else if (/strength|muscle|build/.test(lower)) goal = "strength";
      if (goal) {
        Store.set({ profile: Object.assign({}, state.profile, { goal: goal }) });
        state = Store.get();
        planCache = { key: "", plan: null };
      }
      var pl = todayPlan();
      coachReply(pl ? planText(pl) : "Add a profile first, then I'll build your plan.");
      return;
    }

    if (/hello|hi|hey|yo|good (morning|evening|afternoon)/.test(lower)) { coachReply("Hey! " + coachPick() + " What's today's quest?"); return; }
    if (/thanks|thank you|ty\b/.test(lower)) { coachReply("Anytime. Keep the streak alive."); return; }
    if (/bye|goodbye|see you/.test(lower)) { coachReply("See you soon. Stay sharp."); return; }
    if (/api|api key|openai|groq|gemini|openrouter|connection|not connected/.test(lower)) { openSettings(); coachReply("Opening AI settings. Add your provider and key there."); return; }
    if (/reset|clear everything|delete my data/.test(lower)) { coachReply("Type /reset to erase all data. This cannot be undone."); return; }

    coachReply(generateCoachReply(t));
  }

  function checkLevelUp() {
    var li = levelInfo();
    if (li.level !== checkLevelUp.last) {
      if (checkLevelUp.last != null && li.level > checkLevelUp.last) {
        showSystemNotify("LEVEL UP", [
          "Congratulations, <strong>Player</strong>!",
          "You have reached <strong class=\"cyan\">Level " + li.level + "</strong>.",
          "Your stats have increased."
        ], { okLabel: "Accept", sfx: "levelup" });
      }
      checkLevelUp.last = li.level;
    }
  }
  checkLevelUp.last = null;

  function streakChanged() {
    var s = Engine.calcStreaks(state.logs);
    if (s.current > 0) toast("[STREAK] " + s.current + " day" + (s.current === 1 ? "" : "s") + " unbroken!");
  }

  function generateCoachReply(text) {
    var c = coach();
    var lower = text.toLowerCase();
    var tokens = text.split(/\s+/).filter(Boolean).length;
    if (/weak|no energy|tired|sore|pain|injur/.test(lower)) {
      return c.style.split(".")[0] + ". " + c.catchphrases[2] + " If there's sharp pain, stop and get it checked.";
    }
    if (/more|harder|increase|progress|level up/.test(lower)) {
      return "Your level is " + levelInfo().level + ". " + c.catchphrases[1] + " Add one rep or one set next session.";
    }
    if (/eat|nutrition|diet|protein|food|meal/.test(lower)) {
      return "Nutrition: " + c.nutrition;
    }
    if (/sleep|rest|recover|fatigue/.test(lower)) {
      return "Recovery is training. Keep sessions around " + (state.profile ? state.profile.sessionMinutes : 30) + " min and respect rest days.";
    }
    if (tokens <= 4) {
      return c.catchphrases[Math.floor(Math.random() * c.catchphrases.length)] + " Tell me what you trained and how it felt.";
    }
    return c.catchphrases[Math.floor(Math.random() * c.catchphrases.length)] + " Use /plan for your custom martial arts quest.";
  }

  /* ---------------- logging ---------------- */

  function renderLog() {
    var host = $("#logView");
    if (!host) return;
    if (!state.profile) {
      host.innerHTML = '<div class="view-head"><h1>Today\'s Log</h1><p>Complete onboarding to start logging.</p></div>';
      return;
    }
    var todayLog = logToday(today());
    var plan = todayPlan();
    var exerciseById = {};
    EXERCISES.forEach(function (e) { exerciseById[e.id] = e; });

    var blocks = "";
    if (plan) {
      plan.sessions.forEach(function (s, i) {
        blocks += '<details class="plan-day" ' + (i === 0 ? "open" : "") + ">" +
          "<summary><span class='daytag'>" + esc(s.day) + "</span> " + esc(s.title) + "</summary><div class='body'>";
        s.blocks.forEach(function (b, j) {
          var ex = exerciseById[b.exercise.id];
          if (!ex) return;
          var unitLabel = ex.unit === "seconds" ? "sec" : ex.unit === "minutes" ? "min" : "reps";
          var key = s.day + ":" + i + ":" + j;
          var doneEntry = todayLog && todayLog.entries ? todayLog.entries.find(function (e) { return e.key === key; }) : null;
          blocks += '<div class="ex-row">' +
            "<div><div class='nm'>" + esc(ex.name) + (ex.style ? '<span class="ex-style-pill">' + esc(ex.style) + "</span>" : "") + "</div>" +
            "<div class='meta'>" + esc(ex.muscle) + (ex.note ? " &middot; " + esc(ex.note) : "") + "</div></div>" +
            "<div class='sets'>" + b.reps + " " + unitLabel + " &times; " + b.sets + "</div>" +
            "<div class='log'><input class='log-input' type='checkbox' " + (doneEntry ? "checked" : "") + " data-logkey='" + esc(key) + "' />" +
            "<span class='log-unit'>" + (doneEntry ? "Completed" : "Mark complete") + "</span></div></div>";
        });
        blocks += "</div></details>";
      });
    }

    var history = state.logs.slice(-14).reverse().map(function (l) {
      return "<tr><td>" + esc(fmtDate(l.date)) + "</td><td>" + esc(l.source || "manual") + "</td><td>" + (l.entries ? l.entries.length : 0) + " drills</td>" +
        "<td><button class='btn ghost tiny' data-del='" + esc(l.id) + "'>Delete</button></td></tr>";
    }).join("") || '<tr><td colspan="4" class="muted">No quests cleared yet.</td></tr>';

    host.innerHTML =
      '<div class="view-head"><div><div class="sys-window-tag">[ DAILY QUEST LOG ]</div><h1>Today\'s Log</h1><p>' + esc(fmtDate(today())) + " &middot; " + (todayLog ? "Quest cleared" : "Pending completion") + "</p></div>" +
      '<button class="btn primary sys-btn-glow" id="btnLogToday">' + (todayLog ? "Cleared &#10003;" : "Complete Quest") + "</button></div>" +
      '<div class="card sys-card" style="margin-bottom:14px"><h3>Today\'s checklist</h3>' + blocks + "</div>" +
      '<div class="view-head"><h2>Quest History</h2></div>' +
      '<div class="card sys-card" style="overflow-x:auto"><table class="logs"><thead><tr><th>Date</th><th>Source</th><th>Drills</th><th></th></tr></thead><tbody>' + history + "</tbody></table></div>";

    $("#btnLogToday").addEventListener("click", function () {
      if (logToday(today())) { toast("Already cleared today."); return; }
      Store.addLog({ date: today(), source: "manual", entries: [], xp: 25, note: "Manual check-in" });
      state = Store.get();
      checkLevelUp();
      streakChanged();
      renderLog();
      renderTopbar();
      showSystemNotify("NOTIFICATION", [
        "Daily Quest <strong>Completed</strong>!",
        "Reward: <strong class=\"cyan\">+25 XP</strong>",
        esc(coach().name) + " approves."
      ], { okLabel: "Claim", sfx: "quest" });
    });

    $$("[data-logkey]", host).forEach(function (inp) {
      inp.addEventListener("change", function () {
        var key = inp.dataset.logkey;
        if (!logToday(today())) {
          Store.addLog({ date: today(), source: "manual", entries: [], xp: 25, note: "Set check-in" });
        }
        var l = state.logs.find(function (x) { return x.date === today(); });
        if (!l) return;
        if (!l.entries) l.entries = [];
        var found = l.entries.find(function (e) { return e.key === key; });
        if (found) { if (inp.checked) found.value = 1; else l.entries = l.entries.filter(function (e) { return e.key !== key; }); }
        else if (inp.checked) l.entries.push({ key: key, value: 1 });
        playSfx(inp.checked ? "equip" : "click", 0.5);
        Store.set({ logs: state.logs });
        state = Store.get();
        streakChanged();
        renderLog();
        renderTopbar();
      });
    });

    $$("[data-del]", host).forEach(function (btn) {
      btn.addEventListener("click", function () {
        Store.deleteLog(btn.dataset.del);
        state = Store.get();
        toast("Entry deleted.");
        renderLog();
        renderTopbar();
      });
    });
  }

  /* ---------------- stats & holographic graphs ---------------- */

  function renderStats() {
    var host = $("#statsView");
    if (!host) return;
    if (!state.profile) {
      host.innerHTML = '<div class="view-head"><h1>Status Window</h1><p>Complete onboarding to unlock graphs &amp; stats.</p></div>';
      return;
    }
    var li = levelInfo();
    var ri = rankInfo();
    var streak = Engine.calcStreaks(state.logs);
    var sessions = state.logs.filter(function (l) { return l.source !== "skipped"; }).length;
    var c = coach();
    var stats = Engine.calcStats(state.logs, c, li.level);

    var circ = 2 * Math.PI * 47;
    var offset = circ * (1 - li.progress);

    var cal = "";
    var start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    var dayNames = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
    for (var i = 0; i < 7; i++) {
      var d2 = new Date(start); d2.setDate(start.getDate() + i);
      var ds = Store.todayStr(d2);
      var isDone = !!state.logs.find(function (l) { return l.date === ds && l.source !== "skipped"; });
      var isToday = ds === today();
      cal += '<div class="cal-cell ' + (isDone ? "done" : "") + (isToday ? " today" : "") + '">' +
        '<span class="d">' + dayNames[i] + "</span>" + (isDone ? '<span class="dot"></span>' : "&#8203;") + "</div>";
    }

    host.innerHTML =
      '<div class="view-head"><div><div class="sys-window-tag">[ STATUS WINDOW ]</div><h1>Player Stats &amp; Graphs</h1><p>Holographic radar, 7-day activity bars &amp; XP curve.</p></div></div>' +
      '<div class="rank-hero" style="--glow:' + ri.rank.color + '44">' +
        '<div class="ring-wrap">' +
          '<svg viewBox="0 0 104 104"><circle class="ring-track" cx="52" cy="52" r="47"/><circle class="ring-prog" cx="52" cy="52" r="47" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/></svg>' +
          portraitHtml(c, "avatar-xl") +
        "</div>" +
        '<div class="h"><h2>' + esc(ri.rank.name) + "</h2>" +
        '<div class="sub">Level ' + li.level + " &middot; " + li.current + " / " + li.needed + " XP &middot; Mentor: " + esc(c.name) + "</div>" +
        '<div class="bar" style="margin-bottom:8px"><span style="width:' + Math.round(li.progress * 100) + '%"></span></div>' +
        '<div class="tiny muted">Next rank: ' + (ri.next ? esc(ri.next.name) : "MAX") + " (" + Math.round(ri.progress * 100) + "%)</div></div>" +
        '<div class="row" style="gap:18px">' +
          "<div class='stat'><span class='num'>" + streak.current + "</span><span class='lbl'>Streak</span></div>" +
          "<div class='stat'><span class='num'>" + streak.best + "</span><span class='lbl'>Best</span></div>" +
          "<div class='stat'><span class='num'>" + sessions + "</span><span class='lbl'>Quests</span></div>" +
          "<div class='stat'><span class='num'>" + xp() + "</span><span class='lbl'>Total XP</span></div>" +
        "</div></div>" +

      '<div class="grid cols-2" style="margin-top:14px">' +
        '<div class="card sys-card stagger-1"><h3>Attribute Radar</h3><div class="graph-box">' + radarChartSvg(stats, c.color) + "</div></div>" +
        '<div class="card sys-card stagger-2"><h3>7-Day Activity</h3><div class="graph-box">' + weeklyBarSvg(state.logs) + "</div></div>" +
      "</div>" +

      '<div class="grid cols-2" style="margin-top:14px">' +
        '<div class="card sys-card stagger-3"><h3>XP Growth Curve</h3><div class="graph-box" style="min-height:160px">' + xpCurveSvg(state.logs) + "</div></div>" +
        '<div class="card sys-card stagger-4"><h3>This Week</h3><div class="calendar" style="margin-bottom:14px">' + cal + '</div>' +
        '<div class="tiny muted">Hunter Ranks:</div><div class="chip-row" style="margin-top:6px">' +
        Engine.RANKS.map(function (r) {
          var on = xp() >= r.min;
          return '<span class="pill ' + (on ? "on" : "") + '">' + esc(r.short) + ": " + esc(r.name.split(" ")[0]) + "</span>";
        }).join("") +
        "</div></div>" +
      "</div>";
  }

  /* ---------------- coaches / mentors tab ---------------- */

  function renderCoaches() {
    var host = $("#coachesView");
    if (!host) return;
    host.innerHTML =
      '<div class="view-head"><div><div class="sys-window-tag">[ MENTOR ROSTER ]</div><h1>Mentors &amp; Martial Arts</h1><p>Select a fighter to switch personality, drills &amp; training philosophy.</p></div></div>' +
      '<div class="coach-grid">' + COACHES.map(function (c, i) {
        var active = c.id === state.activeCoachId;
        return '<div class="coach-card ' + (active ? "active" : "") + '" data-coach="' + c.id + '" style="--c:' + c.color + ";--cglow:" + c.glow + ";animation:slideUpFade 0.35s ease " + (i * 0.03).toFixed(2) + 's both">' +
          '<div class="top">' + portraitHtml(c, "avatar") +
          "<div><h4>" + esc(c.name) + (active ? " &#10003;" : "") + "</h4><div class='ep'>" + esc(c.epithet) + " &middot; " + esc(c.series) + "</div>" +
          (c.martialArt ? '<div class="ma-badge">' + esc(c.martialArt) + "</div>" : "") +
          "</div></div>" +
          '<div class="tag">' + esc(c.tagline) + "</div>" +
          '<div class="small muted" style="margin-top:7px">' + esc(c.bio) + "</div>" +
          (c.martialDrills ? '<div class="tiny" style="margin-top:8px;color:#cfeaff"><strong>Drills:</strong> ' + c.martialDrills.map(function (d) { return esc(d.style); }).join(" · ") + "</div>" : "") +
          '<div class="tiny" style="margin-top:6px;color:' + c.color + '">' + esc(c.signature) + "</div>" +
          "</div>";
      }).join("") + "</div>";

    $$("[data-coach]", host).forEach(function (el) {
      el.addEventListener("click", function () {
        Store.set({ activeCoachId: el.dataset.coach });
        state = Store.get();
        planCache = { key: "", plan: null };
        renderCoaches();
        renderChatHeader();
        renderTopbar();
        playSysSfx();
        coachReply("Switched to " + coach().name + " (" + coach().series + "). " + coach().tagline);
        toast("Mentor switched: " + coach().name);
      });
    });
  }

  /* ---------------- plan tab ---------------- */

  function renderPlan() {
    var host = $("#planView");
    if (!host) return;
    if (!state.profile) {
      host.innerHTML = '<div class="view-head"><h1>Daily Quest</h1><p>Complete onboarding to generate a plan.</p></div>';
      return;
    }
    var plan = todayPlan();
    var li = levelInfo();
    var c = coach();
    var exerciseById = {};
    EXERCISES.forEach(function (e) { exerciseById[e.id] = e; });

    var html = '<div class="view-head"><div><div class="sys-window-tag">[ DAILY QUEST // ' + esc(c.series.toUpperCase()) + ' ]</div><h1>' + esc(c.name) + "'s Training Plan</h1><p>" + esc(c.martialArt || state.profile.goal) + " &middot; " + state.profile.daysPerWeek + " days/week &middot; " + state.profile.sessionMinutes + " min</p></div>" +
      '<button class="btn primary" id="btnRegen">Regenerate</button></div>';

    if (c.martialDrills && c.martialDrills.length) {
      html += '<div class="card sys-card stagger-1" style="margin-bottom:14px"><h3>Signature Martial Arts Drills</h3><div class="grid cols-2">' +
        c.martialDrills.map(function (d) {
          return '<div style="padding:10px;border-radius:10px;border:1px solid var(--line);background:rgba(3,9,24,0.75)">' +
            '<div style="font-weight:700;font-size:13px;color:#fff">' + esc(d.name) + '</div>' +
            '<div class="ex-style-pill" style="display:inline-block;margin:4px 0">' + esc(d.style) + "</div>" +
            '<div class="tiny muted">' + esc(d.focus) + "</div></div>";
        }).join("") + "</div></div>";
    }

    if (plan && plan.sessions && plan.sessions.length) {
      plan.sessions.forEach(function (s, i) {
        html += '<details class="plan-day" ' + (i === 0 ? "open" : "") + "><summary><span class='daytag'>" + esc(s.day) + "</span> " + esc(s.title) + "</summary><div class='body'>";
        s.blocks.forEach(function (b) {
          var ex = exerciseById[b.exercise.id];
          if (!ex) return;
          var unitLabel = ex.unit === "seconds" ? "sec" : ex.unit === "minutes" ? "min" : "reps";
          html += '<div class="ex-row"><div><div class="nm">' + esc(ex.name) + (ex.style ? '<span class="ex-style-pill">' + esc(ex.style) + "</span>" : "") + '</div><div class="meta">' + esc(ex.muscle) + (ex.note ? " &middot; " + esc(ex.note) : "") + "</div></div>" +
            '<div class="sets">' + b.reps + " " + unitLabel + " &times; " + b.sets + " sets</div></div>";
        });
        html += '<p class="tiny muted" style="margin:8px 0 0">' + esc(s.note) + "</p></div></details>";
      });
    }

    html += '<div class="card sys-card" style="margin-top:14px"><h3>Equipment Equipped</h3><div class="equip-grid">' +
      ((state.profile.equipment || []).map(function (id) {
        var opt = EQUIPMENT_OPTIONS.find(function (x) { return x.id === id; }) || { label: id, desc: "", icon: "body" };
        return '<div class="equip-card on" style="cursor:default">' + equipLogoHtml(opt) + '<div class="equip-text"><strong>' + esc(opt.label) + "</strong><span>" + esc(opt.desc) + "</span></div></div>";
      }).join("")) + "</div></div>";

    host.innerHTML = html;

    $("#btnRegen").addEventListener("click", function () {
      planCache = { key: "", plan: null };
      toast("[SYSTEM] Quest regenerated.");
      renderPlan();
    });
  }

  /* ---------------- AI coach (UNCHANGED CORE) ---------------- */

  function aiEnabled() { return !!(state.ai.apiKey && state.ai.apiKey.trim()); }

  function providerConfig() {
    var p = state.ai.provider || "openai";
    var endpoint = state.ai.endpoint || "";
    var model = state.ai.model || "";
    if (p === "openai") return { endpoint: endpoint || "https://api.openai.com/v1/chat/completions", model: model || "gpt-4o-mini", auth: "Bearer" };
    if (p === "openrouter") return { endpoint: endpoint || "https://openrouter.ai/api/v1/chat/completions", model: model || "openai/gpt-4o-mini", auth: "Bearer" };
    if (p === "groq") return { endpoint: endpoint || "https://api.groq.com/openai/v1/chat/completions", model: model || "llama-3.1-8b-instant", auth: "Bearer" };
    if (p === "gemini") return { endpoint: endpoint || "https://generativelanguage.googleapis.com/v1beta/models/" + (model || "gemini-2.0-flash") + ":generateContent", model: model || "gemini-2.0-flash", auth: "key" };
    return { endpoint: endpoint || "http://localhost:11434/v1/chat/completions", model: model || "llama3", auth: "Bearer" };
  }

  function buildSystemPrompt() {
    var c = coach();
    var li = levelInfo();
    return [
      "You are the in-app AI coach for the anime fitness app Status Window.",
      "Your current coach personality is " + c.name + " (" + c.epithet + ", " + c.series + ").",
      "Speaking style: " + c.style,
      "User profile: " + JSON.stringify(state.profile || {}),
      "User level: " + li.level + ". Logged today: " + (logToday(today()) ? "yes" : "no") + ".",
      "Rules: give safe, practical fitness advice. No medical diagnosis. Encourage form, rest, and progressive overload. Keep replies concise and in character.",
      "If the user mentions pain, injury, or a medical condition, advise them to consult a professional."
    ].join("\n");
  }

  async function callAI(messages) {
    if (!aiEnabled()) return { ok: false, error: "no-key" };
    var cfg = providerConfig();
    var headers = { "Content-Type": "application/json" };
    var body;

    if (state.ai.provider === "gemini") {
      headers["x-goog-api-key"] = state.ai.apiKey;
      body = {
        contents: [{ role: "user", parts: [{ text: "System: " + buildSystemPrompt() }] }].concat(
          messages.map(function (m) { return { role: m.role === "user" ? "user" : "model", parts: [{ text: m.content }] }; })
        ),
        generationConfig: { temperature: 0.8, maxOutputTokens: 500 }
      };
    } else {
      if (state.ai.provider === "openrouter") { headers["HTTP-Referer"] = "https://statuswindow.app"; headers["X-Title"] = "Status Window"; }
      if (cfg.auth === "key") headers["x-goog-api-key"] = state.ai.apiKey;
      else headers["Authorization"] = "Bearer " + state.ai.apiKey;
      body = {
        model: cfg.model,
        messages: [{ role: "system", content: buildSystemPrompt() }].concat(messages),
        temperature: 0.8,
        max_tokens: 500
      };
    }

    if (aiAbort) aiAbort.abort();
    aiAbort = new AbortController();
    var timedOut = setTimeout(function () { if (aiAbort) aiAbort.abort(); }, 30000);

    try {
      var status, data;
      if (window.AndroidHttp && typeof window.AndroidHttp.post === "function") {
        var raw = window.AndroidHttp.post(cfg.endpoint, JSON.stringify(headers), JSON.stringify(body));
        var resp = JSON.parse(raw);
        status = resp.status;
        try { data = resp.body ? JSON.parse(resp.body) : {}; } catch (pe) { data = {}; }
        if (resp.error) return { ok: false, error: String(resp.error) };
      } else {
        var res = await fetch(cfg.endpoint, { method: "POST", headers: headers, body: JSON.stringify(body), signal: aiAbort.signal });
        status = res.status;
        data = await res.json().catch(function () { return {}; });
      }
      if (status < 200 || status >= 300) {
        var msg = (data && data.error && (data.error.message || data.error)) || ("HTTP " + status);
        return { ok: false, error: String(msg) };
      }
      var text = "";
      if (state.ai.provider === "gemini") {
        text = ((data.candidates || [])[0] || {}).content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text || "";
      } else {
        text = ((data.choices || [])[0] || {}).message && data.choices[0].message.content || "";
      }
      if (!text) return { ok: false, error: "Empty response from provider." };
      return { ok: true, text: text };
    } catch (e) {
      if (e && e.name === "AbortError") return { ok: false, error: "Request timed out or was cancelled." };
      return { ok: false, error: "Could not reach the provider. Check the endpoint, key, and network." };
    } finally {
      clearTimeout(timedOut);
      aiAbort = null;
    }
  }

  async function sendToAI(text) {
    if (!aiEnabled()) {
      coachReply("No API key configured. Open the gear icon to paste one, or use the built-in coach: /plan, /log, or just tell me your goal.");
      return;
    }
    var typingId = "typing" + Date.now();
    state.chat.push({ id: typingId, from: "coach", typing: true, text: "", createdAt: new Date().toISOString() });
    saveChat();
    renderMessages();

    var result = await callAI([{ role: "user", content: text }]);
    state.chat = state.chat.filter(function (m) { return m.id !== typingId; });
    if (result.ok) {
      state.chat.push({ id: "msg" + Date.now(), from: "coach", text: result.text, createdAt: new Date().toISOString(), ai: true });
    } else {
      state.chat.push({ id: "msg" + Date.now(), from: "coach", text: "AI coach error: " + result.error + " You can still use the built-in coach with /plan and /log.", createdAt: new Date().toISOString() });
    }
    saveChat();
    renderMessages();
  }

  /* ---------------- settings modal ---------------- */

  function openSettings() {
    var existing = document.getElementById("settingsModal");
    if (existing) existing.remove();

    var modal = document.createElement("div");
    modal.id = "settingsModal";
    modal.className = "modal-backdrop";
    modal.innerHTML =
      '<div class="modal">' +
      "<button class='close-x' id='modalClose'>&times;</button>" +
      "<h3>Settings &amp; AI coach</h3>" +
      '<p class="small muted">Your API key is stored on this device only. It is sent only to the provider you select. You can clear it at any time.</p>' +
      '<div class="field"><label>Provider</label><select id="sProvider">' +
      '<option value="openai"' + (state.ai.provider === "openai" ? " selected" : "") + ">OpenAI</option>" +
      '<option value="openrouter"' + (state.ai.provider === "openrouter" ? " selected" : "") + ">OpenRouter</option>" +
      '<option value="groq"' + (state.ai.provider === "groq" ? " selected" : "") + ">Groq</option>" +
      '<option value="gemini"' + (state.ai.provider === "gemini" ? " selected" : "") + ">Google Gemini</option>" +
      '<option value="custom"' + (state.ai.provider === "custom" ? " selected" : "") + ">Custom (OpenAI-compatible)</option>" +
      "</select></div>" +
      '<div class="field"><label>Model</label><input id="sModel" value="' + esc(state.ai.model || "") + '" placeholder="e.g. gpt-4o-mini" /></div>' +
      '<div class="field"><label>API key</label><input id="sKey" class="input-pass" type="password" value="' + esc(state.ai.apiKey || "") + '" placeholder="sk-..." autocomplete="off" /></div>' +
      '<div class="field" id="sEndpointWrap"><label>Base URL (override)</label><input id="sEndpoint" value="' + esc(state.ai.endpoint || "") + '" placeholder="https://..." /></div>' +
      '<div class="row" style="gap:8px">' +
      '<button class="btn primary" id="sSave">Save key</button>' +
      '<button class="btn" id="sTest">Test connection</button>' +
      '<button class="btn danger" id="sClear">Clear key</button>' +
      "</div>" +
      '<div id="sStatus" class="tiny" style="margin-top:10px"></div>' +
      "<hr style='border:none;border-top:1px solid var(--line);margin:14px 0' />" +
      "<h3>Profile</h3>" +
      '<div class="grid cols-2">' +
      '<div class="field"><label>Age</label><input id="sAge" type="number" min="10" max="100" value="' + (state.profile ? state.profile.age || "" : "") + '" /></div>' +
      '<div class="field"><label>Height (cm)</label><input id="sHeight" type="number" min="100" max="240" value="' + (state.profile ? state.profile.height || "" : "") + '" /></div>' +
      '<div class="field"><label>Weight (kg)</label><input id="sWeight" type="number" min="20" max="400" value="' + (state.profile ? state.profile.weight || "" : "") + '" /></div>' +
      '<div class="field"><label>Goal</label><select id="sGoal">' +
      ["strength", "fatloss", "general", "recovery"].map(function (g) {
        return '<option value="' + g + '"' + (state.profile && state.profile.goal === g ? " selected" : "") + ">" + g + "</option>";
      }).join("") +
      "</select></div>" +
      '<div class="field"><label>Days per week</label><input id="sDays" type="number" min="2" max="6" value="' + (state.profile ? state.profile.daysPerWeek || 4 : 4) + '" /></div>' +
      '<div class="field"><label>Minutes per session</label><input id="sMin" type="number" min="10" max="120" value="' + (state.profile ? state.profile.sessionMinutes || 30 : 30) + '" /></div>' +
      "</div>" +
      '<button class="btn primary" id="sProfileSave">Save profile &amp; regenerate plan</button>' +
      '<hr style="border:none;border-top:1px solid var(--line);margin:14px 0" />' +
      '<button class="btn danger" id="sReset">Reset all data</button>' +
      "</div>";

    document.body.appendChild(modal);

    function close() { modal.remove(); }
    $("#modalClose", modal).addEventListener("click", close);
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });

    function syncEndpointVisibility() {
      var p = $("#sProvider").value;
      $("#sEndpointWrap").style.display = (p === "custom" || p === "gemini") ? "flex" : "none";
    }
    $("#sProvider").addEventListener("change", syncEndpointVisibility);
    syncEndpointVisibility();

    $("#sSave").addEventListener("click", function () {
      var ai = Object.assign({}, state.ai, {
        provider: $("#sProvider").value,
        model: $("#sModel").value.trim() || state.ai.model,
        apiKey: $("#sKey").value.trim(),
        endpoint: $("#sEndpoint").value.trim()
      });
      Store.set({ ai: ai });
      state = Store.get();
      $("#sStatus").textContent = "Saved. Key stays on this device.";
      $("#sStatus").className = "tiny good";
    });

    $("#sClear").addEventListener("click", function () {
      var ai = Object.assign({}, state.ai, { apiKey: "" });
      Store.set({ ai: ai });
      state = Store.get();
      $("#sKey").value = "";
      $("#sStatus").textContent = "Key cleared.";
      $("#sStatus").className = "tiny warn";
    });

    $("#sTest").addEventListener("click", async function () {
      $("#sStatus").textContent = "Testing...";
      $("#sStatus").className = "tiny";
      var ai = Object.assign({}, state.ai, {
        provider: $("#sProvider").value,
        model: $("#sModel").value.trim() || state.ai.model,
        apiKey: $("#sKey").value.trim(),
        endpoint: $("#sEndpoint").value.trim()
      });
      Store.set({ ai: ai });
      state = Store.get();
      var r = await callAI([{ role: "user", content: "Reply with exactly: OK" }]);
      if (r.ok) { $("#sStatus").textContent = "Connected. AI coach ready."; $("#sStatus").className = "tiny good"; }
      else { $("#sStatus").textContent = "Failed: " + r.error; $("#sStatus").className = "tiny bad"; }
    });

    $("#sProfileSave").addEventListener("click", function () {
      var profile = Object.assign({}, state.profile || {}, {
        age: Number($("#sAge").value) || null,
        height: Number($("#sHeight").value) || null,
        weight: Number($("#sWeight").value) || null,
        goal: $("#sGoal").value,
        sessionMinutes: Number($("#sMin").value) || 30,
        daysPerWeek: Number($("#sDays").value) || 4,
        equipment: (state.profile && state.profile.equipment) || ["none"]
      });
      Store.set({ profile: profile });
      state = Store.get();
      planCache = { key: "", plan: null };
      close();
      renderStats();
      renderLog();
      renderTopbar();
      coachReply("Profile updated. " + coachPick());
    });

    $("#sReset").addEventListener("click", function () {
      if (window.confirm("Erase all data, logs, and API keys?")) {
        Store.resetAll();
        state = Store.get();
        planCache = { key: "", plan: null };
        close();
        $("#onboarding").style.display = "block";
        showOnboardStep(0);
        renderTopbar();
        toast("All data erased.");
      }
    });
  }

  /* ---------------- send / chat input ---------------- */

  function sendMessage(textArg) {
    var input = $("#chatInput");
    var text = (typeof textArg === "string" ? textArg : (input ? input.value : "")).trim();
    if (!text) return;
    if (input) { input.value = ""; input.style.height = "auto"; }

    if (text.startsWith("/")) {
      state.chat.push({ id: "msg" + Date.now(), from: "user", text: text, createdAt: new Date().toISOString() });
      saveChat();
      renderMessages();
      handleCommand(text);
      return;
    }

    state.chat.push({ id: "msg" + Date.now(), from: "user", text: text, createdAt: new Date().toISOString() });
    saveChat();
    renderMessages();
    playSfx("send", 0.5);

    if (aiEnabled()) { sendToAI(text); return; }

    var lower = text.toLowerCase();
    if (/(did|done|completed|finished)\s+(my\s+)?(workout|session|training|today)|^(done|completed)\b/.test(lower)) { handleCommand("/log done"); return; }
    if (/plan|program|workout|routine/.test(lower)) { handleCommand("/plan"); return; }
    coachReply(generateCoachReply(text));
  }

  function initChat() {
    if (!state.chat.length) {
      state.chat.push({ id: "welcome", from: "coach", text: "Hey, I'm " + coach().name + " (" + coach().series + "). " + coach().tagline + "\n\nType /help for commands, /plan for your martial arts plan, or /stats for your Status Window.", createdAt: new Date().toISOString() });
      Store.set({ chat: state.chat });
    }
    renderMessages();
    renderChatHeader();
    renderQuickRow();
    var sendBtn = $("#sendBtn");
    if (sendBtn && !sendBtn._bound) {
      sendBtn.addEventListener("click", sendMessage);
      sendBtn._bound = true;
    }
    var input = $("#chatInput");
    if (input && !input._bound) {
      input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
      input.addEventListener("input", function () { this.style.height = "auto"; this.style.height = Math.min(this.scrollHeight, 150) + "px"; });
      input._bound = true;
    }
  }

  /* ---------------- boot ---------------- */

  function renderAll() {
    renderTopbar();
    if (currentView === "chat") { renderMessages(); renderChatHeader(); renderQuickRow(); }
  }

  function boot() {
    initParticles();
    updateSoundBtn();
    var soundBtn = $("#btnSound");
    if (soundBtn) {
      soundBtn.addEventListener("click", function () {
        var next = !soundEnabled();
        var s = Object.assign({}, state.settings || {}, { sound: next });
        Store.set({ settings: s });
        state = Store.get();
        updateSoundBtn();
        if (next) playSysSfx();
        toast(next ? "[SYSTEM] Notification SFX enabled." : "[SYSTEM] Notification SFX muted.");
      });
    }

    initOnboarding();
    initNav();

    if (state.profile) {
      $("#onboarding").style.display = "none";
      initChat();
      renderAll();
    } else {
      $("#onboarding").style.display = "block";
      showOnboardStep(0);
      renderTopbar();
      // Attempt initial Solo Leveling chime (unlocks automatically on first tap if blocked)
      playSysSfx();
    }

    var gear = $("#btnSettings");
    if (gear) gear.addEventListener("click", openSettings);
  }

  window.StatusWindow = {
    get state() { return Store.get(); },
    coach: coach,
    xp: xp,
    level: levelInfo,
    rank: rankInfo,
    streak: function () { return Engine.calcStreaks(Store.get().logs); },
    plan: todayPlan,
    send: sendMessage,
    openSettings: openSettings,
    switchView: switchView
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
