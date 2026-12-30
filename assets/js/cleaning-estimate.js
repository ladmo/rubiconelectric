(function () {
  function money(amount) {
    return "$" + amount.toLocaleString("en-US");
  }

  function visitPrice(panels, story, planes, steep) {
    var price = 375;
    if (panels > 15) price += (panels - 15) * 10;
    if (story === "two") price += 75;
    if (planes > 2) price += (planes - 2) * 25;
    if (steep === "yes") price += 50;
    return price;
  }

  function showError(id, message) {
    var node = document.getElementById(id);
    if (!node) return;
    node.hidden = !message;
    node.textContent = message || "";
  }

  var form = document.getElementById("cleaning-estimate");
  var result = document.getElementById("estimate-result");

  if (form && result) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var panels = Number(form.panels.value);
      var planes = Number(form.planes.value);
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var email = form.email.value.trim();
      var story = form.story.value;
      var steep = form.steep.value;
      var second = form.second.checked;
      var ok = true;

      if (!Number.isInteger(panels) || panels < 1) {
        showError("panels-error", "Please enter how many panels you have.");
        ok = false;
      } else {
        showError("panels-error", "");
      }

      if (!Number.isInteger(planes) || planes < 1) {
        showError("planes-error", "Please enter how many roof planes have panels.");
        ok = false;
      } else {
        showError("planes-error", "");
      }

      if (!name) {
        showError("name-error", "Please enter your name.");
        ok = false;
      } else {
        showError("name-error", "");
      }

      if (!phone && !email) {
        showError("contact-error", "Please enter a phone number or an email.");
        ok = false;
      } else {
        showError("contact-error", "");
      }

      if (!ok) {
        result.hidden = true;
        result.innerHTML = "";
        return;
      }

      var visit1 = visitPrice(panels, story, planes, steep);
      var visit2 = second ? Math.round(visit1 * 0.9) : 0;
      var total = visit1 + visit2;
      var lines = [];
      lines.push("<li>Cleaning and checkup, up to 15 panels, single-story, up to 2 roof planes: $375</li>");
      if (panels > 15) {
        lines.push("<li>" + (panels - 15) + " panels over 15, at $10 each: " + money((panels - 15) * 10) + "</li>");
      }
      if (story === "two") lines.push("<li>Two-story roof: $75</li>");
      if (planes > 2) {
        var extraPlanes = planes - 2;
        lines.push("<li>" + extraPlanes + (extraPlanes === 1 ? " extra roof plane" : " extra roof planes") + ", at $25 each: " + money(extraPlanes * 25) + "</li>");
      }
      if (steep === "yes") lines.push("<li>Steep roof: $50</li>");

      var html = "<h3>Your estimate</h3><ul>" + lines.join("") + "</ul>";
      html += "<p>Visit 1: " + money(visit1) + "</p>";
      if (second) {
        html += "<p>Visit 2, 10% off: " + money(visit2) + "</p>";
        html += "<p>Total for the year: " + money(total) + "</p>";
      }
      html += "<p>This is an estimate. We'll confirm the final price when we see your system on site. Critter guards, if needed, are quoted separately.</p>";
      html += "<p>Ground mounts or anything unusual? Text us a photo at (530) 620-5191.</p>";

      var query = new URLSearchParams({
        panels: String(panels),
        story: story,
        planes: String(planes),
        steep: steep,
        second: second ? "yes" : "no",
        total: String(total)
      });
      html += '<p><a class="button" href="contact.html?' + query.toString() + '">Book / Request this cleaning</a></p>';

      result.innerHTML = html;
      result.hidden = false;
    });
  }

  var summary = document.getElementById("cleaning-estimate-summary");
  if (summary) {
    var params = new URLSearchParams(window.location.search);
    if (params.get("panels") && params.get("total")) {
      var storyLabel = params.get("story") === "two" ? "two-story" : "single-story";
      var steepLabel = params.get("steep") === "yes" ? "steep roof" : "not a steep roof";
      var secondLabel = params.get("second") === "yes" ? "second visit included" : "one visit";
      var totalNumber = Number(params.get("total"));
      var totalLabel = Number.isFinite(totalNumber) ? money(totalNumber) : params.get("total");
      summary.textContent = "Cleaning estimate: " + params.get("panels") + " panels, " + storyLabel + ", " + params.get("planes") + " roof planes, " + steepLabel + ", " + secondLabel + ", total " + totalLabel + ".";
      summary.hidden = false;
    }
  }
})();
