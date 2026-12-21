/* Персональний план: дані приходять у частині посилання після #, тому не потрапляють на сервер */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, $$ = X.$$, d = null, bad = false;
  var h = location.hash.slice(1);
  if (h.length > 20) {
    try {
      var b = atob(h.replace(/-/g, "+").replace(/_/g, "/")), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      d = JSON.parse(new TextDecoder().decode(u)); if (!C.plans[d.t]) d.t = "standard"; X.set("d_plan", JSON.stringify(d));
    } catch (e) { bad = true; }
    history.replaceState(null, "", location.pathname + location.search);
  }
  d = d || X.json("d_plan");
  var k = d ? d.t : "standard", p = C.plans[k];
  $$("[data-me]").forEach(function (e) { e.hidden = !d; }); $$("[data-any]").forEach(function (e) { e.hidden = !!d; });
  if (d) {
    $("h1").textContent = (d.n ? d.n + ", ось" : "Ось") + " план роботи";
    $("#p-sum").replaceChildren.apply($("#p-sum"), (d.p || []).filter(Boolean).slice(0, 3).map(function (t) { var l = document.createElement("li"); l.textContent = String(t).slice(0, 240); return l; }));
  }
  /* Дати від найближчого понеділка */
  var s = new Date(); s.setDate(s.getDate() + ((8 - s.getDay()) % 7 || 7));
  var f = function (n) { var x = new Date(s); x.setDate(x.getDate() + n); return x.toLocaleDateString("uk-UA", { day: "numeric", month: "long" }); }, T = p.days[1];
  function range(a, z) { var x = f(a).split(/\s/), y = f(z).split(/\s/); return a === z ? f(a) : x[1] === y[1] ? x[0] + "–" + y.join(" ") : x.join(" ") + " – " + y.join(" "); }
  $("#p-start").textContent = f(0);
  $$("[data-part]").forEach(function (e) { var q = e.dataset.part.split("-"), a = Math.round(q[0] * T / 100), z = Math.max(a, Math.round(q[1] * T / 100) - 1); e.textContent = range(a, z); });
  $$("[data-pn]").forEach(function (e) { e.textContent = p.name; }); $("#p-days").textContent = p.days[0] + "–" + p.days[1] + " днів";
  $("#p-price").dataset.price = k; $$("[data-half]").forEach(function (e) { e.dataset.half = k; }); $$("[data-order]").forEach(function (e) { e.dataset.order = k; });
  $$("[data-support]").forEach(function (e) { e.dataset.support = k; }); $("#p-free").hidden = p.support > 0; $("#p-sup").hidden = !p.support;
  $("#p-bonus").textContent = p.bonus;
  $$("[data-in]").forEach(function (e) { e.hidden = e.dataset.in.split(",").indexOf(k) < 0; });
  $("#p-all").href = X.root + p.page + "/#taryfy"; X.paint();
  if (bad) $("#p-bad").hidden = false;
  X.track("ViewContent", { content_name: "plan", personal: !!d });
})();
