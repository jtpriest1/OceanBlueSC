/* Ocean Blue Strategy Consulting: progressive enhancements (vanilla JS, no dependencies).
   Everything here is optional. Every page, link and the contact form still work if this file fails to load.
   IMPORTANT: when this file changes, bump the ?v= value in every page's <script> tag. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  /* ---------- Header state, scroll progress, back-to-top ---------- */
  var header = document.querySelector(".site-header");
  var progress = document.querySelector(".scroll-progress span");
  var toTop = document.querySelector(".to-top");
  if (toTop) toTop.hidden = false;

  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset || root.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (progress) {
      var max = root.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    }
    if (toTop) toTop.classList.toggle("is-visible", y > 700);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  function focusTop() {
    var target = document.getElementById("top");
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      focusTop();
    });
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var toggleLabel = toggle && toggle.querySelector(".nav-toggle-label");

  if (toggle && nav && header) {
    var desktop = window.matchMedia("(min-width: 940px)");

    var isOpen = function () { return toggle.getAttribute("aria-expanded") === "true"; };

    var setOpen = function (open, returnFocus) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      root.classList.toggle("menu-open", open);
      if (toggleLabel) toggleLabel.textContent = open ? "Close" : "Menu";
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      } else if (returnFocus) {
        toggle.focus();
      }
    };

    toggle.addEventListener("click", function () { setOpen(!isOpen(), false); });

    // Keyboard: Escape closes; Tab stays inside the header while the menu is open
    document.addEventListener("keydown", function (event) {
      if (!isOpen()) return;
      if (event.key === "Escape") { setOpen(false, true); return; }
      if (event.key !== "Tab") return;
      var focusables = Array.prototype.filter.call(
        header.querySelectorAll("a[href], button:not([disabled])"),
        function (el) { return el.offsetParent !== null; }
      );
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });

    // Following a link (or tapping the empty panel area) closes the menu
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a") || event.target === nav) setOpen(false, false);
    });

    var onChange = function (mq) { if (mq.matches && isOpen()) setOpen(false, false); };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* ---------- Same-page anchors: smooth scroll + move focus for keyboard/screen-reader users ---------- */
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href").slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    } else {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    if (history.pushState) history.pushState(null, "", "#" + id);
  });

  /* ---------- Scroll reveal (only content that starts below the fold; nothing visible ever flashes) ---------- */
  if (!reduceMotion && hasIO) {
    var viewH = window.innerHeight || root.clientHeight;
    var revealItems = [];

    Array.prototype.forEach.call(document.querySelectorAll("[data-reveal]"), function (el) {
      revealItems.push({ el: el, i: 0 });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-stagger]"), function (list) {
      Array.prototype.forEach.call(list.children, function (child, index) {
        revealItems.push({ el: child, i: index % 4 });
      });
    });

    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add("is-visible");
        revealer.unobserve(el);
        // Once revealed, hand control back to the element's own hover transitions
        var delay = parseInt(el.style.getPropertyValue("--i") || "0", 10) * 80;
        window.setTimeout(function () {
          el.classList.remove("reveal", "is-visible");
          el.style.removeProperty("--i");
        }, 900 + delay);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    revealItems.forEach(function (item) {
      if (item.el.getBoundingClientRect().top > viewH) {
        if (item.i) item.el.style.setProperty("--i", item.i);
        item.el.classList.add("reveal");
        revealer.observe(item.el);
      }
    });
  }

  /* ---------- Count-up numbers (the final value is in the HTML, so no-JS shows it too) ---------- */
  if (!reduceMotion && hasIO) {
    var counters = document.querySelectorAll("[data-count]");
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        counterObserver.unobserve(el);
        var end = parseInt(el.getAttribute("data-count"), 10);
        var start = null, duration = 1300;
        var step = function (ts) {
          if (start === null) start = ts;
          var t = Math.min(1, (ts - start) / duration);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = String(Math.round(end * eased));
          if (t < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(counters, function (el) {
      el.textContent = "0";
      counterObserver.observe(el);
    });
  }

  /* ---------- 8-stage timeline: draw the line and light up each stage ---------- */
  if (!reduceMotion && hasIO) {
    var timelineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var wrap = entry.target;
        timelineObserver.unobserve(wrap);
        wrap.classList.add("is-active");
        window.setTimeout(function () { wrap.classList.add("is-done"); }, 2400);
      });
    }, { threshold: 0.3 });
    Array.prototype.forEach.call(document.querySelectorAll("[data-timeline]"), function (wrap) {
      wrap.classList.add("animate");
      timelineObserver.observe(wrap);
    });
  }

  /* ---------- Services sub-navigation: highlight the section in view ---------- */
  var subnavLinks = document.querySelectorAll('.subnav a[href^="#"]');
  if (subnavLinks.length && hasIO) {
    var scroller = document.querySelector(".subnav-list");
    var linkFor = {};
    var sections = [];
    Array.prototype.forEach.call(subnavLinks, function (link) {
      var section = document.getElementById(link.getAttribute("href").slice(1));
      if (section) { linkFor[section.id] = link; sections.push(section); }
    });

    var setActive = function (id) {
      Array.prototype.forEach.call(subnavLinks, function (link) {
        var active = link === linkFor[id];
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "true");
          if (scroller && scroller.scrollWidth > scroller.clientWidth) {
            scroller.scrollTo({ left: link.offsetLeft - (scroller.clientWidth - link.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
          }
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (section) { spy.observe(section); });
  }

  /* ---------- Contact form: inline validation, progress, double-submit guard ----------
     Native validation (required, type=email) stays in the markup as the no-JS fallback.
     With JS we show friendlier inline messages, then let the form POST normally to Web3Forms,
     which redirects to thanks.html. */
  var form = document.getElementById("contact-form");

  if (form) {
    form.setAttribute("novalidate", "");
    var status = document.getElementById("form-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn && submitBtn.querySelector(".btn-label");
    var fields = Array.prototype.slice.call(form.querySelectorAll(".form-field input, .form-field textarea"));
    var requiredFields = fields.filter(function (f) { return f.required; });
    var progressEl = form.querySelector(".form-progress");
    var progressBar = form.querySelector(".form-progress-bar span");
    var progressText = form.querySelector(".form-progress-text");

    var messageFor = function (input) {
      var v = input.validity;
      var label = input.getAttribute("data-label") || "This field";
      if (v.valueMissing) return label + " is required.";
      if (v.typeMismatch && input.type === "email") return "Please enter a valid email address, like name@company.com.";
      if (!v.valid) return "Please check " + label.toLowerCase() + ".";
      return "";
    };

    // show = true displays errors; false only refreshes the "valid" tick
    var validate = function (input, show) {
      var wrapper = input.closest(".form-field");
      var error = wrapper && wrapper.querySelector(".field-error");
      if (input.type !== "email" && input.value && !input.value.trim()) input.value = ""; // whitespace-only counts as empty
      var msg = messageFor(input);
      if (wrapper) {
        wrapper.classList.toggle("is-valid", !msg && input.value.trim() !== "" && input.tagName !== "TEXTAREA");
        if (show || wrapper.classList.contains("has-error")) {
          wrapper.classList.toggle("has-error", !!msg);
          if (error) error.textContent = msg;
          if (msg) input.setAttribute("aria-invalid", "true");
          else input.removeAttribute("aria-invalid");
        }
      }
      return !msg;
    };

    var updateProgress = function () {
      if (!progressEl) return;
      var done = requiredFields.filter(function (f) { return f.validity.valid && f.value.trim() !== ""; }).length;
      var total = requiredFields.length;
      if (progressBar) progressBar.style.width = (total ? (done / total) * 100 : 0) + "%";
      if (progressText) progressText.textContent = done === total ? "Ready to send" : done + " of " + total + " required";
      progressEl.classList.toggle("is-complete", done === total);
    };

    fields.forEach(function (input) {
      input.addEventListener("blur", function () {
        validate(input, input.value !== "" || input.getAttribute("aria-invalid") === "true");
        updateProgress();
      });
      input.addEventListener("input", function () {
        validate(input, false);
        updateProgress();
      });
    });
    updateProgress();

    form.addEventListener("submit", function (event) {
      var firstInvalid = null;
      fields.forEach(function (input) {
        if (!validate(input, true) && !firstInvalid) firstInvalid = input;
      });
      updateProgress();

      if (firstInvalid) {
        event.preventDefault();
        if (status) status.textContent = "Please correct the highlighted fields and try again.";
        firstInvalid.focus();
        return;
      }

      if (status) status.textContent = "";
      if (submitBtn) {
        // Prevent double submissions while the POST is in flight
        submitBtn.disabled = true;
        submitBtn.setAttribute("aria-busy", "true");
        submitBtn.classList.add("is-loading");
        if (submitLabel) submitLabel.textContent = "Sending…";
      }
    });

    // If the visitor comes back with the browser's Back button, re-enable the button (bfcache)
    window.addEventListener("pageshow", function () {
      if (submitBtn && submitBtn.disabled) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute("aria-busy");
        submitBtn.classList.remove("is-loading");
        if (submitLabel) submitLabel.textContent = "Submit";
      }
    });
  }
})();
