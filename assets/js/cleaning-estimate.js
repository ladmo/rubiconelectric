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

  function planPrices(visit1) {
    var addons = visit1 - 375;
    return {
      basic: Math.ceil(29 + (addons * 1) / 12),
      plus: Math.ceil(55 + (addons * 2) / 12),
      total: Math.ceil(75 + (addons * 2) / 12)
    };
  }

  function planLabel(plan) {
    if (plan === "basic") return "Basic Care";
    if (plan === "plus") return "Plus Care";
    if (plan === "total") return "Total Care";
    return "one-time cleaning";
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
      var plan = form.plan.value;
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

      var plans = planPrices(visit1);
      html += "<h3>Or join a Solar Care Plan</h3>";
      html += "<ul>";
      html += "<li>Basic Care: " + money(plans.basic) + "/mo</li>";
      html += "<li>Plus Care: " + money(plans.plus) + "/mo</li>";
      html += "<li>Total Care: " + money(plans.total) + "/mo</li>";
      html += "</ul>";
      html += '<fieldset class="estimate-field"><legend>Book this as</legend>';
      html += '<label><input type="radio" name="book-plan" value="none"' + (plan === "none" ? " checked" : "") + "> One-time cleaning</label>";
      html += '<label><input type="radio" name="book-plan" value="basic"' + (plan === "basic" ? " checked" : "") + "> Basic Care</label>";
      html += '<label><input type="radio" name="book-plan" value="plus"' + (plan === "plus" ? " checked" : "") + "> Plus Care</label>";
      html += '<label><input type="radio" name="book-plan" value="total"' + (plan === "total" ? " checked" : "") + "> Total Care</label>";
      html += "</fieldset>";

      function bookHref(chosen) {
        var query = new URLSearchParams({
          panels: String(panels),
          story: story,
          planes: String(planes),
          steep: steep,
          second: second ? "yes" : "no",
          total: String(total),
          plan: chosen
        });
        return "contact.html?" + query.toString();
      }

      html += '<p><a class="button" id="book-cleaning" href="' + bookHref(plan) + '">Book / Request this cleaning</a></p>';

      result.innerHTML = html;
      result.hidden = false;
      result.querySelectorAll('input[name="book-plan"]').forEach(function (input) {
        input.addEventListener("change", function () {
          var link = document.getElementById("book-cleaning");
          if (link) link.setAttribute("href", bookHref(input.value));
          var formPlan = form.querySelector('input[name="plan"][value="' + input.value + '"]');
          if (formPlan) formPlan.checked = true;
        });
      });
    });
  }

  document.querySelectorAll("[data-plan]").forEach(function (button) {
    button.addEventListener("click", function () {
      var plan = button.getAttribute("data-plan");
      var choice = form && form.querySelector('input[name="plan"][value="' + plan + '"]');
      if (choice) choice.checked = true;
      var target = document.getElementById("estimate");
      if (target) target.scrollIntoView();
    });
  });

  var summary = document.getElementById("cleaning-estimate-summary");
  if (summary) {
    var params = new URLSearchParams(window.location.search);
    var panels = params.get("panels") || "";
    var planes = params.get("planes") || "";
    var story = params.get("story") || "";
    var steep = params.get("steep") || "";
    var second = params.get("second") || "";
    var plan = params.get("plan") || "";
    var total = params.get("total") || "";
    var panelsOk = /^[1-9][0-9]*$/.test(panels);
    var planesOk = /^[1-9][0-9]*$/.test(planes);
    var totalOk = /^[0-9]+$/.test(total);
    var storyOk = story === "one" || story === "two";
    var steepOk = steep === "yes" || steep === "no";
    var secondOk = second === "yes" || second === "no";
    var planOk = plan === "basic" || plan === "plus" || plan === "total" || plan === "none";
    if (panelsOk && planesOk && storyOk && steepOk && secondOk && planOk && totalOk) {
      var storyLabel = story === "two" ? "two-story" : "single-story";
      var steepLabel = steep === "yes" ? "steep roof" : "not a steep roof";
      var secondLabel = second === "yes" ? "second visit included" : "one visit";
      summary.textContent = "Cleaning estimate: " + panels + " panels, " + storyLabel + ", " + planes + " roof planes, " + steepLabel + ", " + secondLabel + ", " + planLabel(plan) + ", total " + money(Number(total)) + ".";
      summary.hidden = false;
    }
  }
})();
