(function () {
  var form = document.getElementById("cleaning-estimate");
  var result = document.getElementById("estimate-result");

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
    var lines = [{ label: "Cleaning and system checkup with photos", amount: 375 }];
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

  function estimateBody(panels, story, planes, steep, total) {
    var storyLabel = story === "two" ? "two" : "single";
    var steepLabel = steep ? "steep" : "not steep";
    return "Hi Kim, I got a cleaning estimate on your site: " + panels + " panels, " + storyLabel + "-story, " + planes + " roof planes, " + steepLabel + ". Estimate " + money(total) + ".";
  }

  function isIOS() {
    var ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function isAndroid() {
    return /Android/i.test(navigator.userAgent || "");
  }

  function contactHref(body) {
    var encoded = encodeURIComponent(body);
    if (isIOS()) return "sms:+15306205191&body=" + encoded;
    if (isAndroid()) return "sms:+15306205191?body=" + encoded;
    return "mailto:kim@rubiconelectricinc.com?subject=" + encodeURIComponent("Solar cleaning estimate") + "&body=" + encoded;
  }

  function hideResult() {
    if (!result) return;
    result.hidden = true;
    result.innerHTML = "";
  }

  function renderResult(visit, panels, story, planes, steep) {
    var rows = visit.lines.map(function (line) {
      return "<tr><th scope=\"row\">" + line.label + "</th><td>" + money(line.amount) + "</td></tr>";
    }).join("");
    var body = estimateBody(panels, story, planes, steep, visit.total);
    result.hidden = false;
    result.innerHTML =
      "<h3>Your cleaning estimate</h3>" +
      "<table class=\"estimate-lines\"><tbody>" + rows +
      "<tr class=\"estimate-total\"><th scope=\"row\">Estimate</th><td>" + money(visit.total) + "</td></tr>" +
      "</tbody></table>" +
      "<p>This is an estimate. We'll confirm the final price when we see your system on site. Critter guards, if needed, are quoted separately.</p>" +
      "<p>Look about right? Tap below to text me this estimate, and attach a photo of your panels if you can.</p>" +
      "<a class=\"button\" id=\"estimate-text\" href=\"" + contactHref(body) + "\">Text me this estimate</a>";
  }

  if (form && result) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var panels = wholeNumber(form.panels.value);
      var planes = wholeNumber(form.planes.value);
      var firstInvalid = null;

      setError("estimate-panels-error", panels ? "" : "Enter how many panels you have, at least 1.");
      setError("estimate-planes-error", planes ? "" : "Enter how many roof planes have panels, at least 1.");

      if (!panels) firstInvalid = form.panels;
      else if (!planes) firstInvalid = form.planes;

      if (firstInvalid) {
        hideResult();
        firstInvalid.focus();
        return;
      }

      var story = form.story.value === "two" ? "two" : "single";
      var steep = form.steep.value === "yes";
      renderResult(priceVisit(panels, story, planes, steep), panels, story, planes, steep);
      result.focus();
      var textLink = document.getElementById("estimate-text");
      if (textLink) textLink.scrollIntoView({ block: "center" });
    });

    form.addEventListener("input", hideResult);
    form.addEventListener("change", hideResult);
    result.setAttribute("tabindex", "-1");
  }

  window.rubiconEstimateContactHref = contactHref;
  window.rubiconEstimateBody = estimateBody;
})();
