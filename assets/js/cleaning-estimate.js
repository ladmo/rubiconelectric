(function () {
  function money(amount) {
    return "$" + amount.toLocaleString("en-US");
  }

  function priceVisit(panels, story, planes, steep) {
    var extraPanels = Math.max(0, panels - 15);
    var extraPlanes = Math.max(0, planes - 2);
    var lines = [
      { label: "Cleaning and photo-documented system checkup", amount: 375 }
    ];
    if (extraPanels) {
      lines.push({ label: extraPanels + " panel" + (extraPanels === 1 ? "" : "s") + " over 15", amount: extraPanels * 10 });
    }
    if (story === "two") {
      lines.push({ label: "Two-story roof", amount: 75 });
    }
    if (extraPlanes) {
      lines.push({ label: extraPlanes + " additional roof plane" + (extraPlanes === 1 ? "" : "s"), amount: extraPlanes * 25 });
    }
    if (steep === "yes") {
      lines.push({ label: "Steep roof", amount: 50 });
    }
    var visit = lines.reduce(function (sum, line) { return sum + line.amount; }, 0);
    var addons = visit - 375;
    return {
      lines: lines,
      visit: visit,
      addons: addons,
      plans: {
        basic: Math.ceil(29 + (addons * 1) / 12),
        plus: Math.ceil(55 + (addons * 2) / 12),
        total: Math.ceil(75 + (addons * 2) / 12)
      }
    };
  }

  function setError(id, message) {
    var node = document.getElementById(id);
    if (!node) return;
    node.hidden = !message;
    node.textContent = message || "";
  }

  function readForm(form) {
    var panels = Number(form.panels.value);
    var planes = Number(form.planes.value);
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var email = form.email.value.trim();
    var ok = true;

    if (!form.panels.value || !Number.isInteger(panels) || panels < 1) {
      setError("err-panels", "Enter how many panels you have.");
      ok = false;
    } else {
      setError("err-panels", "");
    }

    if (!form.planes.value || !Number.isInteger(planes) || planes < 1) {
      setError("err-planes", "Enter how many roof planes have panels.");
      ok = false;
    } else {
      setError("err-planes", "");
    }

    if (!name) {
      setError("err-name", "Enter your name.");
      ok = false;
    } else {
      setError("err-name", "");
    }

    if (!phone && !email) {
      setError("err-contact", "Enter a phone number or an email.");
      ok = false;
    } else if (email && email.indexOf("@") === -1) {
      setError("err-contact", "That email does not look right. You can use a phone number instead.");
      ok = false;
    } else {
      setError("err-contact", "");
    }

    if (!ok) return null;

    return {
      panels: panels,
      planes: planes,
      story: form.story.value,
      steep: form.steep.value,
      second: form.second.checked,
      plan: (document.getElementById("est-plan") || {}).value || "none"
    };
  }

  function bookHref(data, total, plan) {
    return "contact.html?" + [
      "panels=" + encodeURIComponent(data.panels),
      "story=" + encodeURIComponent(data.story),
      "planes=" + encodeURIComponent(data.planes),
      "steep=" + encodeURIComponent(data.steep),
      "second=" + encodeURIComponent(data.second ? "yes" : "no"),
      "plan=" + encodeURIComponent(plan),
      "total=" + encodeURIComponent(total)
    ].join("&");
  }

  function renderResult(data) {
    var priced = priceVisit(data.panels, data.story, data.planes, data.steep);
    var visit2 = data.second ? Math.round(priced.visit * 0.9) : 0;
    var total = priced.visit + visit2;
    var plan = data.plan || "none";
    if (plan !== "basic" && plan !== "plus" && plan !== "total") plan = "none";
    var html = "<h3>Your cleaning estimate</h3><ul class=\"estimate-lines\">";
    priced.lines.forEach(function (line) {
      html += "<li><span>" + line.label + "</span><span>" + money(line.amount) + "</span></li>";
    });
    html += "<li><span>Visit 1</span><span>" + money(priced.visit) + "</span></li>";
    if (data.second) {
      html += "<li><span>Visit 2, 10% off</span><span>" + money(visit2) + "</span></li>";
      html += "<li><span>Total for the year</span><span>" + money(total) + "</span></li>";
    }
    html += "</ul>";
    html += "<h3>Or join a Solar Care Plan</h3>";
    html += "<fieldset class=\"plan-pick\"><legend>Choose one</legend>";
    html += "<label class=\"choice\"><input type=\"radio\" name=\"plan-choice\" value=\"none\"" + (plan === "none" ? " checked" : "") + "> One-time cleaning</label>";
    html += "<label class=\"choice\"><input type=\"radio\" name=\"plan-choice\" value=\"basic\"" + (plan === "basic" ? " checked" : "") + "> Basic Care, " + money(priced.plans.basic) + "/mo</label>";
    html += "<label class=\"choice\"><input type=\"radio\" name=\"plan-choice\" value=\"plus\"" + (plan === "plus" ? " checked" : "") + "> Plus Care, " + money(priced.plans.plus) + "/mo</label>";
    html += "<label class=\"choice\"><input type=\"radio\" name=\"plan-choice\" value=\"total\"" + (plan === "total" ? " checked" : "") + "> Total Care, " + money(priced.plans.total) + "/mo</label>";
    html += "</fieldset>";
    html += "<p>This is an estimate. We'll confirm the final price when we see your system on site. Critter guards, if needed, are quoted separately.</p>";
    html += "<p>Ground mounts or anything unusual? Text us a photo at <a href=\"tel:+15306205191\">(530) 620-5191</a>.</p>";
    var bookTotal = plan === "none" ? total : priced.plans[plan];
    html += "<p><a class=\"button\" id=\"book-cleaning\" href=\"" + bookHref(data, bookTotal, plan) + "\">Book / Request this cleaning</a></p>";
    return html;
  }

  function showResult(data) {
    result.replaceChildren();
    result.insertAdjacentHTML("beforeend", renderResult(data));
    result.hidden = false;
  }

  var form = document.getElementById("cleaning-estimate-form");
  var result = document.getElementById("estimate-result");
  if (form && result) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = readForm(form);
      if (!data) {
        result.hidden = true;
        result.innerHTML = "";
        return;
      }
      showResult(data);
    });

    result.addEventListener("change", function (event) {
      if (!event.target || event.target.name !== "plan-choice") return;
      var planField = document.getElementById("est-plan");
      if (planField) planField.value = event.target.value;
      var data = readForm(form);
      if (!data) return;
      showResult(data);
    });
  }

  document.querySelectorAll("[data-plan]").forEach(function (button) {
    button.addEventListener("click", function () {
      var planField = document.getElementById("est-plan");
      if (planField) planField.value = button.getAttribute("data-plan");
      var target = document.getElementById("estimate");
      if (target) target.scrollIntoView();
      var panels = document.getElementById("est-panels");
      if (panels) panels.focus();
    });
  });

  function readInteger(value) {
    if (typeof value !== "string" || !/^[0-9]+$/.test(value)) return null;
    var number = Number(value);
    if (!Number.isInteger(number)) return null;
    return number;
  }

  function readAllowed(value, allowed) {
    if (typeof value !== "string") return null;
    return allowed.indexOf(value) === -1 ? null : value;
  }

  var summary = document.getElementById("cleaning-estimate-summary");
  if (summary) {
    var params = new URLSearchParams(window.location.search);
    var panels = readInteger(params.get("panels"));
    var planes = readInteger(params.get("planes"));
    var total = readInteger(params.get("total"));
    var story = readAllowed(params.get("story"), ["one", "two"]);
    var steep = readAllowed(params.get("steep"), ["yes", "no"]);
    var second = readAllowed(params.get("second"), ["yes", "no"]);
    var plan = readAllowed(params.get("plan"), ["basic", "plus", "total", "none"]);
    if (panels !== null && panels >= 1 && planes !== null && planes >= 1 && total !== null && story && steep && second && plan) {
      var storyLabel = story === "two" ? "two-story" : "single-story";
      var planLabel = plan === "basic" ? "Basic Care" : plan === "plus" ? "Plus Care" : plan === "total" ? "Total Care" : "one-time cleaning";
      var paragraph = document.createElement("p");
      paragraph.textContent = "Cleaning estimate: " + panels + " panels, " + storyLabel + ", " + planes + " roof plane" + (planes === 1 ? "" : "s") + ", steep roof: " + steep + ", second visit: " + second + ", " + planLabel + ". Estimated total: $" + total.toLocaleString("en-US") + ".";
      summary.replaceChildren(paragraph);
      summary.hidden = false;
    }
  }
})();
