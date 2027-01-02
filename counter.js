/* عدد الزوار — عدّاد بسيط بدون تسجيل، في آخر الصفحة.
   بيعمل hit مرة واحدة في كل زيارة (session)، وبعد كده بيقرأ الرقم بس.
   لو الخدمة وقعت أو اتأخرت، مفيش حاجة بتظهر خالص. */
(function () {
  var KEY = "adamghazy1_github_io_portfolio";
  var API = "https://countapi.mileshilliard.com/api/v1/";

  function render(n) {
    if (!isFinite(n) || n < 1) return;
    if (document.getElementById("visitor-count")) return;
    var wrap = document.createElement("div");
    wrap.id = "visitor-count";
    wrap.setAttribute("style",
      "display:flex;justify-content:center;align-items:center;gap:10px;" +
      "padding:26px 20px 34px;background:#0B0B0D;border-top:1px solid rgba(245,245,245,.14);" +
      "font-family:'Space Grotesk',-apple-system,Segoe UI,Roboto,Arial,sans-serif;" +
      "font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#A5A5AD;opacity:.75");
    var label = document.createElement("span");
    label.setAttribute("lang", "ar");
    label.setAttribute("dir", "rtl");
    label.setAttribute("style", "font-family:'Segoe UI',Tahoma,'Noto Naskh Arabic',sans-serif;letter-spacing:0;text-transform:none;font-size:12px");
    label.textContent = "عدد الزوار";
    var sep = document.createElement("span");
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = "·";
    var num = document.createElement("span");
    num.setAttribute("style", "font-variant-numeric:tabular-nums;letter-spacing:.12em");
    try { num.textContent = n.toLocaleString("en-US"); } catch (e) { num.textContent = String(n); }
    wrap.appendChild(label); wrap.appendChild(sep); wrap.appendChild(num);
    document.body.appendChild(wrap);
  }

  function run() {
    var counted = false;
    try { counted = sessionStorage.getItem("ag-visit") === "1"; } catch (e) {}
    var url = API + (counted ? "get/" : "hit/") + KEY;
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
    fetch(url, { cache: "no-store", credentials: "omit", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("bad status"); return r.json(); })
      .then(function (j) {
        if (timer) clearTimeout(timer);
        var n = parseInt(j && j.value, 10);
        if (!isFinite(n)) throw new Error("bad value");
        if (!counted) { try { sessionStorage.setItem("ag-visit", "1"); } catch (e) {} }
        render(n);
      })
      .catch(function () { if (timer) clearTimeout(timer); });
  }

  function start() {
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2500 });
    else setTimeout(run, 1200);
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
})();
