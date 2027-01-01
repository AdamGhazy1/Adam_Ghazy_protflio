/* Project image viewer.
   Opens a project's images inside the site: large image in place, previous/next,
   keyboard, swipe, and the position ("03 / 07"). Loaded after the app bundle;
   the case-study gallery calls window.AG_GALLERY.open(src, gallery, title). */
(function () {
  "use strict";
  if (window.AG_GALLERY) return;

  var CSS = [
    ".agv{position:fixed;inset:0;z-index:88;display:flex;flex-direction:column;",
    "background:rgba(11,11,13,.96);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);",
    "color:var(--paper,#F5F5F5);font-family:'Space Grotesk',system-ui,sans-serif;",
    "-webkit-font-smoothing:antialiased;opacity:0;transition:opacity .18s ease;outline:none}",
    ".agv[hidden]{display:none!important}",
    ".agv.is-open{opacity:1}",

    ".agv-top{display:flex;align-items:center;justify-content:space-between;gap:14px;",
    "padding:12px 14px;padding-top:max(12px,env(safe-area-inset-top));",
    "border-bottom:1px solid var(--line,rgba(245,245,245,.14));flex:0 0 auto}",
    ".agv-title{margin:0;min-width:0;font-family:'Oswald','Arial Narrow',system-ui,sans-serif;",
    "font-weight:600;text-transform:uppercase;letter-spacing:.05em;line-height:1.15;",
    "font-size:clamp(.95rem,2.4vw,1.15rem);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".agv-tools{display:flex;align-items:center;gap:10px;flex:0 0 auto}",
    ".agv-count{margin:0;font-size:.72rem;font-weight:600;letter-spacing:.22em;",
    "text-transform:uppercase;color:var(--silver,#A5A5AD);font-variant-numeric:tabular-nums}",
    ".agv-count b{color:var(--cobalt,#315CFF);font-weight:700}",

    ".agv-btn{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;",
    "height:44px;width:44px;padding:0;border:1px solid var(--line,rgba(245,245,245,.14));",
    "background:transparent;color:var(--paper,#F5F5F5);cursor:pointer;",
    "transition:background-color .15s ease,border-color .15s ease,color .15s ease,opacity .15s ease}",
    ".agv-btn:hover,.agv-btn:focus-visible{background:var(--cobalt,#315CFF);",
    "border-color:var(--cobalt,#315CFF);color:#fff;outline:none}",
    ".agv-close{background:var(--cobalt,#315CFF);border-color:var(--cobalt,#315CFF);color:#fff}",
    ".agv-close:hover,.agv-close:focus-visible{background:#fff;border-color:#fff;color:#000}",

    ".agv-stage{position:relative;flex:1 1 auto;min-height:0;display:flex;align-items:center;",
    "justify-content:center;padding:14px 10px;touch-action:pan-y pinch-zoom;overflow:hidden}",
    ".agv-img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;",
    "object-fit:contain;background:#000;opacity:0;",
    "transition:opacity .22s ease,transform .18s ease;will-change:transform;-webkit-user-drag:none}",
    ".agv-img.is-loaded{opacity:1}",
    ".agv-img.is-dragging{transition:none}",
    ".agv-note{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);",
    "margin:0;font-size:.72rem;font-weight:600;letter-spacing:.22em;text-transform:uppercase;",
    "color:var(--silver,#A5A5AD)}",

    ".agv-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:1}",
    ".agv-prev{left:10px}",
    ".agv-next{right:10px}",

    ".agv-strip{display:none;flex:0 0 auto;gap:8px;padding:0 14px 14px;",
    "padding-bottom:max(14px,env(safe-area-inset-bottom));overflow-x:auto;",
    "scrollbar-width:none;-ms-overflow-style:none}",
    ".agv-strip::-webkit-scrollbar{display:none}",
    ".agv-thumb{flex:0 0 auto;width:76px;height:54px;padding:0;border:1px solid var(--line,rgba(245,245,245,.14));",
    "background:#000;opacity:.5;cursor:pointer;transition:opacity .15s ease,border-color .15s ease}",
    ".agv-thumb img{display:block;width:100%;height:100%;object-fit:cover}",
    ".agv-thumb:hover{opacity:.85}",
    ".agv-thumb[aria-current='true']{opacity:1;border-color:var(--cobalt,#315CFF)}",
    ".agv.is-single .agv-nav,.agv.is-single .agv-strip{display:none}",

    "@media (min-width:640px){",
    ".agv-top{padding:16px 24px}",
    ".agv-stage{padding:20px 24px}",
    ".agv-prev{left:24px}.agv-next{right:24px}",
    ".agv-strip{display:flex;padding:0 24px 20px}",
    "}",
    "@media (prefers-reduced-motion:reduce){",
    ".agv,.agv-img,.agv-btn,.agv-thumb{transition:none!important}",
    "}"
  ].join("");

  var style = document.createElement("style");
  style.id = "agv-style";
  style.textContent = CSS;
  document.head.appendChild(style);

  var ICON = {
    prev: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  var root = document.createElement("div");
  root.className = "agv";
  root.hidden = true;
  root.tabIndex = -1;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Project image viewer");
  root.innerHTML =
    '<div class="agv-top">' +
      '<p class="agv-title"></p>' +
      '<div class="agv-tools">' +
        '<p class="agv-count" aria-live="polite"></p>' +
        '<button type="button" class="agv-btn agv-close" aria-label="Close image viewer">' + ICON.close + "</button>" +
      "</div>" +
    "</div>" +
    '<div class="agv-stage">' +
      '<button type="button" class="agv-btn agv-nav agv-prev" aria-label="Previous image">' + ICON.prev + "</button>" +
      '<img class="agv-img" alt="">' +
      '<button type="button" class="agv-btn agv-nav agv-next" aria-label="Next image">' + ICON.next + "</button>" +
      '<p class="agv-note" hidden>Image unavailable</p>' +
    "</div>" +
    '<div class="agv-strip"></div>';

  var titleEl = root.querySelector(".agv-title");
  var countEl = root.querySelector(".agv-count");
  var stageEl = root.querySelector(".agv-stage");
  var imgEl = root.querySelector(".agv-img");
  var noteEl = root.querySelector(".agv-note");
  var stripEl = root.querySelector(".agv-strip");
  var prevBtn = root.querySelector(".agv-prev");
  var nextBtn = root.querySelector(".agv-next");
  var closeBtn = root.querySelector(".agv-close");

  var imgs = [];
  var index = 0;
  var isOpen = false;
  var opener = null;
  var bodyOverflow = "";
  var htmlOverflow = "";
  var drag = null;
  var swipedAt = 0;

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function normalize(src, gallery) {
    var list = [];
    var seen = {};
    if (Object.prototype.toString.call(gallery) === "[object Array]") {
      for (var i = 0; i < gallery.length; i++) {
        var v = gallery[i];
        if (typeof v !== "string" || !v || seen[v]) continue;
        seen[v] = 1;
        list.push(v);
      }
    }
    if (typeof src === "string" && src) {
      var at = list.indexOf(src);
      if (at === -1) {
        list.unshift(src);
        return { list: list, index: 0 };
      }
      return { list: list, index: at };
    }
    return { list: list, index: 0 };
  }

  function preload(i) {
    var src = imgs[i];
    if (!src) return;
    var pre = new Image();
    pre.src = src;
  }

  function paint() {
    var total = imgs.length;
    var src = imgs[index];
    imgEl.classList.remove("is-loaded");
    imgEl.classList.remove("is-dragging");
    imgEl.style.transform = "";
    noteEl.hidden = true;
    imgEl.alt = (titleEl.textContent ? titleEl.textContent + " — " : "") +
      "image " + (index + 1) + " of " + total;
    imgEl.onload = function () {
      imgEl.classList.add("is-loaded");
    };
    imgEl.onerror = function () {
      noteEl.hidden = false;
    };
    imgEl.src = src;
    if (imgEl.complete && imgEl.naturalWidth) imgEl.classList.add("is-loaded");

    countEl.innerHTML = "<b>" + pad(index + 1) + "</b> / " + pad(total);
    var thumbs = stripEl.children;
    for (var i = 0; i < thumbs.length; i++) {
      thumbs[i].setAttribute("aria-current", i === index ? "true" : "false");
    }
    var active = thumbs[index];
    if (active) {
      var left = active.offsetLeft;
      var right = left + active.offsetWidth;
      if (left < stripEl.scrollLeft) stripEl.scrollLeft = left - 8;
      else if (right > stripEl.scrollLeft + stripEl.clientWidth) {
        stripEl.scrollLeft = right - stripEl.clientWidth + 8;
      }
    }
    preload(index + 1);
    preload(index - 1);
  }

  function step(delta) {
    if (!isOpen || imgs.length < 2) return;
    index = (index + delta + imgs.length) % imgs.length;
    paint();
  }

  function onKey(e) {
    if (!isOpen) return;
    var k = e.key;
    if (k === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (k === "ArrowRight" || k === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
      step(1);
    } else if (k === "ArrowLeft" || k === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      step(-1);
    } else if (k === "Home") {
      e.preventDefault();
      index = 0;
      paint();
    } else if (k === "End") {
      e.preventDefault();
      index = imgs.length - 1;
      paint();
    } else if (k === "Tab") {
      var focusables = [closeBtn, prevBtn, nextBtn];
      var current = focusables.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey
        ? (current <= 0 ? focusables.length - 1 : current - 1)
        : (current === -1 || current === focusables.length - 1 ? 0 : current + 1);
      focusables[next].focus();
    }
  }

  function open(src, gallery, title) {
    var norm = normalize(src, gallery);
    if (!norm.list.length) return;
    imgs = norm.list;
    index = norm.index < 0 ? 0 : norm.index;
    titleEl.textContent = typeof title === "string" ? title : "";
    root.setAttribute("aria-label", title ? "Image viewer: " + title : "Project image viewer");
    root.classList.toggle("is-single", imgs.length < 2);

    stripEl.innerHTML = "";
    for (var i = 0; i < imgs.length; i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "agv-thumb";
      b.setAttribute("aria-label", "Image " + (i + 1) + " of " + imgs.length);
      b.dataset.i = String(i);
      var t = document.createElement("img");
      t.src = imgs[i];
      t.alt = "";
      t.loading = "lazy";
      b.appendChild(t);
      stripEl.appendChild(b);
    }

    if (!root.parentNode) document.body.appendChild(root);
    if (!isOpen) {
      opener = document.activeElement;
      bodyOverflow = document.body.style.overflow;
      htmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    }
    root.hidden = false;
    paint();
    isOpen = true;
    document.addEventListener("keydown", onKey, true);
    // let the browser apply the display change before fading in
    requestAnimationFrame(function () {
      root.classList.add("is-open");
      root.focus({ preventScroll: true });
    });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    document.removeEventListener("keydown", onKey, true);
    root.classList.remove("is-open");
    document.body.style.overflow = bodyOverflow;
    document.documentElement.style.overflow = htmlOverflow;
    var finish = function () {
      if (isOpen) return;
      root.hidden = true;
      imgEl.removeAttribute("src");
    };
    window.setTimeout(finish, 200);
    if (opener && opener.focus && document.contains(opener)) {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  }

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", function () {
    step(-1);
  });
  nextBtn.addEventListener("click", function () {
    step(1);
  });

  stripEl.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".agv-thumb") : null;
    if (!b) return;
    var i = parseInt(b.dataset.i, 10);
    if (!isNaN(i) && i !== index) {
      index = i;
      paint();
    }
  });

  stageEl.addEventListener("click", function (e) {
    if (Date.now() - swipedAt < 350) return;
    var bar = root.querySelector(".agv-top");
    if (bar && e.clientY <= bar.getBoundingClientRect().height) return;
    if (e.target === stageEl) close();
  });

  stageEl.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target !== stageEl && e.target !== imgEl) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, active: true, decided: false, id: e.pointerId };
    imgEl.classList.add("is-dragging");
  });

  stageEl.addEventListener("pointermove", function (e) {
    if (!drag || !drag.active || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x;
    var dy = e.clientY - drag.y;
    if (!drag.decided) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.active = false;
        imgEl.classList.remove("is-dragging");
        imgEl.style.transform = "";
        return;
      }
      drag.decided = true;
      if (stageEl.setPointerCapture) {
        try {
          stageEl.setPointerCapture(drag.id);
        } catch (err) {}
      }
    }
    drag.dx = dx;
    imgEl.style.transform = "translateX(" + dx * 0.6 + "px)";
    imgEl.style.opacity = String(Math.max(0.45, 1 - Math.abs(dx) / (stageEl.clientWidth || 600)));
  });

  function endDrag(e) {
    if (!drag || !drag.active || e.pointerId !== drag.id) {
      drag = null;
      return;
    }
    var dx = drag.dx;
    var moved = drag.decided;
    var threshold = Math.min(90, (stageEl.clientWidth || 600) * 0.16);
    drag = null;
    imgEl.classList.remove("is-dragging");
    imgEl.style.opacity = "";
    if (moved && Math.abs(dx) > threshold) {
      swipedAt = Date.now();
      imgEl.style.transform = "translateX(" + (dx < 0 ? -40 : 40) + "px)";
      imgEl.style.opacity = "0";
      window.setTimeout(function () {
        step(dx < 0 ? 1 : -1);
        imgEl.style.transform = "";
        imgEl.style.opacity = "";
      }, 90);
    } else {
      imgEl.style.transform = "";
    }
  }

  stageEl.addEventListener("pointerup", endDrag);
  stageEl.addEventListener("pointercancel", endDrag);

  window.AG_GALLERY = { open: open, close: close, next: function () { step(1); }, prev: function () { step(-1); } };
})();
