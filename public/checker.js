// =============================================================
// checker.js: the "✓ Check my work" panel. You don't need to change this file.
// It tests your page the way a user would: it types, clicks and submits.
// =============================================================
(function () {
  const tests = [];
  window.task = (name, fn) => tests.push({ name, fn });
  // React reports missing keys and other mistakes with console.error: remember them.
  window.__reactWarnings = [];
  const origError = console.error;
  console.error = function (...args) {
    const msg = args.map(String).join(" ");
    if (/Warning:/.test(msg)) window.__reactWarnings.push(msg);
    return origError.apply(console, args);
  };
  const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
  // React watches the value through its own setter, so set it the "native" way, then fire the event.
  function setValue(el, value) {
    const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
  }
  window.T = {
    tick,
    $: (s) => document.querySelector(s),
    $$: (s) => [...document.querySelectorAll(s)],
    must(cond, msg) { if (!cond) throw new Error(msg); },
    async click(el) { if (typeof el === "string") { const s = el; el = document.querySelector(s); if (!el) throw new Error(`${s} not found on the page`); } if (!el) throw new Error("Element to click not found"); el.click(); await tick(); },
    async type(sel, value) { const el = document.querySelector(sel); if (!el) throw new Error(`${sel} not found on the page`); setValue(el, value); el.dispatchEvent(new Event("input", { bubbles: true })); await tick(); },
    async choose(sel, value) { const el = document.querySelector(sel); if (!el) throw new Error(`${sel} not found on the page`); setValue(el, value); el.dispatchEvent(new Event("change", { bubbles: true })); await tick(); },
    async submit(sel) { const f = document.querySelector(sel); if (!f) throw new Error(`${sel} not found on the page`); T.reloaded = false; f.requestSubmit(); await tick(); },
    text: (s) => { const el = document.querySelector(s); return el ? el.textContent.trim() : null; },
    keyWarnings: () => window.__reactWarnings.filter((w) => /unique "key"/.test(w)),
    // wait until cond() is true (network answers take time); throws msg after `ms`
    async waitFor(cond, msg, ms = 8000) {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) { try { if (cond()) return; } catch (e) {} await tick(60); }
      throw new Error(msg);
    },
    // run fn while fetch is replaced by impl (to simulate a slow or broken network)
    async withFetch(impl, fn) {
      const real = window.fetch; window.fetch = impl;
      try { await fn(real); } finally { window.fetch = real; }
    },
    api: (path) => window.fetch("https://dummyjson.com" + path).then((r) => r.json()),

    // ---- Vite helpers ----
    // true while you run "npm run dev" (the dev server sends your source files); false in "npm run preview"
    async isDev() {
      try { const r = await fetch("/src/main.jsx?t=" + Date.now()); return /javascript/.test(r.headers.get("content-type") || ""); } catch (e) { return false; }
    },
    async needDev() {
      if (!(await T.isDev())) throw new Error("This task reads your source files: run it with npm run dev (http://localhost:5173).");
    },
    // the text of one of your files, e.g. await T.source("/src/App.jsx"); null if the file doesn't exist
    async source(path) {
      const r = await fetch(path + "?raw&t=" + Date.now());
      if (!/javascript/.test(r.headers.get("content-type") || "")) return null;
      const m = (await r.text()).match(/export default ("(?:[^"\\]|\\.)*")/);
      return m ? JSON.parse(m[1]) : null;
    },
    // your source without comments, so a commented-out fetch( doesn't count
    async code(path) {
      const s = await T.source(path);
      return s === null ? null : s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
    },
    async mustFile(path) {
      const s = await T.code(path);
      if (s === null) throw new Error(`File ${path.replace(/^\//, "")} not found. Check the folder and the exact name (capital letters matter).`);
      return s;
    },
    // load one of your modules fresh, e.g. const api = await T.load("/src/api.js")
    load: (path) => import(path + "?t=" + Date.now()),
    // go to another address inside the app without reloading (React Router listens to popstate)
    async go(path) {
      history.pushState({ idx: (history.state && history.state.idx || 0) + 1, key: "ck" + Date.now(), usr: null }, "", path);
      window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
      await tick(80);
    },
  };

  const css = `
  #ck-btn{position:fixed;right:16px;bottom:16px;z-index:9999;font:600 15px system-ui,sans-serif;padding:10px 16px;border-radius:999px;border:0;background:#1f6f43;color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}
  #ck-panel{position:fixed;right:16px;bottom:66px;z-index:9999;width:min(430px,calc(100vw - 32px));max-height:70vh;overflow:auto;background:#fff;color:#1b1b1b;border:1px solid #ccc;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);font:14px/1.45 system-ui,sans-serif;padding:12px 14px;display:none}
  #ck-panel.open{display:block} #ck-panel h4{margin:0 0 8px;font-size:15px}
  #ck-panel .row{display:flex;gap:8px;padding:6px 0;border-top:1px solid #eee} #ck-panel .ic{width:20px;flex:none}
  #ck-panel .msg{color:#8a1c12;font-size:13px} #ck-panel .sum{font-weight:700;margin:6px 0}
  #ck-panel .tools{display:flex;gap:12px;margin-top:8px;font-size:13px} #ck-panel .tools a{color:#1f4f9a;cursor:pointer;text-decoration:underline}
  #ck-banner{position:fixed;left:0;right:0;top:0;z-index:10000;background:#8a1c12;color:#fff;font:600 15px system-ui,sans-serif;padding:10px 16px;text-align:center}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement("button"); btn.id = "ck-btn"; btn.type = "button"; btn.textContent = "✓ Check my work";
  const panel = document.createElement("div"); panel.id = "ck-panel";
  document.body.append(panel, btn);

  function problems() {
    const p = [];
    const err = (window.__errors || [])[0];
    if (err) p.push(/^Script error/.test(err) ? "Your code has an error, often a JSX typo such as a tag that is not closed. F12 → Console shows the line." : "Your code has an error: " + err + " (F12 → Console shows the line).");
    else if (document.querySelector("#root") && !document.querySelector("#root").children.length) p.push("Nothing was drawn in #root. Check the console (F12) and the terminal where npm run dev is running.");
    if (/[?&]\w+=/.test(location.search)) p.push("The page reloaded when the form was submitted: call e.preventDefault() in onSubmit.");
    return p;
  }
  function banner() {
    const old = document.getElementById("ck-banner"); if (old) old.remove();
    const p = problems(); if (!p.length) return;
    const b = document.createElement("div"); b.id = "ck-banner"; b.textContent = p.join("  •  "); document.body.appendChild(b);
  }
  setTimeout(banner, 1500); // after Babel has compiled and React has drawn

  let running = false;
  window.addEventListener("submit", (e) => { if (running && !e.defaultPrevented) { e.preventDefault(); T.reloaded = true; } });
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  async function run() {
    running = true; panel.classList.add("open"); panel.innerHTML = "<h4>Checking…</h4>";
    const rows = []; let ok = 0;
    for (const t of tests) {
      try { await t.fn(); rows.push(`<div class="row"><span class="ic">✅</span><div>${esc(t.name)}</div></div>`); ok++; }
      catch (e) { rows.push(`<div class="row"><span class="ic">❌</span><div>${esc(t.name)}<div class="msg">${esc(e.message)}</div></div></div>`); }
    }
    running = false;
    panel.innerHTML = `<h4>Check my work</h4><div class="sum">${ok} of ${tests.length} tasks pass</div>${rows.join("")}
      <div class="tools"><a id="ck-reload">Reload the page</a>${window.CHECKER_STORAGE_KEY ? '<a id="ck-reset">Reset saved data</a>' : ""}<a id="ck-close">Close</a></div>
      <div style="font-size:12px;color:#666;margin-top:6px">The checker clicks and types on your page, so reload before you test by hand.</div>`;
    panel.querySelector("#ck-reload").onclick = () => (location.href = "/");
    panel.querySelector("#ck-close").onclick = () => panel.classList.remove("open");
    const r = panel.querySelector("#ck-reset"); if (r) r.onclick = () => { try { localStorage.removeItem(window.CHECKER_STORAGE_KEY); } catch (e) {} location.href = "/"; };
    banner();
    console.log(`[checker] ${ok}/${tests.length} tasks pass`);
    return ok;
  }
  btn.onclick = run; window.runChecker = run;
})();
