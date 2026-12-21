/* Замовлення тарифу: рахунок на 50 % або оплата WayForPay, бонус із персональним терміном */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, $$ = X.$$, dlg = $("#rahunok");
  /* Термін бонусу приходить із персонального посилання (сторінка плану) */
  var plan = X.json("d_plan"), live = function () { return plan && plan.e && plan.e * 1000 > Date.now(); };
  function left() { var s = Math.max(0, Math.floor(plan.e - Date.now() / 1000)), h = Math.floor(s / 3600); return h + ":" + String(Math.floor(s % 3600 / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
  $$("[data-bonus]").forEach(function (b) {
    if (!live()) return; b.hidden = false;
    var tick = function () { if (!live()) { b.hidden = true; return; } $(".t", b).textContent = left(); setTimeout(tick, 1000); }; tick();
    var u = new Date(plan.e * 1000); $("[data-until]", b).textContent = u.toLocaleString("uk-UA", { timeZone: "Europe/Kyiv", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  });
  if (!dlg) return;
  var body = $(".dlg-b", dlg), sending = false;
  function form(k) {
    var keys = dlg.dataset.plans.split(",");
    body.innerHTML = '<h2>Рахунок на передоплату</h2><p class="sub">Рахунок і договір надішлю в Telegram. Оплачуєте лише після того, як прочитаєте договір.</p><form novalidate><label class="fld">Що обираєте<select name="plan">' + keys.map(function (p) { return '<option value="' + p + '">' + (p === "audit" ? "Аудит, " + X.money(C.audit.price, "EUR") : C.plans[p].name + ", " + (C.plans[p].from ? "від " : "") + X.money(C.plans[p].price, "EUR")) + "</option>"; }).join("") + '</select></label><p class="pick" aria-live="polite"></p><label class="fld">Ім’я<input name="name" autocomplete="given-name" maxlength="60"></label><label class="fld">Telegram або телефон<input name="contact" autocapitalize="none" spellcheck="false" maxlength="80" placeholder="@nickname або +380…"></label><label class="hp" aria-hidden="true">Не заповнюйте<input name="site" tabindex="-1" autocomplete="off"></label><label class="chk"><input type="checkbox" name="ok"><span>Приймаю <a href="' + X.root + 'oferta/" target="_blank">умови співпраці</a> й <a href="' + X.root + 'privacy/" target="_blank">політику конфіденційності</a></span></label><p class="err" role="alert" hidden></p><button class="btn full" type="submit">Отримати рахунок</button></form>';
    var f = $("form", body), E = f.elements, er = $(".err", body), bt = $("button", f), pk = $(".pick", f);
    E.plan.value = keys.indexOf(k) < 0 ? keys[0] : k; E.name.value = plan && plan.n || "";
    function info() {
      var p = C.plans[E.plan.value];
      pk.textContent = p ? (p.from ? "Точну суму визначаємо після ТЗ. Орієнтовно зараз " : "Зараз ") + X.money(p.price / 2, "EUR") + ", решта після запуску." + (live() ? " Бонус: " + p.bonus + "." : "") : "Оплата повністю. Сума зарахується у вартість будь-якого тарифу.";
      bt.textContent = pay() ? "Перейти до оплати" : "Отримати рахунок";
    }
    function pay() { return E.plan.value === "audit" ? C.audit.pay : C.plans[E.plan.value].pay; }
    E.plan.onchange = info; info();
    f.addEventListener("input", function () { er.hidden = true; $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); }); });
    function bad(m, x) { er.textContent = m; er.hidden = false; x.setAttribute("aria-invalid", "true"); x.focus(); }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (sending || E.site.value) return;
      if (E.name.value.trim().length < 2) return bad("Напишіть ім’я", E.name);
      if (!X.okContact(E.contact.value)) return bad("Потрібен нік у Telegram (@nickname) або номер телефону", E.contact);
      if (!E.ok.checked) return bad("Поставте позначку, щоб прийняти умови", E.ok);
      sending = true; bt.disabled = true; bt.textContent = "Надсилаю…";
      var id = X.uid(), p = C.plans[E.plan.value], nm = p ? p.name : "Аудит", go = pay();
      var txt = "Добрий день! Прошу рахунок: " + nm + ". " + E.name.value.trim();
      X.send({ type: "order", id: id, name: E.name.value.trim(), contact: E.contact.value.trim(), link: "", leads: "", check: nm + (p ? ", " + p.price + " €" : ", " + C.audit.price + " €"), note: "ЗАПИТ НА РАХУНОК: " + nm + (p ? ", передоплата " + p.price / 2 + " €" : "") + (live() && p ? "\nБонус діє: " + p.bonus : "") + (go ? "\nПерейшов до WayForPay" : ""), page: "Дійшло: " + X.page, plan: E.plan.value, bonus: !!live() })
        .then(function () {
          sending = false; X.track("InvoiceRequest", { plan: E.plan.value }, id);
          if (go) { location.href = go; return; }
          body.innerHTML = '<h2>Запит отримано</h2><p class="sub">' + "Тариф «" + nm + "»" + '. Далі так:</p><ol class="list"><li>Надішлю договір і рахунок у Telegram</li><li>Ви читаєте договір і оплачуєте передоплату</li><li>У день оплати отримуєте анкету для ТЗ</li></ol><div class="opts"><a class="btn" target="_blank" rel="noopener" href="' + X.tg(txt) + '">Написати Владиславу</a><button class="btn line" type="button">Закрити</button></div>';
          $("button", body).onclick = function () { dlg.close(); }; $("h2", body).tabIndex = -1; $("h2", body).focus();
        })
        .catch(function () { sending = false; bt.disabled = false; bt.textContent = "Спробувати ще раз"; er.innerHTML = 'Запит не надіслався. Спробуйте ще раз або <a target="_blank" rel="noopener" href="' + X.tg(txt) + '">напишіть у Telegram</a>.'; er.hidden = false; });
    });
  }
  $("[data-close]", dlg).onclick = function () { dlg.close(); };
  D_open();
  function D_open() { document.addEventListener("click", function (e) { var b = e.target.closest("[data-order]"); if (!b) return; form(b.dataset.order); X.openDlg(dlg); X.track("InitiateCheckout", { plan: b.dataset.order }); }); }
})();
