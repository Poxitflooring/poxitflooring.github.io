/* Poxit Flooring site script. Settings you can change are at the top. */
var POXIT = {
  // Google Analytics 4: paste your Measurement ID (looks like G-ABC123XYZ) between the quotes
  GA_ID: "",
  // Free confirmation emails: paste your Google Apps Script web app URL between the quotes (see README)
  AUTORESPONDER_URL: "",
  // Elfsight Google reviews widget
  ELFSIGHT_ID: "4a4c0d4c-58d3-4bc1-9194-c1d2b0ba8d8f",
  FORM_URL: "https://formspree.io/f/xkoegkka"
};

(function () {
  "use strict";
  var d = document;

  // Footer year
  var y = new Date().getFullYear();
  d.querySelectorAll(".yr").forEach(function (e) { e.textContent = y; });

  // ---------- Tracking ----------
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  if (POXIT.GA_ID) {
    var s = d.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + POXIT.GA_ID;
    d.head.appendChild(s);
    gtag("js", new Date()); gtag("config", POXIT.GA_ID);
  }
  function track(name, params) { if (POXIT.GA_ID) { window.gtag("event", name, params || {}); } }
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (h.indexOf("tel:") === 0) track("call_click", { link_url: h, page_path: location.pathname });
    else if (h.indexOf("sms:") === 0) track("text_click", { link_url: h, page_path: location.pathname });
  });

  // ---------- Reviews widget (loads when you scroll near it, falls back to rating) ----------
  var rw = d.getElementById("reviews-widget");
  if (rw) {
    var fb = d.getElementById("reviews-fallback");
    var started = false;
    var start = function () {
      if (started) return; started = true;
      var holder = d.createElement("div");
      holder.className = "elfsight-app-" + POXIT.ELFSIGHT_ID;
      holder.setAttribute("data-elfsight-app-lazy", "");
      rw.appendChild(holder);
      var sc = d.createElement("script");
      sc.src = "https://elfsightcdn.com/platform.js"; sc.async = true;
      d.body.appendChild(sc);
      var tries = 0;
      var check = setInterval(function () {
        tries++;
        if (holder.offsetHeight > 120) { if (fb) fb.style.display = "none"; clearInterval(check); }
        if (tries > 20) { clearInterval(check); if (holder.offsetHeight <= 120) rw.style.display = "none"; }
      }, 500);
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { start(); io.disconnect(); } }, { rootMargin: "400px" });
      io.observe(rw);
    } else { start(); }
  }

  // ---------- Ballpark calculator (shows a total range only, never rates) ----------
  var CALC = {
    epoxy:    { rate: 65, high: 140, min: 1800, spread: 1, presets: true, quote: "Epoxy flake floor" },
    grind:    { rate: 85, min: 450, spread: 1.41, quote: "Grind and seal" },
    sealing:  { rate: 20, high: 35, min: 300, spread: 1.1, quote: "Tinted or clear sealing" },
    pressure: { pressure: true, min: 250, spread: 1.25, quote: "Pressure cleaning" },
    metallic: { inspect: true, quote: "Metallic epoxy", msg: "Every metallic floor is one of a kind, so Dom prices it on site." },
    repairs:  { inspect: true, quote: "Concrete or crack repairs", msg: "Repairs depend on what we find, so Dom prices them on site." }
  };
  function up10(n) { return Math.ceil(n / 10) * 10; }
  function money(n) { return "$" + n.toLocaleString("en-AU"); }
  var calc = d.getElementById("calc");
  if (calc) {
    var $ = function (id) { return d.getElementById(id); };
    var svcSel = $("c-service"), area = $("c-area");
    if (calc.dataset.default && CALC[calc.dataset.default]) svcSel.value = calc.dataset.default;
    var run = function () {
      var k = svcSel.value, s = CALC[k], a = Math.max(0, parseFloat(area.value) || 0);
      $("c-size-wrap").style.display = s.inspect ? "none" : "";
      $("c-presets").style.display = s.presets ? "" : "none";
      var q = new URLSearchParams({ service: k });
      if (s.inspect) {
        $("c-lead").textContent = s.msg;
        $("c-out").textContent = "Quoted on inspection";
        $("c-gst").textContent = "";
      } else {
        var lo, hi;
        if (s.pressure) { lo = a <= 100 ? a * 8 : 800 + (a - 100) * 6; lo = Math.max(lo, s.min); hi = lo * s.spread; }
        else { lo = Math.max(a * s.rate, s.min); hi = Math.max(a * (s.high || s.rate), s.min) * s.spread; }
        lo = up10(lo * 1.1); hi = up10(hi * 1.1);
        var garage = s.presets && a >= 30 && a <= 45;
        $("c-lead").textContent = garage ? "Most double garages land between" : "Ballpark for about " + a + " m²:";
        $("c-out").textContent = money(lo) + (garage ? " and " : " to ") + money(hi);
        $("c-gst").textContent = "including GST";
        q.set("area", String(a)); q.set("est", money(lo) + " to " + money(hi) + " incl GST");
      }
      var cf = $("c-form"); if (cf) cf.href = "/quote/?" + q.toString();
    };
    calc.addEventListener("input", function (e) {
      if (e.target.name === "preset") {
        if (e.target.value !== "custom") area.value = e.target.value; else area.focus();
      }
      if (e.target === area) {
        var c = calc.querySelector('input[name="preset"][value="custom"]'); if (c) c.checked = true;
      }
      run();
    });
    calc.addEventListener("change", run);
    run();
  }

  // ---------- Quote form ----------
  var form = d.getElementById("quote-form");
  if (form) {
    var steps = form.querySelectorAll(".qstep"), cur = 0;
    var show = function (i) {
      steps.forEach(function (s, n) { s.style.display = n === i ? "" : "none"; });
      cur = i;
      if (i > 0) { var t = form.getBoundingClientRect().top + window.scrollY - 90; window.scrollTo(0, t); }
    };
    var MAP = { epoxy: "Epoxy flake floor", flake: "Epoxy flake floor", quartz: "Quartz floor", metallic: "Metallic epoxy", grind: "Grind and seal", sealing: "Tinted or clear sealing", nextday: "Tinted or clear sealing", tinted: "Tinted or clear sealing", pressure: "Pressure cleaning", repairs: "Concrete or crack repairs", crack: "Concrete or crack repairs" };
    var p = new URLSearchParams(location.search);
    if (p.get("service") && MAP[p.get("service")]) {
      var r = form.querySelector('input[name="service"][value="' + MAP[p.get("service")] + '"]'); if (r) r.checked = true;
    }
    if (p.get("area")) d.getElementById("q-area").value = p.get("area");
    if (p.get("est")) d.getElementById("q-est").value = p.get("est");

    var err = function (n, msg) { var e = form.querySelector('[data-err="' + n + '"]'); if (e) e.textContent = msg || ""; };
    var valid = function (i) {
      if (i === 1) {
        if (!d.getElementById("q-suburb").value.trim()) { err(2, "Please add your suburb."); d.getElementById("q-suburb").focus(); return false; }
        err(2); return true;
      }
      if (i === 3) {
        var nm = d.getElementById("q-name").value.trim(), ph = d.getElementById("q-phone").value.trim(), em = d.getElementById("q-email").value.trim();
        if (!nm) { err(4, "Please add your name."); d.getElementById("q-name").focus(); return false; }
        if (!ph && !em) { err(4, "Please add a phone number or an email so we can reply."); d.getElementById("q-phone").focus(); return false; }
        if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err(4, "That email doesn't look right. Please check it."); d.getElementById("q-email").focus(); return false; }
        err(4); return true;
      }
      return true;
    };
    form.addEventListener("click", function (e) {
      if (e.target.classList.contains("next")) { if (valid(cur)) show(cur + 1); }
      if (e.target.classList.contains("back")) show(cur - 1);
    });
    show(0);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!valid(3)) return;
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = "Sending...";
      var fd = new FormData(form);
      var em = (fd.get("email") || "").trim();
      if (em) fd.set("_replyto", em);
      fetch(POXIT.FORM_URL, { method: "POST", body: fd, headers: { Accept: "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error("send failed");
          track("generate_lead", { form: "quote", service: fd.get("service") || "" });
          if (POXIT.AUTORESPONDER_URL && em) {
            var b = new URLSearchParams({ name: fd.get("name") || "", email: em });
            try { fetch(POXIT.AUTORESPONDER_URL, { method: "POST", mode: "no-cors", body: b }); } catch (x) {}
          }
          setTimeout(function () { location.href = "/thank-you/"; }, 400);
        })
        .catch(function () {
          btn.disabled = false; btn.textContent = "Send my quote request";
          err(4, "Sorry, that didn't send. Please call Dom on 0478 495 995 or try again.");
        });
    });
  }
})();
