(function () {
  var nav = document.getElementById("site-nav");
  var openBtn = document.querySelector("[data-nav-toggle]");
  var closeBtn = document.querySelector("[data-nav-close]");
  var banner = document.getElementById("season-banner");
  var dismiss = document.getElementById("dismiss-banner");
  var lastFocus = null;

  function setNav(open) {
    if (!nav || !openBtn) return;
    openBtn.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
    nav.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      lastFocus = document.activeElement;
      if (closeBtn) closeBtn.focus();
    } else if (lastFocus && lastFocus.focus) {
      lastFocus.focus();
    }
  }

  if (openBtn) {
    openBtn.addEventListener("click", function () {
      setNav(openBtn.getAttribute("aria-expanded") !== "true");
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      setNav(false);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && openBtn && openBtn.getAttribute("aria-expanded") === "true") {
      setNav(false);
    }
  });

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
