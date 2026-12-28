(function (root, factory) {
  var store = factory();
  if (typeof module === "object" && module.exports) module.exports = store;
  else root.AppStore = store;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var KEY = "statuswindow.save.v1";

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // storage full or disabled: keep running in memory
    }
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function createDefault() {
    return {
      version: 1,
      profile: null,
      activeCoachId: "sungjin_woo",
      ai: { provider: "openai", model: "gpt-4o-mini", apiKey: "" },
      logs: [],
      chat: [],
      settings: { units: "metric", notifications: false },
      createdAt: new Date().toISOString()
    };
  }

  function merge(def, saved) {
    if (!saved) return def;
    var out = Object.assign({}, def, saved);
    out.profile = Object.assign({}, def.profile || {}, saved.profile || {});
    out.ai = Object.assign({}, def.ai, saved.ai || {});
    out.settings = Object.assign({}, def.settings, saved.settings || {});
    out.logs = saved.logs || [];
    out.chat = saved.chat || [];
    return out;
  }

  var state = merge(createDefault(), load());

  function get() { return state; }

  function set(patch) {
    // Mutate in place so every existing reference (UI closures, exposed state) stays current.
    Object.assign(state, patch);
    save(state);
    return state;
  }

  function update(fn) {
    fn(state);
    save(state);
    return state;
  }

  function addLog(entry) {
    update(function (s) {
      s.logs.push(Object.assign({ id: uid(), createdAt: new Date().toISOString() }, entry));
      s.logs.sort(function (a, b) { return a.date.localeCompare(b.date); });
    });
  }

  function deleteLog(id) {
    update(function (s) { s.logs = s.logs.filter(function (l) { return l.id !== id; }); });
  }

  function addMessage(msg) {
    update(function (s) {
      s.chat.push(Object.assign({ id: uid(), createdAt: new Date().toISOString() }, msg));
      if (s.chat.length > 400) s.chat = s.chat.slice(-400);
    });
  }

  function setApiKey(key) {
    update(function (s) { s.ai.apiKey = key; });
  }

  function resetAll() {
    state = createDefault();
    save(state);
  }

  return { get: get, set: set, update: update, addLog: addLog, deleteLog: deleteLog, addMessage: addMessage, setApiKey: setApiKey, resetAll: resetAll, todayStr: todayStr, KEY: KEY };
});
