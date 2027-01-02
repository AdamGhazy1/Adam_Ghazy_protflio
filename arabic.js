/* سطر عربي واحد في قسم About + نص عربي في alt صور المشاريع.
   النصوص نفسها في content-ar.js — عدّل هناك. */
(function () {
  var AR_ABOUT = "مصمم جرافيك في الإسكندرية، أعمل على الهوية البصرية وحملات السوشيال ميديا وتصميم البوسترات والفوتومانيبيوليشن، وأدرس الفنون الرقمية بكلية التربية النوعية جامعة كفر الشيخ.";

  function addLine() {
    var about = document.getElementById("about");
    if (!about) return false;
    if (about.querySelector("[data-ar-line]")) return true;
    var ps = about.querySelectorAll("p");
    var target = null;
    for (var i = 0; i < ps.length; i++) {
      if ((ps[i].className || "").indexOf("leading-relaxed") > -1) target = ps[i];
    }
    if (!target) target = ps[ps.length - 1];
    if (!target) return false;
    var el = document.createElement("p");
    el.setAttribute("data-ar-line", "1");
    el.setAttribute("lang", "ar");
    el.setAttribute("dir", "rtl");
    el.className = "mt-5 max-w-xl leading-relaxed text-[var(--silver)]";
    el.setAttribute("style", "font-family:'Segoe UI',Tahoma,'Noto Naskh Arabic',sans-serif;font-size:15px;line-height:1.95;text-align:right");
    el.textContent = AR_ABOUT;
    target.parentNode.insertBefore(el, target.nextSibling);
    return true;
  }

  function arabicAlts() {
    var P = window.PROJECTS || [], A = window.PROJECTS_AR || {};
    var map = {};
    for (var i = 0; i < P.length; i++) {
      if (P[i] && P[i].img && A[P[i].img]) map[P[i].img] = A[P[i].img].t;
    }
    var imgs = document.images;
    for (var j = 0; j < imgs.length; j++) {
      var im = imgs[j], src = im.getAttribute("src") || "";
      for (var k in map) {
        if (src.indexOf(k) > -1 && im.alt.indexOf(map[k]) === -1) {
          im.alt = im.alt ? im.alt + " — " + map[k] : map[k];
        }
      }
    }
  }

  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var ok = addLine();
    if (ok) {
      arabicAlts();
      setTimeout(arabicAlts, 1200);
    }
    if ((ok && tries > 8) || tries > 80) clearInterval(timer);
  }, 250);
})();
