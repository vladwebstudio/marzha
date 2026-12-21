/* Запис на консультацію: 5 коротких екранів, кваліфікація, вибір часу, відправка */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, $$ = X.$$, dlg = $("#zapys");
  if (!dlg) return;
  var body = $(".dlg-b", dlg), bar = $(".bar", dlg), back = $("[data-back]", dlg);
  var A = X.json("d_form", sessionStorage) || {}, i = 0, busy = null, sending = false, done = false, from = "";
  var Q = [
    { k: "sell", h: "Що ви продаєте?", o: ["Курс або програму", "Консультації, наставництво", "Навчання в онлайн-школі", "Інші послуги"] },
    { k: "leads", h: "Скільки заявок приходить за місяць?", s: "Приблизно, з усіх джерел разом.", o: ["Поки жодної", "До 20", "20–50", "50–150", "Понад 150"] },
    { k: "team", h: "Хто відповідає на заявки?", o: ["Я сам або сама", "1–3 менеджери", "4–10 менеджерів", "Понад 10 менеджерів"] }
  ];
  var N = Q.length + 2;
  var DAY = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"], MON = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];

  /* Час за Києвом у будь-якому поясі відвідувача */
  function parts(d) { var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Kyiv", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(d).forEach(function (p) { o[p.type] = +p.value; }); return o; }
  function kyiv(y, m, d, h, mi) { var g = Date.UTC(y, m, d, h, mi), p = parts(new Date(g)); return new Date(2 * g - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute)); }
  function days() {
    var n = parts(new Date()), out = [], min = Date.now() + C.schedule.minHoursAhead * 36e5;
    for (var a = 0; a < 21 && out.length < C.schedule.showDays; a++) {
      var u = new Date(Date.UTC(n.year, n.month - 1, n.day + a)), w = u.getUTCDay();
      if (C.schedule.days.indexOf(w || 7) < 0) continue;
      var s = C.schedule.times.map(function (t) { var q = t.split(":"); return { t: t, d: kyiv(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), +q[0], +q[1]) }; })
        .filter(function (x) { return +x.d > min && (busy || []).indexOf(x.d.toISOString()) < 0; });
      if (s.length) out.push({ key: u.toISOString().slice(0, 10), w: a === 1 ? "завтра" : a === 0 ? "сьогодні" : DAY[w], n: u.getUTCDate() + " " + MON[u.getUTCMonth()], s: s });
    }
    return out;
  }
  function label(iso) { var p = parts(new Date(iso)), u = new Date(Date.UTC(p.year, p.month - 1, p.day)); return DAY[u.getUTCDay()] + ", " + p.day + " " + MON[p.month - 1] + ", " + String(p.hour).padStart(2, "0") + ":" + String(p.minute).padStart(2, "0"); }
  function local(iso) { var d = new Date(iso), p = parts(d); return d.getHours() === p.hour ? "" : String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function segment() { return /^(4|Понад 10)/.test(A.team || "") ? "A" : /^(До 20|Поки)/.test(A.leads || "") ? "C" : "B"; }
  function hint() { return { "Я сам або сама": "Старт", "1–3 менеджери": "Стандарт / Про", "4–10 менеджерів": "Преміум", "Понад 10 менеджерів": "Преміум+" }[A.team] || ""; }
  function save() { X.set("d_form", JSON.stringify(A), sessionStorage); }
  function el(h) { body.innerHTML = h; dlg.scrollTop = 0; var t = $("h2", body); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }

  function draw() {
    bar.style.setProperty("--p", (i + 1) / N); back.style.visibility = i ? "visible" : "hidden";
    X.once("form_step", { step: i + 1 });
    if (i < Q.length) {
      var q = Q[i];
      el("<h2>" + q.h + "</h2>" + (q.s ? '<p class="sub">' + q.s + "</p>" : "") + '<div class="opts">' + q.o.map(function (o) { return '<button class="opt" type="button" aria-pressed="' + (A[q.k] === o) + '">' + o + "</button>"; }).join("") + "</div>");
      $$(".opt", body).forEach(function (b) { b.onclick = function () { A[q.k] = b.textContent; save(); if (A.leads === "Поки жодної" && q.k === "leads") return stop(); i++; draw(); }; });
    } else if (i === Q.length) slots(); else contact();
  }
  function stop() {
    X.track("form_not_fit", { reason: "no_leads" });
    el('<h2>Поки що рано</h2><p class="sub">Я налаштовую шлях від заявки до оплати. Якщо заявок ще немає, спершу потрібні продукт і реклама, а гроші на CRM краще притримати. Повертайтеся, коли буде хоча б 20 заявок на місяць.</p><div class="opts"><a class="btn" href="' + X.tg("Добрий день! Заявок поки немає, але маю питання: ") + '" target="_blank" rel="noopener">Поставити питання в Telegram</a><button class="btn line" type="button">Змінити відповідь</button></div>');
    $("button", body).onclick = draw; back.style.visibility = "visible";
  }
  function slots() {
    var ds = days(), cur = ds.filter(function (d) { return d.key === A.day; })[0] || ds[0];
    if (!ds.length) { A.slot = ""; i++; return draw(); }
    el('<h2>Коли вам зручно?</h2><p class="sub">30–40 хвилин, Zoom або Telegram. Час за Києвом.</p><div class="days">' + ds.map(function (d) { return '<button class="day" type="button" data-d="' + d.key + '" aria-pressed="' + (d === cur) + '">' + d.w + "<small>" + d.n + "</small></button>"; }).join("") + '</div><div class="slots">' + cur.s.map(function (s) { var iso = s.d.toISOString(), l = local(iso); return '<button class="slot" type="button" data-s="' + iso + '" aria-pressed="' + (A.slot === iso) + '">' + s.t + (l ? '<small style="display:block;font-weight:400;font-size:14px">у вас ' + l + "</small>" : "") + "</button>"; }).join("") + '</div><button class="link" type="button" data-any>Жоден час не підходить</button>');
    $$(".day", body).forEach(function (b) { b.onclick = function () { A.day = b.dataset.d; save(); slots(); }; });
    $$(".slot", body).forEach(function (b) { b.onclick = function () { A.slot = b.dataset.s; A.day = cur.key; save(); i++; draw(); }; });
    $("[data-any]", body).onclick = function () { A.slot = ""; save(); i++; draw(); };
  }
  function text() { return "Добрий день! Хочу на консультацію.\nІм'я: " + (A.name || "") + "\nЧас: " + (A.slot ? label(A.slot) + " (Київ)" : "підберемо разом") + "\nПродаю: " + A.sell + "\nЗаявок на місяць: " + A.leads + "\nВідповідає: " + A.team; }
  function contact() {
    el('<h2>Куди написати?</h2><p class="pick">' + (A.slot ? "<b>" + label(A.slot) + "</b> за Києвом" : "Час підберемо в листуванні") + '</p><form novalidate><label class="fld">Ім’я<input name="name" autocomplete="given-name" maxlength="60"></label><label class="fld">Telegram або телефон<input name="contact" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" placeholder="@nickname або +380…"></label><label class="hp" aria-hidden="true">Не заповнюйте<input name="site" tabindex="-1" autocomplete="off"></label><label class="chk"><input type="checkbox" name="ok"><span>Згоден або згодна на обробку даних за <a href="' + X.root + 'privacy/" target="_blank">політикою конфіденційності</a></span></label><p class="err" role="alert" hidden></p><button class="btn full" type="submit">Записатися на консультацію</button></form>');
    var f = $("form", body), er = $(".err", body), bt = $("button", f);
    f.elements.name.value = A.name || ""; f.elements.contact.value = A.contact || "";
    f.addEventListener("input", function () { A.name = f.elements.name.value; A.contact = f.elements.contact.value; save(); er.hidden = true; $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); }); });
    function bad(m, x) { er.textContent = m; er.hidden = false; if (x) { x.setAttribute("aria-invalid", "true"); x.focus(); } X.track("form_error", { m: m }); }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (sending) return;
      if (f.elements.site.value) return;
      if (f.elements.name.value.trim().length < 2) return bad("Напишіть ім’я", f.elements.name);
      if (!X.okContact(f.elements.contact.value)) return bad("Потрібен нік у Telegram (@nickname) або номер телефону", f.elements.contact);
      if (!f.elements.ok.checked) return bad("Поставте позначку згоди, без неї я не можу зберегти ваш контакт", f.elements.ok);
      sending = true; bt.disabled = true; bt.textContent = "Надсилаю…";
      var id = X.uid(), c = X.json("d_calc", sessionStorage), seg = segment();
      var note = ["Консультація: " + (A.slot ? label(A.slot) + " (Київ)" : "час узгодити"), "Відповідає: " + A.team, "Сегмент " + seg + (hint() ? ", дивитись " + hint() : ""), c ? "Калькулятор: " + c.leads + " заявок, чек " + c.check + " €, оплат " + c.paid : "", "Реклама: " + X.utmLine(), C.ab.on ? "Варіант " + X.get("d_ab") : ""].filter(Boolean).join("\n");
      X.send({ type: "lead", id: id, name: A.name.trim(), contact: A.contact.trim(), link: "", leads: A.leads, check: A.sell, note: note, page: "Дійшло: консультація", slot: A.slot || "", slotLabel: A.slot ? label(A.slot) : "", team: A.team, segment: seg, calc: c })
        .then(function () {
          done = true;
          X.set("d_last", JSON.stringify({ id: id, slot: A.slot || "", label: A.slot ? label(A.slot) : "", name: A.name.trim(), text: text(), q: seg !== "C", seg: seg }), sessionStorage);
          X.set("d_form", "", sessionStorage);
          location.href = X.root + "dyakuyu/";
        })
        .catch(function () {
          sending = false; bt.disabled = false; bt.textContent = "Спробувати ще раз";
          er.innerHTML = 'Заявка не надіслалася. Спробуйте ще раз або <a target="_blank" rel="noopener" href="' + X.tg(text()) + '">надішліть її в Telegram</a>, відповіді вже вписані.'; er.hidden = false; X.track("form_fail");
        });
    });
  }
  back.onclick = function () { if (i) { i--; draw(); } };
  $("[data-close]", dlg).onclick = function () { dlg.close(); };
  dlg.addEventListener("close", function () { if (!done) X.track("form_close", { step: i + 1 }); });
  function open(place) { from = place; i = 0; while (i < Q.length && A[Q[i].k] && A[Q[i].k] !== "Поки жодної") i++; if (i === Q.length && A.slot && +new Date(A.slot) < Date.now()) A.slot = ""; X.openDlg(dlg); draw(); X.track("form_open", { place: from }); }
  $$("[data-book]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); open(b.dataset.cta || ""); }); });
  if (location.hash === "#zapys") open("link");
  if (C.backendV2) fetch(C.endpoint + "?action=busy").then(function (r) { return r.json(); }).then(function (j) { busy = j.busy || []; if (dlg.open && i === Q.length) slots(); }).catch(function () {});
})();
