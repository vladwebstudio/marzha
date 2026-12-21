/* Пакети: перемикач на телефоні та запит на рахунок */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, $$ = X.$$, dlg = $("#rahunok"), body = $(".dlg-b", dlg), sending = false;
  $$("[data-sw]").forEach(function (b) {
    b.onclick = function () {
      $$("[data-sw]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $$("[data-pk]").forEach(function (p) { p.classList.toggle("on", p.dataset.pk === b.dataset.sw); });
      X.once("pack_view", { plan: b.dataset.sw });
    };
  });
  $("[data-back]", dlg).style.visibility = "hidden"; $(".bar", dlg).style.visibility = "hidden";
  var MODE = { full: "половина на старті, половина після запуску", hold: "бронювання на консультації, решта до старту", now: "повна оплата на консультації" };
  function form(k, m) {
    var p = C.plans[k], sum = p[m], first = m === "full" ? sum / 2 : m === "hold" ? C.deposit : sum, link = p.pay[m];
    body.innerHTML = '<div class="step"><h2>Пакет «' + p.name + '»</h2><p class="pick"><b>' + X.money(sum) + "</b>, " + MODE[m] + ". Зараз до сплати <b>" + X.money(first) + '</b>.</p><p class="sub">Спершу надішлю договір, потім рахунок.</p><form novalidate><label class="fld">Ім’я<input name="name" autocomplete="given-name" maxlength="60"></label><label class="fld">Telegram або телефон<input name="contact" autocapitalize="none" spellcheck="false" maxlength="80" placeholder="@nickname або +380…"></label><label class="hp" aria-hidden="true">Не заповнюйте<input name="site" tabindex="-1" autocomplete="off"></label><label class="chk"><input type="checkbox" name="ok"><span>Приймаю <a href="' + X.root + 'oferta/" target="_blank">умови співпраці</a> й <a href="' + X.root + 'privacy/" target="_blank">політику конфіденційності</a></span></label><p class="err" role="alert" hidden></p><button class="btn full" type="submit">' + (link ? "Перейти до оплати" : "Отримати рахунок") + "</button></form></div>";
    var f = $("form", body), E = f.elements, er = $(".err", body), bt = $("button", f);
    f.addEventListener("input", function () { er.hidden = true; $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); }); });
    function bad(t, x) { er.textContent = t; er.hidden = false; x.setAttribute("aria-invalid", "true"); x.focus(); }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (sending || E.site.value) return;
      if (E.name.value.trim().length < 2) return bad("Напишіть ім’я", E.name);
      if (!X.okContact(E.contact.value)) return bad("Потрібен нік у Telegram (@nickname) або номер телефону", E.contact);
      if (!E.ok.checked) return bad("Поставте позначку, щоб прийняти умови", E.ok);
      sending = true; bt.disabled = true; bt.textContent = "Надсилаю…";
      var id = X.uid(), txt = "Добрий день! Прошу рахунок: пакет «" + p.name + "», " + sum + " €, " + MODE[m] + ". " + E.name.value.trim();
      X.send({ type: "order", id: id, name: E.name.value.trim(), contact: E.contact.value.trim(), link: "", leads: "", check: p.name + ", " + sum + " €", note: "ЗАПИТ НА РАХУНОК: " + p.name + "\nСума " + sum + " €, " + MODE[m] + "\nЗараз: " + first + " €" + (link ? "\nПерейшов до WayForPay" : ""), page: "Маржа: " + X.page, plan: k, mode: m })
        .then(function () {
          sending = false; X.track("InvoiceRequest", { plan: k, mode: m }, id);
          if (link) { location.href = link; return; }
          body.innerHTML = '<div class="step"><h2>Запит отримано</h2><ol class="ol"><li>Надішлю договір у Telegram</li><li>Після вашої згоди виставлю рахунок на ' + X.money(first) + '</li><li>У день оплати отримаєте анкету для старту</li></ol><div class="opts"><a class="btn" target="_blank" rel="noopener" href="' + X.tg(txt) + '">Написати Владиславу</a><button class="btn line" type="button">Закрити</button></div></div>';
          $("button", body).onclick = function () { dlg.close(); }; var h = $("h2", body); h.tabIndex = -1; h.focus();
        })
        .catch(function () { sending = false; bt.disabled = false; bt.textContent = "Спробувати ще раз"; er.innerHTML = 'Запит не надіслався. Спробуйте ще раз або <a target="_blank" rel="noopener" href="' + X.tg(txt) + '">напишіть у Telegram</a>.'; er.hidden = false; });
    });
  }
  $("[data-close]", dlg).onclick = function () { dlg.close(); };
  $$("[data-order]").forEach(function (b) { b.addEventListener("click", function () { var k = b.dataset.order.split("."); form(k[0], k[1]); X.openDlg(dlg); X.track("InitiateCheckout", { plan: k[0], mode: k[1] }); }); });
})();
