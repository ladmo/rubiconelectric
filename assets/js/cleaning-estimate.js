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
    return { lines: lines, visit: visit };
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
      second: form.second.checked
    };
  }

  function renderResult(data) {
    var priced = priceVisit(data.panels, data.story, data.planes, data.steep);
    var visit2 = data.second ? Math.round(priced.visit * 0.9) : 0;
    var total = priced.visit + visit2;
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
    html += "<p>This is an estimate. We'll confirm the final price when we see your system on site. Critter guards, if needed, are quoted separately.</p>";
    html += "<p>Ground mounts or anything unusual? Text us a photo at <a href=\"tel:+15306205191\">(530) 620-5191</a>.</p>";

    var query = [
      "panels=" + encodeURIComponent(data.panels),
      "story=" + encodeURIComponent(data.story),
      "planes=" + encodeURIComponent(data.planes),
      "steep=" + encodeURIComponent(data.steep),
      "second=" + encodeURIComponent(data.second ? "yes" : "no"),
      "total=" + encodeURIComponent(total)
    ].join("&");
    html += "<p><a class=\"button\" href=\"contact.html?" + query + "\">Book / Request this cleaning</a></p>";
    return html;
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
      result.innerHTML = renderResult(data);
      result.hidden = false;
    });
  }

  var summary = document.getElementById("cleaning-estimate-summary");
  if (summary) {
    var params = new URLSearchParams(window.location.search);
    if (params.get("panels") && params.get("total")) {
      var story = params.get("story") === "two" ? "two-story" : "single-story";
      var steep = params.get("steep") === "yes" ? "yes" : "no";
      var second = params.get("second") === "yes" ? "yes" : "no";
      summary.hidden = false;
      summary.innerHTML = "<p>Cleaning estimate: " + params.get("panels") + " panels, " + story + ", " + params.get("planes") + " roof plane" + (params.get("planes") === "1" ? "" : "s") + ", steep roof: " + steep + ", second visit: " + second + ". Estimated total: $" + Number(params.get("total")).toLocaleString("en-US") + ".</p>";
    }
  }
})();
