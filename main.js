/* Page behavior. Business details live in settings.js, not here. */
(function () {
  "use strict";
  var S = window.SITE;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DEFAULT_NAME = "Ironwood Design & Build", DEFAULT_SHORT = "Ironwood";

  /* ---------- Fill in business details ---------- */
  var digits = S.phone.replace(/\D/g, "");
  $$("[data-site]").forEach(function (el) { if (S[el.dataset.site]) el.textContent = S[el.dataset.site]; });
  $$("[data-tel]").forEach(function (el) { el.href = "tel:+" + (digits.length === 10 ? "1" + digits : digits); });
  $$("[data-mail]").forEach(function (el) { el.href = "mailto:" + S.email; });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$("[data-owner]").forEach(function (el) { el.textContent = S.demo ? S.agency : S.name; });
  $$("[data-demo]").forEach(function (el) { el.hidden = !S.demo; });
  if (S.name !== DEFAULT_NAME) {
    var swap = function (t) { return t.split(DEFAULT_NAME).join(S.name).split(DEFAULT_SHORT).join(S.short); };
    document.title = swap(document.title);
    $$('meta[name="description"], meta[property="og:title"], meta[property="og:description"]').forEach(function (m) { m.content = swap(m.content); });
  }
  if (!S.demo) {
    var robots = $('meta[name="robots"]');
    if (robots) robots.remove();
    $$("meta[content]").forEach(function (m) { m.content = m.content.replace(/ A fictional concept by .*$/, ""); });
  }

  /* ---------- Header and menu ---------- */
  var head = $(".head"), menu = $(".menu-btn");
  var onScroll = function () { head.classList.toggle("solid", window.scrollY > 60); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  var setMenu = function (open) {
    head.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.documentElement.style.overflow = open ? "hidden" : "";
  };
  menu.addEventListener("click", function () { setMenu(!head.classList.contains("open")); });
  document.addEventListener("keydown", function (e) {
    if (!head.classList.contains("open")) return;
    if (e.key === "Escape") { setMenu(false); menu.focus(); }
    if (e.key === "Tab") {
      var stops = $$("a, button", head).filter(function (el) { return el.offsetParent !== null; });
      var first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $$(".nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  window.matchMedia("(min-width: 62.01rem)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });

  /* ---------- Reveal images and text as they arrive ---------- */
  var arriving = $$(".rv, .fd");
  if (!calm && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    arriving.forEach(function (el) { io.observe(el); });
    /* Fallback: anything on screen that somehow hasn't been revealed is shown anyway. */
    var rescue = function () {
      arriving.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
      });
    };
    var waiting;
    window.addEventListener("load", function () { setTimeout(rescue, 1200); });
    window.addEventListener("scroll", function () { clearTimeout(waiting); waiting = setTimeout(rescue, 500); }, { passive: true });
    window.addEventListener("beforeprint", function () { arriving.forEach(function (el) { el.classList.add("in"); }); });
  } else {
    arriving.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Before and after ---------- */
  $$(".compare").forEach(function (box) {
    var range = $("input", box), was = $(".tag-was", box), now = $(".tag-now", box);
    var set = function () {
      var v = +range.value;
      box.style.setProperty("--pos", v + "%");
      was.style.opacity = v < 16 ? 0 : 1;
      now.style.opacity = v > 84 ? 0 : 1;
      range.setAttribute("aria-valuetext", v + " percent before, " + (100 - v) + " percent after");
    };
    range.addEventListener("input", set);
    set();
  });

  /* ---------- Portfolio filter ---------- */
  var folio = $("#folio");
  if (folio) {
    var works = $$(".work", folio), buttons = $$(".filters button"), count = $("#folio-count");
    /* Column, shape and drop for each position, so any filtered set still looks composed. */
    var PLAN = [
      ["1 / 9", "3 / 2", "0"], ["9 / -1", "4 / 5", "clamp(0rem, 9vw, 10rem)"],
      ["1 / 6", "4 / 5", "0"], ["6 / -1", "3 / 2", "clamp(0rem, 6vw, 7rem)"],
      ["1 / -1", "2 / 1", "0"],
      ["1 / 7", "3 / 2", "0"], ["7 / -1", "3 / 2", "clamp(0rem, 8vw, 9rem)"]
    ];
    var TWO = [["1 / 8", "3 / 2", "0"], ["8 / -1", "4 / 5", "clamp(0rem, 9vw, 10rem)"]];
    var place = function (kind) {
      var shown = works.filter(function (w) {
        var on = kind === "all" || w.dataset.kinds.split(" ").indexOf(kind) > -1;
        w.hidden = !on;
        return on;
      });
      shown.forEach(function (w, i) {
        var p = shown.length === 1 ? ["1 / 11", "3 / 2", "0"] : shown.length === 2 ? TWO[i] : PLAN[i % PLAN.length];
        w.style.setProperty("--col", p[0]); w.style.setProperty("--shape", p[1]); w.style.setProperty("--drop", p[2]);
      });
    };
    var choose = function (kind, quiet) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.kind === kind); });
      var n = works.filter(function (w) { return kind === "all" || w.dataset.kinds.split(" ").indexOf(kind) > -1; }).length;
      var go = function () {
        place(kind);
        $$(".rv", folio).forEach(function (el) { el.classList.add("in"); });
      };
      if (!quiet && !calm && document.startViewTransition) {
        var move = document.startViewTransition(go), ignore = function () {};
        /* A quick second click skips the first animation. That's expected, so it isn't an error. */
        move.ready.catch(ignore); move.finished.catch(ignore);
      } else go();
      var label = buttons.filter(function (b) { return b.dataset.kind === kind; })[0].dataset.label;
      if (!quiet) count.textContent = "Showing " + n + " of " + works.length + " concept projects: " + label + ".";
    };
    works.forEach(function (w, i) { w.style.viewTransitionName = "work-" + i; });
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        choose(b.dataset.kind);
        history.replaceState(null, "", b.dataset.kind === "all" ? location.pathname : "#" + b.dataset.kind);
      });
    });
    var start = location.hash.slice(1);
    if (buttons.some(function (b) { return b.dataset.kind === start; })) choose(start, true); else place("all");
  }

  /* ---------- Consultation form ---------- */
  var form = $("#consult");
  if (form) {
    var F = form.elements, box = $("#consult-box"), done = $("#consult-done"), sum = $("#consult-sum"), tried = false;
    var type = new URLSearchParams(location.search).get("type");
    if (type && $$("option", F.type).some(function (o) { return o.value === type; })) F.type.value = type;

    var rules = {
      fullname: function (v) { return v.length > 1 ? "" : "Enter your full name."; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter an email address in the format name@example.com."; },
      phone: function (v) { return v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length === 10 ? "" : "Enter a 10-digit phone number."; },
      location: function (v) { return v.length > 1 ? "" : "Enter the city or town where the home is."; },
      type: function (v) { return v ? "" : "Choose the type of renovation."; },
      budget: function (v) { return v ? "" : "Choose a budget range, or \"Not sure yet\"."; },
      timeline: function (v) { return v ? "" : "Choose a timeline, or \"No fixed date\"."; },
      description: function (v) { return v.length >= 20 ? "" : "Tell us a little more about the project (at least 20 characters)."; }
    };
    var names = Object.keys(rules);
    var check = function (n) {
      var el = F[n], msg = rules[n](el.value.trim()), id = el.id + "-error", err = document.getElementById(id);
      if (msg) {
        if (!err) { err = document.createElement("span"); err.id = id; err.className = "error"; el.parentNode.appendChild(err); }
        err.textContent = msg;
        el.setAttribute("aria-invalid", "true");
        el.setAttribute("aria-describedby", id);
      } else {
        if (err) err.remove();
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
      }
      if (!sum.hidden && !$(".error", form)) sum.hidden = true;
      return !msg;
    };
    names.forEach(function (n) {
      F[n].addEventListener("blur", function () { if (tried || F[n].value.trim()) check(n); });
      F[n].addEventListener("input", function () { if (F[n].getAttribute("aria-invalid")) check(n); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      tried = true;
      var bad = names.filter(function (n) { return !check(n); });
      if (bad.length) {
        sum.textContent = bad.length === 1 ? "One field needs attention." : bad.length + " fields need attention.";
        sum.hidden = false;
        F[bad[0]].focus();
        return;
      }
      var dl = $("dl", done);
      dl.innerHTML = "";
      names.forEach(function (n) {
        var row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"), el = F[n];
        dt.textContent = $('label[for="' + el.id + '"]').textContent;
        dd.textContent = el.tagName === "SELECT" ? el.options[el.selectedIndex].text : el.value.trim();
        row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
      });
      box.hidden = true; done.hidden = false;
      $("h2", done).focus({ preventScroll: true });
      $(".desk").scrollIntoView({ block: "start" });
    });
    $("#consult-again").addEventListener("click", function () {
      form.reset(); tried = false;
      names.forEach(function (n) {
        var err = document.getElementById(F[n].id + "-error");
        if (err) err.remove();
        F[n].removeAttribute("aria-invalid"); F[n].removeAttribute("aria-describedby");
      });
      sum.hidden = true; done.hidden = true; box.hidden = false;
      F.fullname.focus();
    });
  }
})();
