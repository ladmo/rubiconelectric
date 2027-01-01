(function () {
  var form = document.getElementById("cleaning-estimate");
  var result = document.getElementById("estimate-result");
  var leadForm = "https://book.housecallpro.com/lead-form/Rubicon-Electric-Inc/a85bc3d53cf04b06af5f27fe97f8c19e";

  function money(amount) {
    return "$" + amount.toLocaleString("en-US");
  }

  function wholeNumber(value) {
    var number = Number(value);
    if (!Number.isInteger(number) || number < 1) return null;
    return number;
  }

  function setError(id, message) {
    var error = document.getElementById(id);
    var field = error ? document.getElementById(error.id.replace("-error", "")) : null;
    if (!error) return;
    if (message) {
      error.hidden = false;
      error.textContent = message;
      if (field) field.setAttribute("aria-invalid", "true");
    } else {
      error.hidden = true;
      error.textContent = "";
      if (field) field.removeAttribute("aria-invalid");
    }
  }

  function priceVisit(panels, story, planes, steep) {
    var lines = [{ label: "Cleaning and photo-documented system checkup", amount: 375 }];
    var extraPanels = Math.max(0, panels - 15);
    if (extraPanels) {
      lines.push({ label: "Each panel over 15 (" + extraPanels + ")", amount: extraPanels * 10 });
    }
    if (story === "two") {
      lines.push({ label: "Two-story roof", amount: 75 });
    }
    var extraPlanes = Math.max(0, planes - 2);
    if (extraPlanes) {
      lines.push({
        label: extraPlanes === 1 ? "Each roof plane beyond 2" : "Each roof plane beyond 2 (" + extraPlanes + ")",
        amount: extraPlanes * 25
      });
    }
    if (steep) {
      lines.push({ label: "Steep roof (over 7:12)", amount: 50 });
    }
    var total = lines.reduce(function (sum, line) { return sum + line.amount; }, 0);
    return { lines: lines, total: total };
  }

  function hideResult() {
    if (!result) return;
    result.hidden = true;
    result.innerHTML = "";
  }

  function renderResult(visit) {
    var rows = visit.lines.map(function (line) {
      return "<tr><th scope=\"row\">" + line.label + "</th><td>" + money(line.amount) + "</td></tr>";
    }).join("");
    result.hidden = false;
    result.innerHTML =
      "<h3>Your cleaning estimate</h3>" +
      "<table class=\"estimate-lines\"><tbody>" + rows +
      "<tr class=\"estimate-total\"><th scope=\"row\">Estimate</th><td>" + money(visit.total) + "</td></tr>" +
      "</tbody></table>" +
      "<p>This is an estimate. We'll confirm the final price when we see your system on site. Critter guards, if needed, are quoted separately.</p>" +
      "<p>Ground mounts or anything unusual? Text us a photo at <a href=\"tel:+15306205191\">(530) 620-5191</a>.</p>" +
      "<a class=\"button\" id=\"estimate-book\" href=\"" + leadForm + "\" target=\"_blank\" rel=\"noopener\">Book / Request this cleaning</a>" +
      "<p class=\"book-note\">On the form, enter the panel count, stories, roof planes, and whether the roof is steep in the question field.</p>";
  }

  if (form && result) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var panels = wholeNumber(form.panels.value);
      var planes = wholeNumber(form.planes.value);
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var email = form.email.value.trim();
      var firstInvalid = null;

      setError("estimate-panels-error", panels ? "" : "Enter how many panels you have, at least 1.");
      setError("estimate-planes-error", planes ? "" : "Enter how many roof planes have panels, at least 1.");
      setError("estimate-name-error", name ? "" : "Enter your name so we know who this estimate is for.");
      setError("estimate-contact-error", phone || email ? "" : "Enter a phone number or an email so we can reach you.");
      form.phone.setAttribute("aria-invalid", phone || email ? "false" : "true");
      form.email.setAttribute("aria-invalid", phone || email ? "false" : "true");
      if (phone || email) {
        form.phone.removeAttribute("aria-invalid");
        form.email.removeAttribute("aria-invalid");
      }

      if (!panels) firstInvalid = form.panels;
      else if (!planes) firstInvalid = form.planes;
      else if (!name) firstInvalid = form.name;
      else if (!phone && !email) firstInvalid = form.phone;

      if (firstInvalid) {
        hideResult();
        firstInvalid.focus();
        return;
      }

      var story = form.story.value === "two" ? "two" : "one";
      var steep = form.steep.value === "yes";
      renderResult(priceVisit(panels, story, planes, steep));
      result.focus();
      var book = document.getElementById("estimate-book");
      if (book) book.scrollIntoView({ block: "center" });
    });

    form.addEventListener("input", hideResult);
    form.addEventListener("change", hideResult);
    result.setAttribute("tabindex", "-1");
  }
})();
