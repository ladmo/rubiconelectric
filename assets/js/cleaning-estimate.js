(function () {
  var form = document.getElementById("cleaning-estimate");
  var result = document.getElementById("estimate-result");
  var selectedPlan = "none";
  var latestDetails = null;

  var planNames = {
    none: "One-time cleaning",
    basic: "Basic Care",
    plus: "Plus Care",
    total: "Total Care"
  };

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
        label: extraPlanes === 1 ? "Each additional roof plane" : "Each additional roof plane (" + extraPlanes + ")",
        amount: extraPlanes * 25
      });
    }
    if (steep) {
      lines.push({ label: "Steep roof (steeper than 7:12)", amount: 50 });
    }
    var total = lines.reduce(function (sum, line) { return sum + line.amount; }, 0);
    return { lines: lines, total: total, addons: total - 375 };
  }

  function planMonthly(addons) {
    return {
      basic: Math.ceil(29 + (addons * 1) / 12),
      plus: Math.ceil(55 + (addons * 2) / 12),
      total: Math.ceil(75 + (addons * 2) / 12)
    };
  }

  function summaryText(details) {
    var story = details.story === "two" ? "two-story" : "single-story";
    var planes = details.planes === 1 ? "1 roof plane" : details.planes + " roof planes";
    var steep = details.steep ? "steep roof" : "not a steep roof";
    var second = details.second ? "second visit included" : "one visit";
    var plan = planNames[details.plan] || planNames.none;
    var price = details.plan && details.plan !== "none"
      ? money(details.monthly) + " a month"
      : "total " + money(details.total);
    return "Cleaning estimate: " + details.panels + " panels, " + story + ", " + planes + ", " + steep + ", " + second + ", " + plan + ", " + price + ".";
  }

  function bookUrl(details) {
    var params = new URLSearchParams();
    params.set("panels", String(details.panels));
    params.set("story", details.story === "two" ? "two" : "one");
    params.set("planes", String(details.planes));
    params.set("steep", details.steep ? "yes" : "no");
    params.set("second", details.second ? "yes" : "no");
    params.set("total", String(details.total));
    params.set("plan", details.plan || "none");
    if (details.plan && details.plan !== "none") params.set("monthly", String(details.monthly));
    return "contact.html?" + params.toString();
  }

  function updateBookLink() {
    if (!latestDetails) return;
    var monthly = planMonthly(latestDetails.addons);
    latestDetails.plan = selectedPlan;
    latestDetails.monthly = selectedPlan === "none" ? 0 : monthly[selectedPlan];
    var book = document.getElementById("estimate-book");
    if (book) book.href = bookUrl(latestDetails);
  }

  function renderResult(details, visit) {
    var rows = visit.lines.map(function (line) {
      return "<tr><th scope=\"row\">" + line.label + "</th><td>" + money(line.amount) + "</td></tr>";
    }).join("");
    var totals = "";
    if (details.second) {
      var secondVisit = Math.round(visit.total * 0.9);
      totals =
        "<tr><th scope=\"row\">Visit 1</th><td>" + money(visit.total) + "</td></tr>" +
        "<tr><th scope=\"row\">Visit 2</th><td>" + money(secondVisit) + "</td></tr>" +
        "<tr class=\"estimate-total\"><th scope=\"row\">Total for the year</th><td>" + money(visit.total + secondVisit) + "</td></tr>";
      details.total = visit.total + secondVisit;
    } else {
      totals = "<tr class=\"estimate-total\"><th scope=\"row\">Total</th><td>" + money(visit.total) + "</td></tr>";
      details.total = visit.total;
    }
    var monthly = planMonthly(visit.addons);
    details.addons = visit.addons;
    details.plan = selectedPlan;
    details.monthly = selectedPlan === "none" ? 0 : monthly[selectedPlan];
    latestDetails = details;

    function choice(value, label) {
      var checked = selectedPlan === value ? " checked" : "";
      return "<label class=\"estimate-plan-choice\"><input type=\"radio\" name=\"estimate-plan\" value=\"" + value + "\"" + checked + "> " + label + "</label>";
    }

    result.hidden = false;
    result.innerHTML =
      "<h3>Your cleaning estimate</h3>" +
      "<table class=\"estimate-lines\"><tbody>" + rows + totals + "</tbody></table>" +
      "<div class=\"estimate-plans\">" +
      "<h3>Or join a Solar Care Plan</h3>" +
      "<table class=\"estimate-lines\"><tbody>" +
      "<tr><th scope=\"row\">Basic Care</th><td>" + money(monthly.basic) + "/mo</td></tr>" +
      "<tr><th scope=\"row\">Plus Care</th><td>" + money(monthly.plus) + "/mo</td></tr>" +
      "<tr><th scope=\"row\">Total Care</th><td>" + money(monthly.total) + "/mo</td></tr>" +
      "</tbody></table>" +
      "<fieldset class=\"estimate-field\"><legend>Choose one</legend>" +
      choice("none", "One-time cleaning") +
      choice("basic", "Basic Care, " + money(monthly.basic) + "/mo") +
      choice("plus", "Plus Care, " + money(monthly.plus) + "/mo") +
      choice("total", "Total Care, " + money(monthly.total) + "/mo") +
      "</fieldset>" +
      "<p>This is an estimate. We'll confirm the final price when we see your system on site. Critter guards, if needed, are quoted separately.</p>" +
      "</div>" +
      "<p>Ground mounts or anything unusual? Text us a photo at <a href=\"tel:+15306205191\">(530) 620-5191</a>.</p>" +
      "<a class=\"button\" id=\"estimate-book\" href=\"" + bookUrl(details) + "\">Book / Request this cleaning</a>";
  }

  function hideResult() {
    if (!result) return;
    result.hidden = true;
    result.innerHTML = "";
    latestDetails = null;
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
      var second = form.second.checked;
      var visit = priceVisit(panels, story, planes, steep);
      renderResult({
        panels: panels,
        story: story,
        planes: planes,
        steep: steep,
        second: second,
        total: visit.total
      }, visit);
      result.focus();
      var book = document.getElementById("estimate-book");
      if (book) book.scrollIntoView({ block: "center" });
    });

    form.addEventListener("input", hideResult);
    form.addEventListener("change", hideResult);
    result.setAttribute("tabindex", "-1");

    result.addEventListener("change", function (event) {
      if (event.target && event.target.name === "estimate-plan") {
        selectedPlan = event.target.value;
        updateBookLink();
      }
    });
  }

  document.querySelectorAll("[data-plan]").forEach(function (link) {
    link.addEventListener("click", function () {
      selectedPlan = link.getAttribute("data-plan") || "none";
      if (latestDetails && result && !result.hidden) {
        var radio = result.querySelector("input[name='estimate-plan'][value='" + selectedPlan + "']");
        if (radio) radio.checked = true;
        updateBookLink();
      }
    });
  });

  var summary = document.getElementById("estimate-summary");
  if (summary) {
    var params = new URLSearchParams(window.location.search);
    var panels = wholeNumber(params.get("panels"));
    var planes = wholeNumber(params.get("planes"));
    var total = wholeNumber(params.get("total"));
    var story = params.get("story");
    var steep = params.get("steep");
    var second = params.get("second");
    var plan = params.get("plan");
    var storyOk = story === "one" || story === "two";
    var steepOk = steep === "yes" || steep === "no";
    var secondOk = second === "yes" || second === "no";
    var planOk = plan === "basic" || plan === "plus" || plan === "total" || plan === "none";
    if (panels && planes && total && storyOk && steepOk && secondOk && planOk) {
      var visit = priceVisit(panels, story, planes, steep === "yes");
      var monthly = plan === "none" ? 0 : planMonthly(visit.addons)[plan];
      var text = summaryText({
        panels: panels,
        story: story,
        planes: planes,
        steep: steep === "yes",
        second: second === "yes",
        total: total,
        plan: plan,
        monthly: monthly
      });
      summary.hidden = false;
      summary.textContent = text;
      var message = document.querySelector("textarea[name='message'], textarea#message, input[name='message']");
      if (message && !message.value) message.value = text;
    }
  }
})();
