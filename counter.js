/* عدد الزوار — عدّاد بسيط بدون تسجيل، في آخر الصفحة.
   بيعمل hit مرة واحدة في كل زيارة (session)، وبعد كده بيقرأ الرقم بس.
   لو الخدمة وقعت أو رجّعت رقم غير صالح، مفيش حاجة بتظهر خالص. */
(function () {
  var KEY = "adamghazy1_github_io_portfolio";
  var API = "https://countapi.mileshilliard.com/api/v1/";

  function render(n) {
    if (!isFinite(n) || n < 1) return;
    if (document.getElementById("visitor-count")) return;
    var wrap = document.createElement("div");
    wrap.id = "visitor-count";
    wrap.setAttribute("style",
      "display:flex;justify-content:center;align-items:center;gap:9px;" +
      "padding:2px 20px 26px;background:transparent;" +
      "font-family:'Space Grotesk',-apple-system,Segoe UI,Roboto,Arial,sans-serif;" +
      "font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#A5A5AD;opacity:.62");
    var label = document.createElement("span");
    label.setAttribute("lang", "ar");
    label.setAttribute("dir", "rtl");
    label.setAttribute("style", "font-family:'Segoe UI',Tahoma,'Noto Naskh Arabic',sans-serif;letter-spacing:0;text-transform:none;font-size:12px");
    label.textContent = "عدد الزوار";
    var sep = document.createElement("span");
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = "·";
    var num = document.createElement("span");
    num.setAttribute("lang", "en");
    num.setAttribute("dir", "ltr");
    num.setAttribute("style", "font-family:'Space Grotesk',-apple-system,Segoe UI,Roboto,Arial,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.12em");
    var digits = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    num.textContent = digits;
    wrap.appendChild(label); wrap.appendChild(sep); wrap.appendChild(num);
    document.body.appendChild(wrap);
  }

  function ask(action, done) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
    var url = API + action + KEY + "?t=" + Date.now();
    fetch(url, { cache: "no-store", credentials: "omit", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
      .then(function (j) {
        if (timer) clearTimeout(timer);
        var n = parseInt(j && j.value, 10);
        done(isFinite(n) ? n : null);
      })
      .catch(function () { if (timer) clearTimeout(timer); done(null); });
  }

  function run() {
    var counted = false;
    try { counted = sessionStorage.getItem("ag-visit") === "1"; } catch (e) {}
    if (counted) { ask("get/", render); return; }
    ask("hit/", function (n) {
      try { sessionStorage.setItem("ag-visit", "1"); } catch (e) {}
      if (n && n >= 1) { render(n); return; }
      /* الخدمة رجّعت صفر أو لا شيء: نحاول قراءة الرقم مرة واحدة بعد لحظة */
      setTimeout(function () { ask("get/", render); }, 1800);
    });
  }

  function start() {
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2500 });
    else setTimeout(run, 1200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
