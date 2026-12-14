(function () {
  var header = document.querySelector(".site-header");
  var services = document.querySelector(".services");
  var servicesBtn = document.querySelector("[data-services-toggle]");
  var nav = document.getElementById("site-nav");
  var navToggle = document.querySelector("[data-nav-toggle]");
  var banner = document.getElementById("season-banner");
  var dismiss = document.getElementById("dismiss-banner");
  var canHover = window.matchMedia("(hover: hover) and (min-width: 900px)").matches;

  function setServices(open) {
    if (!servicesBtn || !services) return;
    servicesBtn.setAttribute("aria-expanded", open ? "true" : "false");
    services.classList.toggle("is-open", open);
  }

  function setNav(open) {
    if (!navToggle || !nav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
  }

  if (servicesBtn) {
    servicesBtn.addEventListener("click", function () {
      setServices(servicesBtn.getAttribute("aria-expanded") !== "true");
    });
  }

  if (services && canHover) {
    services.addEventListener("mouseenter", function () { setServices(true); });
    services.addEventListener("mouseleave", function () { setServices(false); });
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (servicesBtn && servicesBtn.getAttribute("aria-expanded") === "true") {
      setServices(false);
      servicesBtn.focus();
    }
    if (navToggle && navToggle.getAttribute("aria-expanded") === "true") {
      setNav(false);
      navToggle.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (services && !services.contains(event.target)) setServices(false);
  });

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-shrunk", window.scrollY > 24);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var blocks = document.querySelectorAll(".section, .band");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        seen.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    blocks.forEach(function (node) {
      if (node.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      node.classList.add("reveal");
      seen.observe(node);
    });
    window.setTimeout(function () {
      document.querySelectorAll(".reveal:not(.is-in)").forEach(function (node) {
        node.classList.add("is-in");
      });
    }, 1500);
  }

  if (banner && dismiss) {
    try {
      if (localStorage.getItem("rubicon-season-banner") === "off") banner.hidden = true;
    } catch (error) {}
    dismiss.addEventListener("click", function () {
      banner.hidden = true;
      try { localStorage.setItem("rubicon-season-banner", "off"); } catch (error) {}
    });
  }
})();
