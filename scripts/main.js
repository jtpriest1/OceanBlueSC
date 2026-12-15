/* Ocean Blue Strategy Consulting: progressive enhancements (vanilla JS, no deps).
   Everything here is optional: every page and the contact form still work if this file fails to load. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile navigation toggle ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    var desktop = window.matchMedia("(min-width: 860px)");

    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Escape closes the menu and returns focus to the toggle
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    // Clicking outside the header closes the menu
    document.addEventListener("click", function (event) {
      if (toggle.getAttribute("aria-expanded") === "true" && !event.target.closest(".site-header")) {
        setOpen(false);
      }
    });

    // Following an in-page link closes the menu
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    // Reset when resizing up to the desktop layout
    var onChange = function (mq) { if (mq.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* ---------- Same-page anchor links: move focus to the target for keyboard/screen-reader users ---------- */
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href").slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    if (history.pushState) history.pushState(null, "", "#" + id);
  });

  /* ---------- Contact form: friendlier inline validation ----------
     Native HTML validation stays in the markup (required, type=email) as the no-JS fallback.
     With JS we show inline messages instead, then let the form submit normally (a regular
     POST to Web3Forms, which redirects to thanks.html). */
  var form = document.getElementById("contact-form");

  if (form) {
    form.setAttribute("novalidate", "");
    var status = document.getElementById("form-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    var fields = Array.prototype.slice.call(form.querySelectorAll(".form-field input, .form-field textarea"));

    var messageFor = function (input) {
      var v = input.validity;
      var label = (input.getAttribute("data-label") || "This field");
      if (v.valueMissing) return label + " is required.";
      if (v.typeMismatch && input.type === "email") return "Please enter a valid email address, like name@company.com.";
      if (!v.valid) return "Please check " + label.toLowerCase() + ".";
      return "";
    };

    var validate = function (input) {
      var wrapper = input.closest(".form-field");
      var error = wrapper && wrapper.querySelector(".field-error");
      if (input.type !== "email" && input.value && !input.value.trim()) input.value = ""; // whitespace-only counts as empty
      var msg = messageFor(input);
      if (wrapper) wrapper.classList.toggle("has-error", !!msg);
      if (error) error.textContent = msg;
      if (msg) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      return !msg;
    };

    fields.forEach(function (input) {
      // Validate on leaving a field, then live once the field has shown an error
      input.addEventListener("blur", function () {
        if (input.value !== "" || input.getAttribute("aria-invalid") === "true") validate(input);
      });
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") validate(input);
      });
    });

    form.addEventListener("submit", function (event) {
      var firstInvalid = null;
      fields.forEach(function (input) {
        if (!validate(input) && !firstInvalid) firstInvalid = input;
      });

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
        submitBtn.firstChild.nodeValue = "Sending… ";
      }
    });

    // If the user returns via the back button, re-enable the button (bfcache)
    window.addEventListener("pageshow", function () {
      if (submitBtn && submitBtn.disabled) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute("aria-busy");
        submitBtn.firstChild.nodeValue = "Submit ";
      }
    });
  }

  /* ---------- Subtle reveal-on-scroll (skipped entirely for reduced motion) ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var items = document.querySelectorAll("[data-reveal]");
    var viewH = window.innerHeight || document.documentElement.clientHeight;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    Array.prototype.forEach.call(items, function (el) {
      // Only animate content that starts below the fold, so nothing visible ever flashes
      if (el.getBoundingClientRect().top > viewH) {
        el.classList.add("reveal");
        observer.observe(el);
      }
    });
  }
})();
