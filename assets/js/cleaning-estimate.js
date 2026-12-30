(function () {
  var form = document.getElementById("cleaning-estimate-form");
  var summaryBox = document.getElementById("cleaning-estimate-summary");
  var selectedPlan = "none";

  var planNames = {
    none: "one-time cleaning",
    basic: "Basic Care",
    plus: "Plus Care",
    total: "Total Care"
  };

  function money(amount) {
    return "$" + amount.toLocaleString("en-US");
  }

  function planPrices(addons) {
    return {
      basic: Math.ceil((29 * 12 + addons) / 12),
      plus: Math.ceil((55 * 12 + addons * 2) / 12),
      total: Math.ceil((75 * 12 + addons * 2) / 12)
    };
  }

  function wholeNumber(value) {
    if (!/^[0-9]+$/.test(value || "")) return null;
    var number = Number(value);
    if (!Number.isInteger(number) || number < 1) return null;
    return number;
  }

  function readSummary() {
    var params = new URLSearchParams(window.location.search);
    var panels = wholeNumber(params.get("panels"));
    var planes = wholeNumber(params.get("planes"));
    var total = wholeNumber(params.get("total"));
    var story = params.get("story");
    var steep = params.get("steep");
    var second = params.get("second");
    var plan = params.get("plan");
    if (panels === null || planes === null || total === null) return null;
    if (story !== "one" && story !== "two") return null;
    if (steep !== "yes" && steep !== "no") return null;
    if (second !== "yes" && second !== "no") return null;
    if (plan !== "basic" && plan !== "plus" && plan !== "total" && plan !== "none") return null;

    var storyLabel = story === "two" ? "two-story" : "single-story";
    var text = "Solar panel cleaning estimate: " + panels + " panels, " + storyLabel + ", " +
      planes + " roof plane" + (planes === 1 ? "" : "s") + ", steep roof: " + steep +
      ", second visit: " + second + ", total " + money(total) +
      ", plan: " + planNames[plan] + ".";
    return { text: text };
  }

  function fillContactSummary() {
    if (!summaryBox) return;
    var summary = readSummary();
    if (!summary) return;
    var textNode = document.getElementById("cleaning-estimate-summary-text");
    if (textNode) textNode.textContent = summary.text;
    summaryBox.hidden = false;

    var message = document.querySelector("textarea[name='message'], textarea#message, input[name='message']");
    if (message && !message.value) message.value = summary.text;
  }

  function setPlan(plan) {
    if (!planNames[plan]) plan = "none";
    selectedPlan = plan;
    var choice = document.querySelector('input[name="plan"][value="' + plan + '"]');
    if (choice) choice.checked = true;
    updateBookLink();
  }

  fillContactSummary();

  document.querySelectorAll("[data-plan]").forEach(function (button) {
    button.addEventListener("click", function () {
      setPlan(button.getAttribute("data-plan"));
    });
  });

  if (!form) return;

  var result = document.getElementById("estimate-result");
  var lines = document.getElementById("estimate-lines");
  var book = document.getElementById("estimate-book");
  var latest = null;
  var latestInputs = null;

  function setError(id, message) {
    var node = document.getElementById(id);
    if (!node) return;
    if (message) {
      node.textContent = message;
      node.hidden = false;
    } else {
      node.textContent = "";
      node.hidden = true;
    }
  }

  function hideResult() {
    latest = null;
    latestInputs = null;
    if (result) result.hidden = true;
  }

  function positiveInt(value) {
    if (!/^\d+$/.test(String(value).trim())) return null;
    var number = Number(value);
    if (!Number.isInteger(number) || number < 1) return null;
    return number;
  }

  function quote(panels, story, planes, steep, second) {
    var items = [{ label: "Cleaning and photo-documented system checkup", amount: 375 }];
    var visit = 375;
    if (panels > 15) {
      var extraPanels = panels - 15;
      var panelCost = extraPanels * 10;
      items.push({ label: extraPanels + " panel" + (extraPanels === 1 ? "" : "s") + " over 15", amount: panelCost });
      visit += panelCost;
    }
    if (story === "2") {
      items.push({ label: "Two-story roof", amount: 75 });
      visit += 75;
    }
    if (planes > 2) {
      var extraPlanes = planes - 2;
      var planeCost = extraPlanes * 25;
      items.push({ label: extraPlanes + " additional roof plane" + (extraPlanes === 1 ? "" : "s"), amount: planeCost });
      visit += planeCost;
    }
    if (steep) {
      items.push({ label: "Steep roof", amount: 50 });
      visit += 50;
    }

    var secondVisit = second ? Math.round(visit * 0.9) : 0;
    var addons = visit - 375;
    return {
      items: items,
      visit: visit,
      secondVisit: secondVisit,
      total: visit + secondVisit,
      second: second,
      addons: addons,
      plans: planPrices(addons)
    };
  }

  function line(labelText, amount, className) {
    var row = document.createElement("li");
    var label = document.createElement("span");
    var value = document.createElement("span");
    if (className) row.className = className;
    label.textContent = labelText;
    value.textContent = money(amount);
    row.appendChild(label);
    row.appendChild(value);
    return row;
  }

  function render(estimate) {
    lines.innerHTML = "";
    estimate.items.forEach(function (item) {
      lines.appendChild(line(item.label, item.amount));
    });

    if (estimate.second) {
      lines.appendChild(line("Visit 1", estimate.visit));
      lines.appendChild(line("Visit 2, 10% off", estimate.secondVisit));
      lines.appendChild(line("Total for the year", estimate.total, "estimate-total"));
    } else {
      lines.appendChild(line("Visit total", estimate.visit, "estimate-total"));
    }

    document.getElementById("plan-price-basic").textContent = money(estimate.plans.basic) + "/mo";
    document.getElementById("plan-price-plus").textContent = money(estimate.plans.plus) + "/mo";
    document.getElementById("plan-price-total").textContent = money(estimate.plans.total) + "/mo";
    setPlan(selectedPlan);
  }

  function bookUrl() {
    if (!latest || !latestInputs) return "contact.html";
    var params = new URLSearchParams();
    params.set("panels", String(latestInputs.panels));
    params.set("story", latestInputs.story === "2" ? "two" : "one");
    params.set("planes", String(latestInputs.planes));
    params.set("steep", latestInputs.steep ? "yes" : "no");
    params.set("second", latest.second ? "yes" : "no");
    params.set("total", String(latest.total));
    params.set("plan", selectedPlan);
    return "contact.html?" + params.toString();
  }

  function updateBookLink() {
    if (book) book.href = bookUrl();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var panels = positiveInt(form.panels.value);
    var planes = positiveInt(form.planes.value);
    var name = document.getElementById("estimate-name").value.trim();
    var phone = form.phone.value.trim();
    var email = form.email.value.trim();
    var story = form.story.value;
    var steep = form.steep.value === "yes";
    var second = form.second.checked;
    var valid = true;

    setError("estimate-panels-error", "");
    setError("estimate-planes-error", "");
    setError("estimate-name-error", "");
    setError("estimate-phone-error", "");
    setError("estimate-email-error", "");
    setError("estimate-contact-error", "");

    if (panels === null) {
      setError("estimate-panels-error", "Please enter how many panels you have, at least 1.");
      valid = false;
    }
    if (planes === null) {
      setError("estimate-planes-error", "Please enter how many roof planes have panels, at least 1.");
      valid = false;
    }
    if (!name) {
      setError("estimate-name-error", "Please enter your name.");
      valid = false;
    }
    if (!phone && !email) {
      setError("estimate-contact-error", "Please enter a phone number or an email address.");
      valid = false;
    } else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("estimate-email-error", "Please enter an email address we can use, or leave email blank and enter a phone number.");
      valid = false;
    }

    if (!valid) {
      hideResult();
      var firstError = form.querySelector(".estimate-error:not([hidden])");
      if (firstError) firstError.scrollIntoView({ block: "center" });
      return;
    }

    latestInputs = { panels: panels, story: story, planes: planes, steep: steep };
    latest = quote(panels, story, planes, steep, second);
    render(latest);
    result.hidden = false;
    result.focus({ preventScroll: true });
    book.scrollIntoView({ block: "nearest" });
  });

  form.addEventListener("input", hideResult);
  form.addEventListener("change", hideResult);

  document.querySelectorAll('input[name="plan"]').forEach(function (input) {
    input.addEventListener("change", function () {
      if (input.checked) setPlan(input.value);
    });
  });

  if (result) result.setAttribute("tabindex", "-1");
})();
