(function (root, factory) {
  var data = (typeof module === "object" && module.exports && require("./data.js")) || (root && root.AppData);
  var engine = factory(data);
  if (typeof module === "object" && module.exports) module.exports = engine;
  else root.AppEngine = engine;
})(typeof self !== "undefined" ? self : this, function (data) {
  "use strict";

  var EXERCISES = (data && data.EXERCISES) || [];
  var COACHES = (data && data.COACHES) || [];

  var RANKS = [
    { min: 0, key: "e_rank", name: "E-Rank Hunter", short: "E", color: "#94a3b8" },
    { min: 150, key: "d_rank", name: "D-Rank Fighter", short: "D", color: "#60a5fa" },
    { min: 400, key: "c_rank", name: "C-Rank Striker", short: "C", color: "#38bdf8" },
    { min: 800, key: "b_rank", name: "B-Rank Warrior", short: "B", color: "#00e5ff" },
    { min: 1400, key: "a_rank", name: "A-Rank Champion", short: "A", color: "#4ade80" },
    { min: 2200, key: "s_rank", name: "S-Rank Elite", short: "S", color: "#a78bfa" },
    { min: 3200, key: "monarch", name: "Shadow Monarch", short: "M", color: "#f472b6" },
    { min: 4600, key: "national", name: "National Level", short: "N", color: "#fbbf24" }
  ];

  function xpForLevel(level) {
    return 100 + level * 60;
  }

  function xpToNext(total) {
    total = Math.max(0, total || 0);
    var lvl = 1;
    while (total >= xpForLevel(lvl)) lvl++;
    var currentBase = xpForLevel(lvl - 1);
    var raw = (total - currentBase) / xpForLevel(lvl);
    return {
      level: lvl,
      current: Math.max(0, total - currentBase),
      needed: xpForLevel(lvl),
      progress: Math.max(0, Math.min(1, raw))
    };
  }

  function rankForXp(total) {
    var rank = RANKS[0];
    for (var i = 0; i < RANKS.length; i++) if (total >= RANKS[i].min) rank = RANKS[i];
    var next = RANKS.findIndex(function (r) { return r.min > total; });
    var nextRank = next >= 0 ? RANKS[next] : null;
    return {
      rank: rank,
      next: nextRank,
      progress: nextRank ? Math.min(1, (total - rank.min) / (nextRank.min - rank.min)) : 1
    };
  }

  function calcStreaks(logs) {
    var dates = new Set();
    logs.forEach(function (l) { if (l && l.date && l.source !== "skipped") dates.add(l.date); });
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    function fmt(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
    function has(d) { return dates.has(fmt(d)); }

    var current = 0;
    if (has(today)) {
      current = 1;
      var d = new Date(today);
      d.setDate(d.getDate() - 1);
      while (has(d)) { current++; d.setDate(d.getDate() - 1); }
    } else if (has(yesterday)) {
      var d2 = new Date(yesterday);
      while (has(d2)) { current++; d2.setDate(d2.getDate() - 1); }
    }

    var best = 0, run = 0, prevMs = null;
    Array.from(dates).sort().forEach(function (ds) {
      var d = new Date(ds + "T00:00:00");
      var ms = d.getTime();
      if (prevMs !== null && Math.round((ms - prevMs) / 86400000) === 1) run++;
      else run = 1;
      best = Math.max(best, run);
      prevMs = ms;
    });

    return { current: current, best: best, totalDays: dates.size };
  }

  function calcStats(logs, coachObj, level) {
    var sessions = (logs || []).filter(function (l) { return l.source !== "skipped"; }).length;
    var streak = calcStreaks(logs || []);
    var bias = (coachObj && coachObj.statBias) || { str: 1, agi: 1, vit: 1, end: 1, tec: 1 };
    var lvl = level || 1;
    var base = 12 + lvl * 4 + sessions * 3;
    function clamp(v) { return Math.max(10, Math.min(99, Math.round(v))); }
    return {
      str: clamp(base * bias.str + sessions * 1.2),
      agi: clamp((base + streak.current * 2) * bias.agi),
      vit: clamp((base + streak.best * 1.5) * bias.vit),
      end: clamp((base + streak.current * 2.5) * bias.end),
      tec: clamp((base + sessions * 1.6) * bias.tec)
    };
  }

  function planForProfile(profile, options) {
    options = options || {};
    var level = options.level || 1;
    var goal = profile.goal || "strength";
    var equipment = new Set(profile.equipment || ["none"]);
    var daysPerWeek = Math.max(2, Math.min(6, profile.daysPerWeek || 3));
    var minutes = profile.sessionMinutes || 25;
    var coachId = options.coachId || null;
    var activeCoach = coachId ? COACHES.find(function (c) { return c.id === coachId; }) : null;

    var allowed = EXERCISES.filter(function (e) {
      if (!e.needsEquipment) return true;
      if (equipment.has(e.needsEquipment)) return true;
      if (e.id === "deadlift" && (equipment.has("backpack") || equipment.has("dumbbells") || equipment.has("kettlebell"))) return true;
      return false;
    });

    var gearPool = allowed.filter(function (e) { return e.needsEquipment && equipment.has(e.needsEquipment); });

    var coachPool = activeCoach && activeCoach.exerciseIds
      ? allowed.filter(function (e) { return activeCoach.exerciseIds.indexOf(e.id) !== -1; })
      : [];

    var coachMartial = activeCoach
      ? allowed.filter(function (e) {
          return (e.coachIds && e.coachIds.indexOf(activeCoach.id) !== -1) ||
                 (activeCoach.exerciseIds && activeCoach.exerciseIds.indexOf(e.id) !== -1 && e.type === "martial");
        })
      : [];

    function pickFrom(pool, usedIds) {
      var avail = pool.filter(function (e) { return !usedIds || usedIds.indexOf(e.id) === -1; });
      if (!avail.length) avail = pool;
      if (!avail.length) avail = allowed;
      return avail[Math.floor(Math.random() * avail.length)];
    }

    function pick(predicate, usedIds) {
      var preferred = coachPool.filter(predicate);
      var pool = preferred.length ? preferred : allowed.filter(predicate);
      if (!pool.length) pool = allowed;
      return pickFrom(pool, usedIds);
    }

    var mainFilter = goal === "strength" ? function (e) { return e.type === "strength" || e.type === "martial"; }
      : goal === "fatloss" || goal === "cardio" ? function (e) { return e.type === "cardio" || e.type === "conditioning" || e.type === "martial"; }
        : function (e) { return e.type === "strength" || e.type === "power" || e.type === "martial"; };

    var warmFilter = function (e) { return e.type === "cardio" || e.type === "conditioning"; };

    var sessions = [];
    var weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    var selectedDays = weekDays.slice(0, daysPerWeek);
    if (profile.goal === "recovery" || profile.recoveryDays) {
      selectedDays = weekDays.slice(0, Math.min(3, daysPerWeek));
    }

    var martialTitlePrefixes = {
      gunpark: ["Yamazaki Bloodline Trial", "Kyokushin Iron Forge", "White Ghost Combat Lab", "Aikido & Capoeira Flow", "Shiro Oni Limit Break", "Monster Awakening"],
      daniel_park: ["Copycat Mastery Session", "Systema & Boxing Flow", "Taekwondo Strike Clinic", "Allied Tactical Circuit", "UI Counter Conditioning", "Precision Combat Day"],
      vasco: ["Burn Knuckles Hero Day", "Brekdak Low-Kick Forge", "Forbidden Knee Conditioning", "Elbow Slash Gauntlet", "Iron Body Protection Set", "Hero's Grit Session"],
      goku: ["Turtle Hermit Fundamentals", "Gravity Chamber Overload", "Ultra Instinct Footwork", "Ki Breathing & Sparring", "Saiyan Limit Breaker", "Tournament Prep Session"]
    };

    for (var i = 0; i < selectedDays.length; i++) {
      var used = [];
      var warm = pick(warmFilter, used); used.push(warm.id);

      var mains = [];
      if (coachMartial.length) {
        var m1 = coachMartial[i % coachMartial.length];
        mains.push(m1); used.push(m1.id);
      } else {
        var m1f = pick(mainFilter, used);
        mains.push(m1f); used.push(m1f.id);
      }
      var m2;
      if (gearPool.length) {
        var availGear = gearPool.filter(function (e) { return used.indexOf(e.id) === -1; });
        m2 = availGear.length ? availGear[i % availGear.length] : pick(mainFilter, used);
      } else {
        m2 = pick(mainFilter, used);
      }
      mains.push(m2); used.push(m2.id);

      var core = pick(function (e) { return e.type === "core" || e.type === "hold"; }, used); used.push(core.id);
      var finisher = pick(function (e) { return e.type === "conditioning" || e.type === "power"; }, used); used.push(finisher.id);

      var progression = Math.max(2, Math.round(level * 2.2));
      var sets = goal === "cardio" || goal === "fatloss" ? 2 : 3;

      function repsFor(ex, mult) {
        var raw = ex.unit === "seconds" ? Math.max(ex.minReps, 20 + level * 8)
          : ex.unit === "minutes" ? Math.max(ex.minReps, Math.round(minutes / 6))
          : Math.max(ex.minReps, Math.round(progression * mult));
        return Math.min(ex.maxReps, raw);
      }

      var blocks = [
        { label: "Warm-up", exercise: warm, sets: 1, reps: repsFor(warm, 1.5), note: "Easy pace, focus on breathing & joints." },
        { label: mains[0].type === "martial" ? "Martial Art" : "Main", exercise: mains[0], sets: sets, reps: repsFor(mains[0], 3) },
        { label: "Main", exercise: mains[1], sets: sets, reps: repsFor(mains[1], 3) },
        { label: "Core", exercise: core, sets: 2, reps: repsFor(core, 2.5) },
        { label: "Finisher", exercise: finisher, sets: 1, reps: repsFor(finisher, 2.2) }
      ];

      var titles = activeCoach && martialTitlePrefixes[activeCoach.id];
      var sessionTitle = titles ? titles[i % titles.length] : ("Daily Quest " + (i + 1));

      sessions.push({
        day: selectedDays[i],
        title: sessionTitle,
        martialArt: activeCoach ? activeCoach.martialArt : null,
        blocks: blocks,
        note: activeCoach && activeCoach.signature
          ? activeCoach.name + ": \"" + activeCoach.signature + "\" — Rest 45-75s between sets."
          : "Rest 45-75s between strength sets. Keep form clean over speed."
      });
    }

    return { sessions: sessions, goal: goal, level: level, daysPerWeek: daysPerWeek, coachId: coachId };
  }

  function weeklySummary(logs) {
    var byWeek = {};
    logs.forEach(function (l) {
      if (l.source === "skipped") return;
      var d = new Date(l.date + "T00:00:00");
      var start = new Date(d);
      start.setDate(d.getDate() - d.getDay());
      var key = start.toISOString().slice(0, 10);
      byWeek[key] = (byWeek[key] || 0) + 1;
    });
    var entries = Object.keys(byWeek).sort().slice(-6);
    return entries.map(function (k) { return { weekStart: k, sessions: byWeek[k] }; });
  }

  function diffDays(a, b) {
    return Math.round((new Date(b) - new Date(a)) / 86400000);
  }

  return {
    RANKS: RANKS,
    xpForLevel: xpForLevel,
    xpToNext: xpToNext,
    rankForXp: rankForXp,
    calcStreaks: calcStreaks,
    calcStats: calcStats,
    planForProfile: planForProfile,
    weeklySummary: weeklySummary,
    diffDays: diffDays
  };
});
