/* Воронка: шлях заявки на першому екрані, калькулятор, кейс, A/B заголовка */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, $$ = X.$$;

  /* A/B заголовка */
  if (C.ab.on) {
    var v = X.get("d_ab") || (Math.random() < 0.5 ? "a" : "b"); X.set("d_ab", v);
    if (v === "b") $("h1").textContent = C.ab.b;
    X.track("ab_view", { variant: v });
  }

  /* Шлях заявки */
  var way = $(".way");
  if (way) {
    var S = {
      no: { rows: [["ok", "18:04", "Ірина питає про програму"], ["bad", "19:31", "Відповіли ціною через півтори години"], ["", "", "Не дійшла"], ["", "", "Не дійшла"]], end: ["no", "Не дійшло", "0 €"] },
      yes: { rows: [["ok", "18:04", "Ірина питає про програму"], ["ok", "18:07", "Менеджер відповів, задача на завтра"], ["ok", "12:00", "Прийшла після нагадування"], ["ok", "14:20", "Підтверджено автоматично"]], end: ["yes", "Дійшло", "450 €"] }
    };
    var li = $$(".st", way), end = $(".end", way), fill = $(".fill", way), tm = [], still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    var play = function (k) {
      tm.forEach(clearTimeout); tm = [];
      $$("[data-way]", way).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.way === k)); });
      li.forEach(function (l, i) { l.className = "st"; $("time", l).textContent = S[k].rows[i][1]; $("span", l).textContent = S[k].rows[i][2]; });
      end.className = "end"; end.children[0].textContent = "У дорозі"; end.children[1].textContent = ""; fill.style.setProperty("--p", 0);
      var n = 0, d = still ? 0 : 620;
      S[k].rows.forEach(function (r, i) {
        if (!r[0]) return; n++;
        tm.push(setTimeout(function () { li[i].classList.add(r[0]); fill.style.setProperty("--p", i / 3); }, d * i + 120));
      });
      tm.push(setTimeout(function () { var e = S[k].end; end.className = "end " + e[0]; end.children[0].textContent = e[1]; end.children[1].textContent = e[2]; }, d * n + 200));
    };
    way.addEventListener("click", function (e) { var b = e.target.closest("[data-way]"); if (b) { clearTimeout(auto); play(b.dataset.way); X.track("hero_way", { state: b.dataset.way }); } });
    play("no");
    var auto = setTimeout(function () { play("yes"); }, still ? 0 : 3600);
  }

  /* Калькулятор: лише арифметика на цифрах відвідувача */
  var c = $("#calc");
  if (c) {
    var L = $("#c-l"), K = $("#c-k"), P = $("#c-p"), touched = false;
    var plural = function (n, a, b, d) { var x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : d; };
    var run = function () {
      var l = +L.value, k = +K.value, p = Math.min(+P.value, l);
      P.max = Math.max(1, Math.min(l, 100)); if (+P.value > l) P.value = l; p = +P.value;
      var back = Math.max(1, Math.round((l - p) * 0.05)); if (l - p <= 0) back = 0;
      [L, K, P].forEach(function (i) { i.style.setProperty("--v", (i.value - i.min) / (i.max - i.min) * 100 + "%"); });
      $("#o-l").textContent = l; $("#o-k").textContent = X.money(k, "EUR"); $("#o-p").textContent = p;
      $("#r-now").textContent = X.money(p * k, "EUR");
      $("#r-lost").textContent = (l - p) + " " + plural(l - p, "людина", "людини", "людей");
      $("#r-back-t").textContent = back ? "Якби дійшли ще " + back + " із них" : "Усі заявки вже оплачують";
      $("#r-back").textContent = back ? "+" + X.money(back * k, "EUR") : "0 €";
      return { leads: l, check: k, paid: p };
    };
    [L, K, P].forEach(function (i) { i.addEventListener("input", function () { touched = true; var r = run(); X.set("d_calc", JSON.stringify(r), sessionStorage); X.once("calc_used"); }); });
    run();
  }

  /* Реальний кейс, коли він з'явиться в config.js */
  var k = C["case"], box = $("#keis");
  if (k && box) {
    ["who", "metric", "before", "after", "period", "quote"].forEach(function (f) { var e = $("[data-k=" + f + "]", box); if (e) { e.textContent = k[f] || ""; e.hidden = !k[f]; } });
    box.hidden = false;
  }
})();
