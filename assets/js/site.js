(function () {
  var nav = document.getElementById("site-nav");
  var navToggle = document.querySelector("[data-nav-toggle]");
  var banner = document.getElementById("season-banner");
  var dismiss = document.getElementById("dismiss-banner");

  function setNav(open) {
    if (!navToggle || !nav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
  }

  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (navToggle && navToggle.getAttribute("aria-expanded") === "true") {
      setNav(false);
      navToggle.focus();
    }
  });

  function scrollToHash() {
    var id = (location.hash || "").replace(/^#/, "");
    if (!id) return;
    var target = document.getElementById(id);
    if (target) target.scrollIntoView();
  }

  window.addEventListener("load", scrollToHash);
  window.addEventListener("hashchange", scrollToHash);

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
