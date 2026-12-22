/* Діагностична карта. Дані лише в localStorage цього браузера. */
(function () {
  "use strict";
  var K = "marzha_karta", D, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  try { D = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { D = {}; }
  D.cur = D.cur || "EUR"; D.rate = D.rate || "48,4"; D.back = D.back || "5";
  var SY = { EUR: "€", UAH: "₴", USD: "$" }, MONEY = ["check", "goal"], MAX = { EUR: 3000, UAH: 150000, USD: 3000 };
  function save() { try { localStorage.setItem(K, JSON.stringify(D)); } catch (e) {} }
  function rate(c) { var u = parseFloat(String(D.rate).replace(",", ".")) || 48.4; return c === "UAH" ? u : c === "USD" ? 1.07 : 1; }
  function num(k) { return Math.max(0, parseFloat(String(D[k] || "").replace(/[^\d.,]/g, "").replace(",", ".")) || 0); }
  function sp(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); }
  function mon(n) { return sp(n) + "\u00a0" + SY[D.cur]; }
  function pl(n, a, b, c) { n = Math.abs(Math.round(n)); var d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; }
  function ppl(n) { return sp(n) + " " + pl(n, "людина", "людини", "людей"); }
  // Проблема → перша дія. Порядок = пріоритет у плані
  var FIX = {
    nolist: ["Один список усіх заявок", "У кожної людини є картка, наступний крок і дата"],
    late: ["Перша відповідь до 15 хвилин", "Готовий текст і зрозуміло, хто сьогодні відповідає"],
    think: ["Три повідомлення після «подумаю»", "День 1, 3 і 7. Нагадує список, а не пам’ять"],
    price: ["Нова відповідь на «скільки коштує»", "Ціна разом із питанням, а не голий прайс"],
    noshow: ["Підтвердження за день і за годину", "Менше порожніх годин у розкладі"],
    pay: ["Рахунок одразу після «так»", "Видно, хто оплатив, а хто чекає реквізити"],
    disc: ["Відповідь на «дорого» без знижки", "Менший варіант або оплата частинами"],
    team: ["Чек-лист дзвінка і щоденний звіт", "Видно, що сказав менеджер і чим закінчилось"]
  };
  function arr(k) { return D[k] || (D[k] = []); }
  function fixes() { return Object.keys(FIX).filter(function (k) { return arr("prob").indexOf(k) >= 0; }); }
  function calc() {
    var L = num("leads"), T = num("talk"), P = num("paid"), C = num("check"), G = num("goal"), M = num("mins"), non = Math.max(0, L - P), hasT = T > 0;
    var bad = P > L && L ? "Оплат більше, ніж заявок. Перевірте цифри." : hasT && T > L && L ? "Розмов більше, ніж заявок. Перевірте цифри." : hasT && P > T ? "Оплат більше, ніж розмов. Можливо, частина купує без розмови: тоді очистьте поле розмов." : "";
    $("#er").textContent = bad; $("#er").hidden = !bad;
    [["#f1", L], ["#f2", T], ["#f3", P]].forEach(function (x) { $(x[0]).style.setProperty("--w", (L ? Math.min(100, x[1] / L * 100) : 100) + "%"); $(x[0] + " b").textContent = sp(x[1]); });
    $("#f2").hidden = $("#l2").hidden = L > 0 && !hasT;
    var a = hasT ? L - T : non, b = hasT ? T - P : 0, ok = L && !bad;
    function loss(el, n, max, t) { el.className = "ls" + (max ? " max" : ""); el.textContent = ""; if (ok && n > 0) { var s = document.createElement("span"); s.textContent = ppl(n) + " " + t; el.appendChild(s); } }
    loss($("#l1"), a, a >= b, hasT ? pl(a, "не дійшла", "не дійшли", "не дійшли") + " до розмови" : pl(a, "не оплатила", "не оплатили", "не оплатили")); loss($("#l2"), b, b > a, pl(b, "поговорила й не оплатила", "поговорили й не оплатили", "поговорили й не оплатили"));
    $("#big").textContent = !ok ? "Впишіть цифри, і тут з’явиться ваша картина." : non === 0 ? "Оплатили всі, хто написав. Тоді справа не в продажах, а в кількості заявок." : "Зі 100 людей оплачує " + sp(P / L * 100) + ". " + (hasT ? (a >= b ? "Найбільше губиться до розмови: справа у відповіді." : "Найбільше губиться після розмови: справа в ціні або нагадуваннях.") : "Впишіть розмови, і побачимо, до чи після них губиться більше.");
    var bk = +D.back, s = ok ? non * bk / 100 * C : 0; $("#ev").textContent = bk === 1 ? "сотий" : Math.round(100 / bk) + "-й"; $("#sum").textContent = (s ? "+" : "") + mon(s); 
    $("#sumt").textContent = s ? "на місяць, якщо дійде " + bk + "% із " + ppl(non).replace("людина", "людини").replace(/людини$/, "людей") + ". Це арифметика, а не обіцянка." : "на місяць. Це арифметика, а не обіцянка.";
    var now = P * C, need = C ? Math.ceil((G - now) / C) : 0, gt = $("#gt");
    gt.innerHTML = !G || !C || !ok ? "Порівняємо з тим, що є зараз." : need <= 0 ? "Зараз <b>" + mon(now) + "</b>. Ціль уже досягнута, поставте вищу." : "Зараз <b>" + mon(now) + "</b>. Потрібно ще <b>" + sp(need) + " " + pl(need, "оплата", "оплати", "оплат") + "</b>. " + (need > non ? "Стільки заявок зараз немає: потрібні ще й нові." : need / non > .15 ? "Це " + sp(need / non * 100) + "% тих, хто не оплатив. Самими нагадуваннями не закрити, потрібні ще заявки або вищий чек." : "Це кожен " + sp(non / need) + "-й із тих, хто вже написав і не оплатив.");
    var H = L * M / 60; $("#tt").innerHTML = H ? "<b>" + sp(H) + " " + pl(H, "година", "години", "годин") + "</b> на місяць, або " + (H >= 8 ? "близько " + sp(H / 8) + " " + pl(H / 8, "робочий день", "робочі дні", "робочих днів") : "менше робочого дня") + "." : "Порахуємо, скільки часу це забирає.";
    $$("[data-r]").forEach(function (r) { var k = r.dataset.r; if (k === "talk") r.max = Math.max(10, L || 500); if (k === "paid") r.max = Math.max(10, hasT ? T : L || 100); if (k === "check") { r.max = MAX[D.cur]; r.step = D.cur === "UAH" ? 500 : 50; } r.value = num(k); r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); });
    var br = $("#back"); br.style.setProperty("--p", (bk - 1) / 19 * 100 + "%");
    var f = fixes(), ol = $("#plan"); ol.textContent = "";
    if (!f.length) { var e = document.createElement("li"); e.className = "em"; e.textContent = "Позначте, що сталося з клієнтом, і план складеться сам."; ol.appendChild(e); }
    f.slice(0, 3).forEach(function (k) { var li = document.createElement("li"), sm = document.createElement("small"); li.textContent = FIX[k][0]; sm.textContent = FIX[k][1]; li.appendChild(sm); ol.appendChild(li); });
    $("#later").textContent = f.length > 3 ? "Потім: " + f.slice(3).map(function (k) { return FIX[k][0].charAt(0).toLowerCase() + FIX[k][0].slice(1); }).join(", ") + "." : "";
    var dl = $("#dl"); dl.textContent = "";
    [["Написали й не оплатили", ok ? ppl(non) : "–"], ["Виручка зараз", ok && C ? mon(now) : "–"], ["Якщо дійде " + bk + "%", s ? "+" + mon(s) + " на місяць" : "–"], ["Перший крок", f.length ? FIX[f[0]][0] : "–"]].forEach(function (x) { var d = document.createElement("div"), t = document.createElement("dt"), v = document.createElement("dd"); t.textContent = x[0]; v.textContent = x[1]; d.appendChild(t); d.appendChild(v); dl.appendChild(d); });
    $("#prog").href = D.team === "4" ? "../premium/" : D.team === "2" ? "../start/" : "../solo/"; $$(".sy").forEach(function (x) { x.textContent = SY[D.cur]; }); $$("[data-c]").forEach(function (x) { x.classList.toggle("on", x.dataset.c === D.cur); x.setAttribute("aria-pressed", x.dataset.c === D.cur); });
    return { L: L, P: P, C: C, non: non, s: s, ok: ok, f: f, now: now };
  }
  function fill() {
    $$("[data-k]").forEach(function (x) { x.value = D[x.dataset.k] || ""; }); $$("[data-n]").forEach(function (x) { x.value = D[x.dataset.n] || ""; });
    $$("[data-one] button").forEach(function (b) { b.setAttribute("aria-pressed", D[b.parentNode.dataset.one] === b.dataset.v); });
    $$("[data-many] button").forEach(function (b) { b.setAttribute("aria-pressed", arr(b.parentNode.dataset.many).indexOf(b.dataset.v || b.textContent) >= 0); }); calc();
  }
  document.addEventListener("input", function (e) {
    var t = e.target, d = t.dataset; if (d.k) D[d.k] = t.value; else if (d.n) D[d.n] = t.value.replace(/[^\d.,]/g, ""); else if (d.r) { D[d.r] = t.value; $('[data-n="' + d.r + '"]').value = t.value; } else return;
    save(); calc();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var p = b.parentNode.dataset, v = b.dataset.v || b.textContent;
    if (p.one) { D[p.one] = D[p.one] === v ? "" : v; save(); fill(); } else if (p.many) { var a = arr(p.many), i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); save(); fill(); }
    else if (b.dataset.c && b.dataset.c !== D.cur) { var q = rate(b.dataset.c) / rate(D.cur); MONEY.forEach(function (k) { var n = num(k) * q; if (n) D[k] = String(n > 1000 ? Math.round(n / 10) * 10 : Math.round(n)); }); D.cur = b.dataset.c; save(); fill(); }
  });
  // Відлік 40 хвилин
  function tick() { var b = $("#tm"); if (!D.t0) return; var s = Math.floor((Date.now() - D.t0) / 1000), l = 2400 - s, a = Math.abs(l); b.textContent = (l < 0 ? "+" : "") + Math.floor(a / 60) + ":" + ("0" + a % 60).slice(-2); b.classList.toggle("late", l < 0); if (s > 14400) { D.t0 = 0; save(); b.textContent = "Почати, 40:00"; b.classList.remove("late"); } }
  $("#tm").onclick = function () { if (!D.t0) { D.t0 = Date.now(); save(); tick(); } }; setInterval(tick, 1000); tick();
  // Копіювання
  function copy(t, b, done) { var o = b.dataset.o || b.textContent; b.dataset.o = o; function ok() { b.textContent = done || "Скопійовано"; setTimeout(function () { b.textContent = o; }, 1600); } function old() { var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); ok(); } navigator.clipboard ? navigator.clipboard.writeText(t).then(ok, old) : old(); }
  $("#cp").onclick = function () {
    var r = calc(), o = [(D.name ? D.name.trim() + ", дякую" : "Дякую") + " за розмову. Коротко, що порахували:"]; if (r.ok) { o.push("• написали " + sp(r.L) + ", оплатили " + sp(r.P)); if (r.s) o.push("• якщо дійде лише " + D.back + "% тих, хто не оплатив, це близько " + mon(r.s) + " на місяць. Це розрахунок, не обіцянка"); }
    if (r.f.length) { o.push("", "Що змінюємо першим:"); r.f.slice(0, 3).forEach(function (k, i) { o.push(i + 1 + ". " + FIX[k][0]); }); } if (D.next) o.push("", "Домовились: " + D.next.trim()); copy(o.join("\n"), this);
  };
  $("#cj").onclick = function () {
    var r = calc(); copy("MARZHA" + JSON.stringify({ name: D.name || "", biz: D.biz || "", leads: r.L || "", paid: r.L ? r.P : "", check: r.C ? Math.round(r.C / rate(D.cur)) : "", team: D.team || "", goal: D.goalt || "", prob: D.pain || "", p1: r.ok && r.non ? ppl(r.non) + " із " + sp(r.L) + " написали й не оплатили" : "", p2: arr("rec").length ? "Клієнти записані: " + arr("rec").join(", ").toLowerCase().replace(/crm/g, "CRM") : "", p3: r.f.length ? FIX[r.f[0]][0] : "", note: [D.tried ? "Пробовали: " + D.tried : "", D.next ? "Договорились: " + D.next : ""].filter(Boolean).join("\n") }), this);
  };
  $("#pr").onclick = function () { print(); };
  $("#cl").onclick = function () { var b = this; if (b.dataset.y) { D = { cur: D.cur, rate: D.rate, back: "5" }; save(); delete b.dataset.y; b.textContent = "Очистити карту"; $("#tm").textContent = "Почати, 40:00"; $("#tm").classList.remove("late"); fill(); scrollTo(0, 0); } else { b.dataset.y = 1; b.textContent = "Точно? Натисніть ще раз"; setTimeout(function () { if (b.dataset.y) { delete b.dataset.y; b.textContent = "Очистити карту"; } }, 4000); } };
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (x) { x.forEach(function (i) { if (i.isIntersecting) $$(".top nav a").forEach(function (a) { a.classList.toggle("on", a.hash === "#" + i.target.id); }); }); }, { rootMargin: "-30% 0px -60%" }); $$("section[id]").forEach(function (s) { io.observe(s); }); }
  fill();
})();
