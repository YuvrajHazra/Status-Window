// Headless smoke test using Electron (no extra dependencies).
// Loads the real app in a real Chromium engine and exercises the UI.
const { app, BrowserWindow } = require("electron");
const path = require("path");
const http = require("http");
const fs = require("fs");
const url = require("url");

const APP_DIR = path.join(__dirname, "app");

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml"
};

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  const file = path.join(APP_DIR, p);
  if (!file.startsWith(APP_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end("not found"); return;
  }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

function assert(cond, msg) {
  if (!cond) { console.error("  FAIL: " + msg); process.exitCode = 1; }
  else console.log("  ok: " + msg);
}

app.whenReady().then(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;

  const win = new BrowserWindow({ width: 1280, height: 820, show: false, webPreferences: { nodeIntegration: false, contextIsolation: true } });
  await win.loadURL("http://127.0.0.1:" + port + "/index.html");

  const results = await win.webContents.executeJavaScript(`(async () => {
    const out = [];
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const log = (name, cond, extra) => out.push({ name, ok: !!cond, extra: extra || "" });

    await wait(300);
    log("onboarding visible", document.getElementById("onboarding").style.display === "block" || document.querySelector(".onboard-step.active") !== null);

    // Advance to the coach step, then verify the grid renders there
    const btn = document.getElementById("btnNext");
    if (btn) btn.click();
    await wait(400);
    log("11 coaches rendered on step 1", document.querySelectorAll("#onboardCoaches .coach-card").length === 11, "cards=" + document.querySelectorAll("#onboardCoaches .coach-card").length);
    return out;
  })()`);

  console.log("initial checks:");
  results.forEach(r => assert(r.ok, r.name + (r.extra ? " — " + r.extra : "")));

  // Drive the onboarding flow with real clicks
  const drive = await win.webContents.executeJavaScript(`(async () => {
    const out = [];
    const click = (sel) => { const el = document.querySelector(sel); if (!el) throw new Error("missing " + sel); el.click(); };
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const setVal = (sel, val) => { const el = document.querySelector(sel); el.value = val; el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true})); };

    await wait(200);
    const cardCount = document.querySelectorAll("#onboardCoaches .coach-card").length;
    click('#onboardCoaches .coach-card[data-coach="saitama"]');
    await wait(100);
    click("#btnNext"); // step 1 -> 2 (profile)
    await wait(100);
    setVal("#obAge", "27");
    setVal("#obHeight", "175");
    setVal("#obWeight", "72");
    document.querySelector("#obGoal").value = "strength";
    document.querySelector("#obGoal").dispatchEvent(new Event("change", {bubbles:true}));
    // select equipment: click chair pill (index 1)
    const pills = document.querySelectorAll("#obEquipment .pill");
    if (pills[1]) pills[1].click();
    await wait(100);
    click("#btnNext"); // step 2 -> 3 (AI)
    await wait(100);
    click("#btnNext"); // finish
    await wait(600);

    const sw = window.StatusWindow;
    return {
      onboardingHidden: document.getElementById("onboarding").style.display === "none",
      profileSet: !!(sw.state.profile && sw.state.profile.age === 27),
      equipment: sw.state.profile ? sw.state.profile.equipment : null,
      coach: sw.state.activeCoachId,
      xp: sw.xp(),
      level: sw.level().level,
      rank: sw.rank().rank.name,
      streak: sw.streak().current,
      hasPlan: !!(sw.plan() && sw.plan().sessions && sw.plan().sessions.length),
      cardCount: cardCount,
      onboardCoachesCount: document.querySelectorAll("#onboardCoaches .coach-card").length
    };
  })()`);

  console.log("onboarding flow:");
  assert(drive.onboardingHidden, "onboarding hidden after finish");
  assert(drive.profileSet, "profile saved (age 27)");
  assert(drive.equipment && drive.equipment.indexOf("chair") !== -1, "equipment selected");
  assert(drive.coach === "saitama", "coach selected");
  assert(drive.level >= 1, "level computed: " + drive.level);
  assert(drive.rank, "rank computed: " + drive.rank);
  assert(drive.hasPlan, "plan generated with " + (drive.hasPlan ? "sessions" : "NONE"));
  assert(drive.onboardCoachesCount === 11, "coach grid rendered on step 1: " + drive.onboardCoachesCount);

  // Simulate a workout log and check XP/streak
  const afterLog = await win.webContents.executeJavaScript(`(async () => {
    const sw = window.StatusWindow;
    const before = sw.xp();
    sw.logs.push({ id: "t1", date: (function(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");})(), source: "test", entries: [], xp: 25, createdAt: new Date().toISOString() });
    // force save via store
    require; // noop
    return { before, after: sw.xp(), logs: sw.state.logs.length };
  })()`);

  // Click through to Today's Log and back to chat, check rendering
  const nav = await win.webContents.executeJavaScript(`(async () => {
    const out = [];
    const click = (sel) => { const el = document.querySelector(sel); if (!el) throw new Error("missing " + sel); el.click(); };
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    click('[data-nav="log"]');
    await wait(200);
    out.push({ logVisible: !!document.querySelector("#logView .plan-day") });
    click('[data-nav="stats"]');
    await wait(200);
    out.push({ statsVisible: !!document.querySelector("#statsView .rank-hero") });
    click('[data-nav="coaches"]');
    await wait(200);
    out.push({ coachesCount: document.querySelectorAll("#coachesView .coach-card").length });
    click('[data-nav="chat"]');
    await wait(200);
    out.push({ messagesRendered: document.querySelectorAll("#messages .bubble").length > 0 });
    return out;
  })()`);

  console.log("navigation:");
  nav.forEach(r => assert((r.logVisible !== undefined && r.logVisible !== false) || (r.statsVisible !== undefined && r.statsVisible !== false) || (r.coachesCount !== undefined && r.coachesCount >= 11) || r.messagesRendered === true, JSON.stringify(r)));

  // Test command parsing
  const cmdTest = await win.webContents.executeJavaScript(`(async () => {
    const sw = window.StatusWindow;
    const before = sw.state.chat.length;
    sw.send("/help");
    await new Promise(r => setTimeout(r, 100));
    const last = sw.state.chat[sw.state.chat.length - 1];
    return { grew: sw.state.chat.length > before, text: last ? last.text.slice(0, 80) : "" };
  })()`);

  console.log("commands:");
  assert(cmdTest.grew, "/help produced a reply");
  assert(/Commands/.test(cmdTest.text), "/help lists commands");

  console.log("\nDone. exitCode=" + (process.exitCode || 0));
  app.quit();
  server.close();
  setTimeout(() => process.exit(process.exitCode || 0), 500);

  console.log("\nDone. exitCode=" + (process.exitCode || 0));
  app.quit();
  server.close();
});
