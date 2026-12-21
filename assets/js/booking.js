/* Запис: три питання → контакт (заявка вже збережена) → вибір часу або Telegram */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, $$ = X.$$, dlg = $("#zapys");
  if (!dlg) return;
  var body = $(".dlg-b", dlg), bar = $(".bar", dlg), back = $("[data-back]", dlg);
  var A = X.json("d_form", sessionStorage) || {}, i = 0, busy = null, sending = false, saved = null, from = "", dir = "";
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
  function hint() { return { "Я сам або сама": "програма «Без втрат», Самостійно або Разом", "1–3 менеджери": "програма «Без втрат», Разом або Під ключ", "4–10 менеджерів": "«Автопілот», Контроль", "Понад 10 менеджерів": "«Автопілот», Масштаб" }[A.team] || ""; }
  function save() { X.set("d_form", JSON.stringify(A), sessionStorage); }
  function el(h) { body.innerHTML = '<div class="step ' + dir + '">' + h + '</div>'; dir = ""; dlg.scrollTop = 0; var t = $("h2", body); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }

  function draw() {
    bar.style.setProperty("--p", (i + 1) / N); back.style.visibility = i && !saved ? "visible" : "hidden";
    X.once("form_step", { step: i + 1 });
    if (i < Q.length) {
      var q = Q[i];
      el("<h2>" + q.h + "</h2>" + (q.s ? '<p class="sub">' + q.s + "</p>" : "") + '<div class="opts">' + q.o.map(function (o) { return '<button class="opt" type="button" aria-pressed="' + (A[q.k] === o) + '">' + o + "</button>"; }).join("") + "</div>");
      $$(".opt", body).forEach(function (b) { b.onclick = function () { A[q.k] = b.textContent; save(); if (A.leads === "Поки жодної" && q.k === "leads") return stop(); i++; draw(); }; });
    } else if (i === Q.length) contact(); else slots();
  }
  function stop() {
    X.track("form_not_fit", { reason: "no_leads" });
    el('<h2>Поки що рано</h2><p class="sub">Я налаштовую шлях від заявки до оплати. Якщо заявок ще немає, спершу потрібні продукт і реклама, а гроші на CRM краще притримати. Повертайтеся, коли буде хоча б 20 заявок на місяць.</p><div class="opts"><a class="btn" href="' + X.tg("Добрий день! Заявок поки немає, але маю питання: ") + '" target="_blank" rel="noopener">Поставити питання в Telegram</a><button class="btn line" type="button">Змінити відповідь</button></div>');
    $("button", body).onclick = draw; back.style.visibility = "visible";
  }
  function text(slot) { return "Добрий день! Хочу на консультацію.\nІм'я: " + (A.name || "") + (slot ? "\nЧас: " + label(slot) + " (Київ)" : "\nПідберімо час, мені зручно: ") + "\nПродаю: " + A.sell + "\nЗаявок на місяць: " + A.leads + "\nВідповідає: " + A.team; }
  /* Крок 4. Дані. Заявка зберігається тут, ще до вибору часу */
  function contact() {
    el('<h2>Куди вам написати?</h2><p class="sub">Далі оберете зручний час.</p><form novalidate><label class="fld">Ім’я<input name="name" autocomplete="given-name" maxlength="60"></label><label class="fld">Telegram або телефон<input name="contact" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" placeholder="@nickname або +380…"></label><label class="hp" aria-hidden="true">Не заповнюйте<input name="site" tabindex="-1" autocomplete="off"></label><label class="chk"><input type="checkbox" name="ok"><span>Погоджуюсь на обробку даних за <a href="' + X.root + 'privacy/" target="_blank">політикою конфіденційності</a></span></label><p class="err" role="alert" hidden></p><button class="btn full" type="submit">Обрати час</button></form>');
    var f = $("form", body), er = $(".err", body), bt = $("button", f);
    f.elements.name.value = A.name || ""; f.elements.contact.value = A.contact || "";
    f.addEventListener("input", function () { A.name = f.elements.name.value; A.contact = f.elements.contact.value; save(); er.hidden = true; $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); }); });
    function bad(m, x) { er.textContent = m; er.hidden = false; x.setAttribute("aria-invalid", "true"); x.focus(); X.track("form_error", { m: m }); }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (sending || f.elements.site.value) return;
      if (f.elements.name.value.trim().length < 2) return bad("Напишіть ім’я", f.elements.name);
      if (!X.okContact(f.elements.contact.value)) return bad("Потрібен нік у Telegram (@nickname) або номер телефону", f.elements.contact);
      if (!f.elements.ok.checked) return bad("Поставте позначку згоди, без неї я не можу зберегти ваш контакт", f.elements.ok);
      sending = true; bt.disabled = true; bt.textContent = "Зберігаю…";
      var id = X.uid(), c = X.json("d_calc", sessionStorage), seg = segment();
      var note = ["ЧАС ЩЕ НЕ ОБРАНО", "Відповідає: " + A.team, "Сегмент " + seg + ", показати: " + hint(), c ? "Калькулятор: " + c.leads + " заявок, чек " + c.check + " €, оплат " + c.paid : "", "Реклама: " + X.utmLine(), C.ab.on ? "Варіант " + X.get("d_ab") : ""].filter(Boolean).join("\n");
      X.send({ type: "lead", id: id, name: A.name.trim(), contact: A.contact.trim(), link: "", leads: A.leads, check: A.sell, note: note, page: "Маржа: консультація", team: A.team, segment: seg, calc: c })
        .then(function () {
          sending = false; saved = { id: id, seg: seg, q: seg !== "C" };
          keep("", "");
          X.track("Lead", { segment: seg }, id); if (seg !== "C") X.track("QualifiedLead", { segment: seg }, id + "q");
          i++; draw();
        })
        .catch(function () {
          sending = false; bt.disabled = false; bt.textContent = "Спробувати ще раз";
          er.innerHTML = 'Заявка не надіслалася. Спробуйте ще раз або <a target="_blank" rel="noopener" href="' + X.tg(text("")) + '">надішліть її в Telegram</a>, відповіді вже вписані.'; er.hidden = false; X.track("form_fail");
        });
    });
  }
  function keep(slot, lab) { X.set("d_last", JSON.stringify({ id: saved.id, slot: slot, label: lab, name: A.name.trim(), seg: saved.seg }), sessionStorage); }
  /* Крок 5. Час */
  function slots() {
    var ds = days(), cur = ds.filter(function (d) { return d.key === A.day; })[0] || ds[0];
    if (!ds.length) return done();
    el('<h2>Оберіть час</h2><p class="sub">Дані збережено. Розмова 30–40 хвилин, час за Києвом.</p><div class="days">' + ds.map(function (d) { return '<button class="day" type="button" data-d="' + d.key + '" aria-pressed="' + (d === cur) + '">' + d.w + "<small>" + d.n + "</small></button>"; }).join("") + '</div><div class="slots">' + cur.s.map(function (s) { var iso = s.d.toISOString(), l = local(iso); return '<button class="slot" type="button" data-s="' + iso + '">' + s.t + (l ? "<small>у вас " + l + "</small>" : "") + "</button>"; }).join("") + '</div><p class="err" role="alert" hidden></p><p class="pick">Немає зручного часу? <a target="_blank" rel="noopener" data-no href="' + X.tg(text("")) + '"><b>Напишіть мені в Telegram</b></a>, підберемо разом.</p>');
    $$(".day", body).forEach(function (b) { b.onclick = function () { A.day = b.dataset.d; save(); $(".step", body).style.animation = "none"; slots(); }; });
    $("[data-no]", body).onclick = function () { X.track("slot_none"); setTimeout(done, 400); };
    $$(".slot", body).forEach(function (b) {
      b.onclick = function () {
        if (sending) return; sending = true; b.setAttribute("aria-pressed", "true"); $$(".slot,.day", body).forEach(function (x) { x.disabled = true; });
        var iso = b.dataset.s, lab = label(iso);
        X.send({ type: "slot", id: saved.id, name: A.name.trim(), contact: A.contact.trim(), link: "", leads: A.leads, check: A.sell, note: "ОБРАНО ЧАС: " + lab + " (Київ)\nСегмент " + saved.seg, page: "Маржа: час консультації", slot: iso, slotLabel: lab })
          .then(function () { keep(iso, lab); X.track("Schedule", { segment: saved.seg }, saved.id + "s"); done(); })
          .catch(function () {
            sending = false; $$(".slot,.day", body).forEach(function (x) { x.disabled = false; }); b.removeAttribute("aria-pressed");
            var er = $(".err", body); er.innerHTML = 'Час не зберігся. Натисніть ще раз або <a target="_blank" rel="noopener" href="' + X.tg(text(iso)) + '">надішліть його в Telegram</a>.'; er.hidden = false;
          });
      };
    });
  }
  function done() { X.set("d_form", "", sessionStorage); location.href = X.root + "dyakuyu/"; }
  back.onclick = function () { if (i) { i--; dir = "back"; draw(); } };
  $("[data-close]", dlg).onclick = function () { dlg.close(); };
  dlg.addEventListener("close", function () { X.track("form_close", { step: i + 1 }); });
  function open(place) { from = place; if (!saved) { i = 0; while (i < Q.length && A[Q[i].k] && A[Q[i].k] !== "Поки жодної") i++; } X.openDlg(dlg); draw(); X.track("form_open", { place: from }); }
  $$("[data-book]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); open(b.dataset.cta || ""); }); });
  if (location.hash === "#zapys") open("link");
  if (C.backendV2) fetch(C.endpoint + "?action=busy").then(function (r) { return r.json(); }).then(function (j) { busy = j.busy || []; if (dlg.open && saved && !sending) slots(); }).catch(function () {});
})();
