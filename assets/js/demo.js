/* Живе демо кабінету. Усе пов'язано: заявка → оплата → виплата → звіт. Дані вигадані. */
(function () {
  "use strict";
  var X = window.D, box = X.$(".demo"); if (!box) return;
  var tabs = (box.dataset.tabs || "leads,pay,payout,report").split(","), cur = tabs[0], pct = 10;
  var NAME = { leads: "Заявки", pay: "Оплати", payout: "Виплати", report: "Звіт о 18:00", ai: "ШІ-аналіз дзвінка", ads: "Реклама" };
  var ST = ["Нова", "Відповіли", "Консультація", "Чекає оплату", "Оплачено"], NX = ["Відповісти", "Призначити", "Провести", "Прийняти оплату"];
  var L = [
    { n: "Ірина", s: 3, m: "Марія", e: 450, w: "WayForPay" }, { n: "Олег", s: 1, m: "Андрій", e: 900, w: "Переказ" },
    { n: "Світлана", s: 0, m: "Марія", e: 450, w: "WayForPay" }, { n: "Тарас", s: 2, m: "Андрій", e: 450, w: "Переказ" }
  ];
  var P = [{ n: "Наталя", m: "Марія", e: 900, w: "WayForPay", s: "ok" }, { n: "Богдан", m: "Андрій", e: 450, w: "Переказ", s: "wait" }];
  var m = function (v) { return X.money(v, "EUR"); };
  function sum(f) { return P.filter(f).reduce(function (a, p) { return a + p.e; }, 0); }
  var V = {
    leads: function () {
      return '<p class="hint">Кожна заявка має етап і наступну дію. Натисніть кнопку й проведіть людину до оплати.</p>' + L.map(function (l, i) {
        return '<div class="row"><b>' + l.n + ", " + m(l.e) + '</b><span class="s">' + ST[l.s] + ", веде " + l.m + '<span class="stg">' + [0, 1, 2, 3, 4].map(function (k) { return "<i" + (k <= l.s ? ' class="on"' : "") + "></i>"; }).join("") + "</span></span>" + (l.s < 4 ? '<button class="btn line sm" data-a="next" data-i="' + i + '">' + NX[l.s] + "</button>" : '<span class="tag" style="grid-column:2;grid-row:1/span 2">Дійшло</span>') + "</div>";
      }).join("");
    },
    pay: function () {
      return '<p class="hint">Оплати з WayForPay підтверджуються самі. Переказ чи готівку підтверджує людина.</p>' + P.map(function (p, i) {
        var t = { ok: '<span class="tag">Підтверджено</span>', wait: '<span class="tag w">Чекає на перевірку</span>', back: '<span class="tag r">Повернення</span>' }[p.s];
        return '<div class="row"><b>' + p.n + ", " + m(p.e) + '</b><span class="s">' + p.w + ", " + t + "</span>" + (p.s === "wait" ? '<button class="btn sm" data-a="ok" data-i="' + i + '">Підтвердити</button>' : p.s === "ok" ? '<button class="btn line sm" data-a="back" data-i="' + i + '">Повернення</button>' : "") + "</div>";
      }).join("");
    },
    payout: function () {
      return '<p class="hint">Виплата рахується лише з підтверджених оплат. Оформіть повернення у вкладці «Оплати»: сума зменшиться, але нижче нуля не піде.</p><label class="rng"><span>Відсоток менеджера <output>' + pct + '%</output></span><input type="range" min="5" max="20" value="' + pct + '" data-pct style="--v:' + (pct - 5) / 15 * 100 + '%"></label><table class="pay-t"><tr><th>Менеджер</th><th>Оплачено</th><th>До виплати</th></tr>' + ["Марія", "Андрій"].map(function (n) {
        var s = sum(function (p) { return p.m === n && p.s === "ok"; });
        return "<tr><td>" + n + "</td><td>" + m(s) + '</td><td class="z" data-z="' + n + '">' + m(Math.max(0, s * pct / 100)) + "</td></tr>";
      }).join("") + "</table>";
    },
    report: function () {
      var ok = sum(function (p) { return p.s === "ok"; }), w = sum(function (p) { return p.s === "wait"; });
      return '<p class="hint">Щодня о 18:00 власник отримує одне повідомлення. Цифри тут змінюються разом з іншими вкладками.</p><div class="tg"><div><b>Підсумок дня</b><br>Заявок у роботі: ' + L.filter(function (l) { return l.s < 4; }).length + "<br>Без відповіді: " + L.filter(function (l) { return l.s === 0; }).length + "<br>Підтверджено оплат: " + m(ok) + "<br>Чекає перевірки: " + m(w) + "<br>Виплати менеджерам: " + m(ok * pct / 100) + "<time>18:00</time></div></div>";
    },
    ai: function () {
      return '<p class="hint">Після дзвінка керівник бачить оцінку за вашими критеріями й конкретне місце, де розмова зламалась.</p><b>Дзвінок Андрія з Олегом, 34 хвилини</b>' + [["З’ясував потребу", 80], ["Показав цінність до ціни", 45], ["Відповів на «подумаю»", 30], ["Домовився про наступний крок", 90]].map(function (r) { return '<div class="meter"><span>' + r[0] + "</span><b>" + r[1] + '</b><i style="--w:' + r[1] + "%" + (r[1] < 50 ? ";--c:var(--lost)" : "") + '"></i></div>'; }).join("") + '<p class="quote"><b>21-ша хвилина.</b> Ціну названо раніше, ніж результат програми. Наступного разу спершу повторити ціль клієнта його словами.</p>';
    },
    ads: function () {
      return '<p class="hint">Видно не лише ціну заявки, а скільки коштує людина, що справді заплатила.</p><div class="scrollx"><table class="pay-t"><tr><th>Оголошення</th><th>Заявка</th><th>Клієнт</th><th>Вердикт</th></tr>' + [["Відео з відгуком", 6, 75, "ok", "Лишити"], ["Карусель", 3, 210, "r", "Вимкнути"], ["Сторіс з питанням", 5, 110, "w", "Спостерігати"]].map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + m(r[1]) + '</td><td class="z">' + m(r[2]) + '</td><td><span class="tag ' + r[3] + '">' + r[4] + "</span></td></tr>"; }).join("") + '</table></div><p class="quote">Карусель дає найдешевші заявки й найдорожчих клієнтів. Без зв’язку реклами з оплатами цього не видно.</p>';
    }
  };
  function draw(f) {
    box.innerHTML = '<div class="tabs" role="tablist" aria-label="Розділи кабінету">' + tabs.map(function (t) { return '<button role="tab" id="tab-' + t + '" aria-controls="pane" tabindex="' + (t === cur ? 0 : -1) + '" data-t="' + t + '" aria-selected="' + (t === cur) + '">' + NAME[t] + "</button>"; }).join("") + '</div><div class="pane" id="pane" role="tabpanel" aria-labelledby="tab-' + cur + '">' + V[cur]() + "</div>";
    if (f) { var b = X.$('[data-t="' + cur + '"]', box); b.focus({ preventScroll: true }); var tl = b.parentNode; tl.scrollLeft = b.offsetLeft - 40; }
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var i = +b.dataset.i;
    X.once("demo_used", { page: X.page });
    if (b.dataset.t) { cur = b.dataset.t; X.once("demo_tab", { tab: cur }); return draw(true); }
    if (b.dataset.a === "next") { var l = L[i]; l.s++; if (l.s === 4) P.unshift({ n: l.n, m: l.m, e: l.e, w: l.w, s: l.w === "WayForPay" ? "ok" : "wait" }); }
    if (b.dataset.a === "ok") P[i].s = "ok";
    if (b.dataset.a === "back") P[i].s = "back";
    draw();
    var n = X.$('[data-i="' + i + '"]', box) || X.$("[aria-selected=true]", box); if (n) n.focus({ preventScroll: true });
  });
  box.addEventListener("keydown", function (e) { if (!e.target.dataset.t || !/^Arrow(Left|Right)$/.test(e.key)) return; cur = tabs[(tabs.indexOf(cur) + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; draw(true); });
  box.addEventListener("input", function (e) {
    if (!("pct" in e.target.dataset)) return; pct = +e.target.value; e.target.style.setProperty("--v", (pct - 5) / 15 * 100 + "%"); X.$("output", box).textContent = pct + "%";
    X.$$("[data-z]", box).forEach(function (c) { c.textContent = m(sum(function (p) { return p.m === c.dataset.z && p.s === "ok"; }) * pct / 100); });
  });
  draw();
})();
