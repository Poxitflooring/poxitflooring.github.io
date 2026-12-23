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

  // ---------- Google reviews widget (Elfsight) ----------
  // Home page: short carousel in the hero. It loads on the first touch, scroll, key or mouse move,
  // or 5 seconds after the page has finished, and a rating card holds its place until it is ready.
  // Other pages: the full widget, loaded when you scroll near it.
  var rw = d.getElementById("reviews-widget");
  if (rw) {
    var fb = d.getElementById("reviews-fallback");
    var compact = (" " + rw.className + " ").indexOf(" hrv-w ") > -1;
    // The widget draws inside an open shadow root, so the short layout is a style tag added to that root.
    var COMPACT_CSS = ".es-widget-title-container{display:none!important}.es-widget-background-wrapper{padding:0!important}.es-background-base{background:transparent!important;border-radius:0!important}.es-header-component-top{margin-bottom:14px!important}.es-header-container{flex-direction:row!important;justify-content:flex-start!important;align-items:center!important;padding:0!important;gap:12px!important;background:transparent!important;border-radius:0!important}.es-header-write-review-button-container{display:none!important}.es-header-rating .es-rating-value{font-size:24px!important;line-height:28px!important}.es-header-rating .es-rating-item{width:20px!important;height:20px!important}.es-header-info .es-icon-container{width:24px!important;height:24px!important}.es-review-background-container{padding:16px 18px 14px!important;height:198px!important;box-sizing:border-box!important;overflow:hidden!important}.es-review-author-block-container{margin-bottom:10px!important}.es-review-align-container{margin-left:0!important}.es-reviews-images-container{display:none!important}.es-carousel-container{gap:10px!important}.swiper-autoheight .swiper-wrapper{height:199px!important}";
    var started = false;
    var start = function () {
      if (started) return; started = true;
      var holder = d.createElement("div");
      holder.className = "elfsight-app-" + POXIT.ELFSIGHT_ID;
      rw.appendChild(holder);
      var sc = d.createElement("script");
      sc.src = "https://elfsightcdn.com/platform.js"; sc.async = true;
      d.body.appendChild(sc);
      var tries = 0, styled = 0;
      var check = setInterval(function () {
        tries++;
        var h = holder.offsetHeight;
        if (!compact) {
          if (h > 120) { if (fb) fb.style.display = "none"; clearInterval(check); }
          else if (tries > 240) { clearInterval(check); rw.style.display = "none"; }
          return;
        }
        if (!styled) {
          var root = holder.firstElementChild, sr = root && root.shadowRoot;
          if (sr && sr.querySelector(".es-review-container")) {
            var st = d.createElement("style");
            st.textContent = COMPACT_CSS;
            sr.appendChild(st);
            styled = tries;
            try { window.dispatchEvent(new Event("resize")); } catch (e) {}
          }
        } else if (h > 150 && h < 300) {
          rw.parentNode.className += " on";
          clearInterval(check);
          return;
        }
        // Never arrived, or did not come out short: keep the rating card, hide the widget
        if (tries > 240 || (styled && tries - styled > 24)) { clearInterval(check); rw.style.display = "none"; }
      }, 250);
    };
    if (compact) {
      var evs = ["scroll", "touchstart", "pointerdown", "mousemove", "keydown"];
      var fired = false;
      // Runs fn once the page itself has finished loading, so the widget never competes with it
      var whenLoaded = function (fn) {
        if (d.readyState === "complete") { fn(); return; }
        var t = setInterval(function () { if (d.readyState === "complete") { clearInterval(t); fn(); } }, 200);
      };
      var kick = function () {
        if (fired) return; fired = true;
        evs.forEach(function (ev) { window.removeEventListener(ev, kick); });
        whenLoaded(start);
      };
      evs.forEach(function (ev) { window.addEventListener(ev, kick, { passive: true }); });
      whenLoaded(function () { setTimeout(kick, 5000); });
    } else if ("IntersectionObserver" in window) {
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
