/* Воронка: калькулятор із монетами, кейс, A/B заголовка */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$;
  if (C.ab.on) {
    var v = X.get("d_ab") || (Math.random() < 0.5 ? "a" : "b"); X.set("d_ab", v);
    if (v === "b") $("h1").textContent = C.ab.b;
    X.track("ab_view", { variant: v });
  }
  var L = $("#c-l"), K = $("#c-k"), P = $("#c-p"), pile = $(".pile"), coins = [], shown = 0, tick;
  var plural = function (n, a, b, d) { var x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : d; };
  /* Гірка монет росте разом із сумою */
  [[14, 178], [72, 188], [132, 176], [190, 189], [250, 178], [308, 188], [8, 104], [366, 177], [16, 30], [424, 188], [484, 178], [44, 140]].forEach(function (p, i) {
    var m = new Image(); m.src = X.root + "assets/img/coin.webp"; m.alt = ""; m.className = "off"; m.style.setProperty("--l", p[0] - 10 + "px"); m.style.setProperty("--t", p[1] + "px"); m.style.rotate = [-18, 12, 30, -34, 6, 22][i % 6] + "deg"; m.style.transitionDelay = i * 25 + "ms"; pile.appendChild(m); coins.push(m);
  });
  function count(to) {
    cancelAnimationFrame(tick); var from = shown, t0 = performance.now(), el = $("#r-sum");
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) { shown = to; el.textContent = X.money(to); return; }
    (function f(t) { var k = Math.min(1, (t - t0) / 420); k = 1 - Math.pow(1 - k, 3); shown = Math.round(from + (to - from) * k); el.textContent = X.money(shown); if (k < 1) tick = requestAnimationFrame(f); })(t0);
  }
  function run() {
    var l = +L.value, k = +K.value; P.max = Math.max(1, Math.min(l, 100)); if (+P.value > l) P.value = l;
    var p = +P.value, lost = l - p, back = lost > 0 ? Math.max(1, Math.round(lost * 0.05)) : 0;
    [L, K, P].forEach(function (i) { i.style.setProperty("--v", (i.value - i.min) / (i.max - i.min) * 100 + "%"); });
    $("#o-l").textContent = l; $("#o-k").textContent = X.money(k); $("#o-p").textContent = p;
    $("#r-lost").textContent = lost ? lost + " " + plural(lost, "людина написала й не оплатила", "людини написали й не оплатили", "людей написали й не оплатили") : "Оплачують усі, хто написав";
    count(lost * k);
    $("#r-back-t").textContent = back ? "Якщо дійде лише " + (back === 1 ? "одна людина" : "кожен двадцятий, це " + back + " " + plural(back, "людина", "людини", "людей")) : "Тут уже нема чого повертати";
    $("#r-back").textContent = back ? "+" + X.money(back * k) : X.money(0);
    var n = Math.round(Math.min(12, Math.max(lost ? 1 : 0, Math.log10(Math.max(1, lost * k / 700)) * 5.4)));
    coins.forEach(function (m, i) { m.classList.toggle("off", i >= n); });
    return { leads: l, check: k, paid: p };
  }
  [L, K, P].forEach(function (i) { i.addEventListener("input", function () { X.set("d_calc", JSON.stringify(run()), sessionStorage); X.once("calc_used"); }); });
  shown = 24750; run();
  var k = C["case"], box = $("#keis");
  if (k && box) {
    ["who", "metric", "before", "after", "period", "quote"].forEach(function (f) { var e = $("[data-k=" + f + "]", box); if (e) { e.textContent = k[f] || ""; e.hidden = !k[f]; } });
    box.hidden = false;
  }
})();
