/* Запис: три питання → контакт (заявка йде у фоні) → день → час → перевірка → «Надіслати запис».
   Людина ніде не чекає: вільний час підвантажується, поки вона відповідає, а запис закріплюється вже на сторінці «дякую».
   Сам сайт нікуди не перекидає: кожен крок робить людина. */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, $$ = X.$$, dlg = $("#zapys");
  if (!dlg) return;
  var body = $(".dlg-b", dlg), bar = $(".bar", dlg), back = $("[data-back]", dlg);
  var A = X.json("d_form", sessionStorage) || {}, i = 0, open = null, taken = "", saved = X.json("d_saved", sessionStorage), from = "", dir = "", wait = false, lost = false, fail = false;
  var Q = [
    { k: "sell", h: "Що ви продаєте?", s: "Три короткі питання, і оберете час консультації.", o: ["Курс або програму", "Консультації, наставництво", "Навчання в онлайн-школі", "Інші послуги"] },
    { k: "leads", h: "Скільки заявок приходить за місяць?", s: "Приблизно, з усіх джерел разом.", o: ["Поки жодної", "До 20", "20–50", "50–150", "Понад 150"] },
    { k: "team", h: "Хто відповідає на заявки?", o: ["Я сам або сама", "1–3 менеджери", "4–10 менеджерів", "Понад 10 менеджерів"] }
  ];
  var N = Q.length + 4;
  var DAY = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"], MON = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];

  /* Час за Києвом у будь-якому поясі відвідувача */
  function parts(d) { var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Kyiv", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(d).forEach(function (p) { o[p.type] = +p.value; }); return o; }
  function kyiv(y, m, d, h, mi) { var g = Date.UTC(y, m, d, h, mi), p = parts(new Date(g)); return new Date(2 * g - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute)); }
  /* Дні й години. Є бот розкладу: беремо лише відкритий у ньому час. Немає: розклад із config.js */
  function days() {
    var min = Date.now() + C.schedule.minHoursAhead * 36e5, list = [], out = [], n = parts(new Date());
    if (C.backendV2) list = (open || []).map(function (x) { return new Date(x); });
    else for (var a = 0; a < 21; a++) {
      var u = new Date(Date.UTC(n.year, n.month - 1, n.day + a));
      if (C.schedule.days.indexOf(u.getUTCDay() || 7) >= 0) C.schedule.times.forEach(function (t) { var q = t.split(":"); list.push(kyiv(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), +q[0], +q[1])); });
    }
    list.filter(function (d) { return +d > min; }).sort(function (a, b) { return a - b; }).forEach(function (d) {
      var p = parts(d), u = new Date(Date.UTC(p.year, p.month - 1, p.day)), k = u.toISOString().slice(0, 10), z = out[out.length - 1];
      if (!z || z.key !== k) { if (out.length === C.schedule.showDays) { out.full = 1; return; } if (out.full) return; z = { key: k, w: DAY[u.getUTCDay()], n: p.day + " " + MON[p.month - 1], s: [] }; out.push(z); }
      z.s.push(d);
    });
    var t = Date.UTC(n.year, n.month - 1, n.day);
    out.forEach(function (z) { var g = (Date.parse(z.key) - t) / 864e5; if (g < 2) z.w = g ? "завтра" : "сьогодні"; });
    return out;
  }
  function hm(d) { var p = parts(d); return String(p.hour).padStart(2, "0") + ":" + String(p.minute).padStart(2, "0"); }
  function label(iso) { var p = parts(new Date(iso)), u = new Date(Date.UTC(p.year, p.month - 1, p.day)); return DAY[u.getUTCDay()] + ", " + p.day + " " + MON[p.month - 1] + ", " + String(p.hour).padStart(2, "0") + ":" + String(p.minute).padStart(2, "0"); }
  function segment() { return /^(4|Понад 10)/.test(A.team || "") ? "A" : /^(До 20|Поки)/.test(A.leads || "") ? "C" : "B"; }
  function hint() { return { "Я сам або сама": "«Продажі соло», Порядок або Система", "1–3 менеджери": "«Продажі без втрат», Разом або Під ключ", "4–10 менеджерів": "«Продажі на автопілоті», Контроль", "Понад 10 менеджерів": "«Продажі на автопілоті», Масштаб" }[A.team] || ""; }
  function save() { X.set("d_form", JSON.stringify(A), sessionStorage); }
  function el(h) { body.innerHTML = '<div class="step ' + dir + '">' + h + '</div>'; dir = ""; dlg.scrollTop = 0; var t = $("h2", body); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }

  function draw() {
    bar.style.setProperty("--p", (i + 1) / N); back.style.visibility = i && !(saved && i <= Q.length + 1) ? "visible" : "hidden";
    X.once("form_step", { step: i + 1 });
    if (i < Q.length) {
      var q = Q[i];
      el("<h2>" + q.h + "</h2>" + (q.s ? '<p class="sub">' + q.s + "</p>" : "") + '<div class="opts">' + q.o.map(function (o) { return '<button class="opt" type="button" aria-pressed="' + (A[q.k] === o) + '">' + o + "</button>"; }).join("") + "</div>");
      $$(".opt", body).forEach(function (b) { b.onclick = function () { A[q.k] = b.textContent; save(); if (A.leads === "Поки жодної" && q.k === "leads") return stop(); i++; draw(); }; });
    } else if (i === Q.length) contact(); else if (i === Q.length + 1) day(); else if (i === Q.length + 2) time(); else review();
    warn();
  }
  function stop() {
    X.track("form_not_fit", { reason: "no_leads" });
    el('<h2>Поки що рано</h2><p class="sub">Я налаштовую шлях від заявки до оплати. Якщо заявок ще немає, спершу потрібні продукт і реклама, а гроші на CRM краще притримати. Повертайтеся, коли буде хоча б 20 заявок на місяць.</p><div class="opts"><a class="btn" href="' + X.tg("Добрий день! Заявок поки немає, але маю питання: ") + '" target="_blank" rel="noopener">Поставити питання в Telegram</a><button class="btn line" type="button">Змінити відповідь</button></div>');
    $("button", body).onclick = draw; back.style.visibility = "visible";
  }
  function text(slot) { return "Добрий день! Хочу на консультацію.\nІм'я: " + (A.name || "") + (slot ? "\nЧас: " + label(slot) + " (Київ)" : "\nПідберімо час, мені зручно: ") + "\nПродаю: " + A.sell + "\nЗаявок на місяць: " + A.leads + "\nВідповідає: " + A.team; }
  /* Крок 4. Дані. Заявка зберігається тут, ще до вибору часу */
  function contact() {
    el('<h2>Куди вам написати?</h2><p class="sub">Далі оберете зручний день і час.</p><form novalidate><label class="fld">Ім’я<input name="name" autocomplete="given-name" maxlength="60"></label><label class="fld">Telegram або телефон<input name="contact" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" placeholder="@nickname або +380…"></label><label class="hp" aria-hidden="true">Не заповнюйте<input name="site" tabindex="-1" autocomplete="off"></label><label class="chk"><input type="checkbox" name="ok"><span>Погоджуюсь на обробку даних за <a href="' + X.root + 'privacy/" target="_blank">політикою конфіденційності</a></span></label><p class="err" role="alert" hidden></p><button class="btn full" type="submit">Обрати день</button></form>');
    var f = $("form", body), er = $(".err", body), bt = $("button", f);
    f.elements.name.value = A.name || ""; f.elements.contact.value = A.contact || "";
    f.addEventListener("input", function () { A.name = f.elements.name.value; A.contact = f.elements.contact.value; save(); er.hidden = true; $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); }); });
    function bad(m, x) { er.textContent = m; er.hidden = false; x.setAttribute("aria-invalid", "true"); x.focus(); X.track("form_error", { m: m }); }
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (f.elements.site.value) return;
      if (!/[a-zа-яіїєґё]{2}/i.test(f.elements.name.value)) return bad("Напишіть ім’я", f.elements.name);
      if (!X.okContact(f.elements.contact.value)) return bad("Потрібен нік у Telegram (@nickname) або номер телефону", f.elements.contact);
      if (!f.elements.ok.checked) return bad("Поставте позначку згоди, без неї я не можу зберегти ваш контакт", f.elements.ok);
      var id = X.uid(), c = X.json("d_calc", sessionStorage), seg = segment();
      var note = ["ЧАС ЩЕ НЕ ОБРАНО", "Відповідає: " + A.team, "Сегмент " + seg + ", показати: " + hint(), c ? "Калькулятор: " + c.leads + " заявок, чек " + c.check + " €, оплат " + c.paid : "", "Реклама: " + X.utmLine(), C.ab.on ? "Варіант " + X.get("d_ab") : ""].filter(Boolean).join("\n");
      saved = { id: id, seg: seg, lead: { name: A.name.trim(), contact: A.contact.trim(), link: "", leads: A.leads, check: A.sell, team: A.team, segment: seg, calc: c }, note: note, path: X.journey() };
      X.set("d_saved", JSON.stringify(saved), sessionStorage); keep("", "");
      X.track("Lead", { segment: seg }, id); if (seg !== "C") X.track("QualifiedLead", { segment: seg }, id + "q");
      lead(); i++; draw();
    });
  }
  /* Заявка йде у фоні. Якщо після трьох спроб не пройшла, чесно кажемо про це на поточному кроці */
  function lead() {
    lost = false; warn();
    if (window.clarity) window.clarity("set", "lead", saved.id);
    X.push(Object.assign({ type: "lead", id: saved.id, path: saved.path, note: saved.note, page: "Маржа: консультація" }, saved.lead))
      .catch(function () { lost = true; X.track("form_fail"); warn(); });
  }
  function warn() {
    var o = $(".lost", dlg); if (o) o.remove();
    if (!lost || !dlg.open || i <= Q.length) return;
    var p = document.createElement("p"); p.className = "err lost"; p.setAttribute("role", "alert");
    p.innerHTML = 'Заявка не надіслалася: немає зв’язку. <button class="link" type="button">Спробувати ще раз</button> або <a target="_blank" rel="noopener" href="' + X.tg(text(A.slot || "")) + '">надішліть її в Telegram</a>, відповіді вже вписані.';
    $("button", p).onclick = lead; body.appendChild(p);
  }
  function keep(slot, lab, send) { X.set("d_last", JSON.stringify({ id: saved.id, slot: slot, label: lab, name: A.name.trim(), seg: saved.seg, send: send || null }), sessionStorage); }
  function picked() { return days().filter(function (d) { return d.key === A.day; })[0]; }
  function other(t) { return '<p class="pick">' + t + ' <a target="_blank" rel="noopener" data-no href="' + X.tg(text("")) + '"><b>Напишіть мені в Telegram</b></a>, підберемо разом.</p>'; }
  function no() { var a = $("[data-no]", body); if (a) a.addEventListener("click", function () { X.track("slot_none"); }); }
  /* Крок 5. День */
  function day() {
    if (C.backendV2 && !open && fail) {
      el('<h2>Графік не завантажився</h2><p class="sub">Схоже, слабкий зв’язок. Ваші дані вже збережено.</p><div class="opts"><button class="btn" type="button" data-re>Спробувати ще раз</button></div>' + other("Не хочете чекати?"));
      $("[data-re]", body).onclick = function () { fail = false; draw(); }; return no();
    }
    if (C.backendV2 && !open) { el('<h2>Оберіть день</h2><p class="sub">Дивлюсь вільний час…</p><div class="days sk" aria-hidden="true">' + "<i></i>".repeat(9) + "</div>"); return load(); }
    var ds = days();
    if (!ds.length) { el('<h2>Вільних днів поки немає</h2><p class="sub">Ваші дані збережено. Напишіть мені, і знайдемо час.</p><div class="opts"><a class="btn" target="_blank" rel="noopener" data-no href="' + X.tg(text("")) + '">Написати в Telegram</a></div>'); return no(); }
    el('<h2>Оберіть день</h2><p class="sub">' + (taken || "Коли вам зручно поговорити 40 хвилин?") + '</p><div class="days">' + ds.map(function (d) { return '<button class="day" type="button" data-d="' + d.key + '" aria-pressed="' + (d.key === A.day) + '">' + d.w + "<small>" + d.n + "</small></button>"; }).join("") + "</div>" + other("Жоден день не підходить?"));
    taken = ""; no();
    $$(".day", body).forEach(function (b) { b.onclick = function () { if (A.day !== b.dataset.d) A.slot = ""; A.day = b.dataset.d; save(); i++; draw(); }; });
  }
  /* Крок 6. Час */
  function time() {
    var d = picked(); if (!d) { i--; return draw(); }
    el('<h2>Оберіть час за Києвом</h2><p class="sub"><b>' + d.w + ", " + d.n + '</b></p><div class="slots">' + d.s.map(function (x) { var iso = x.toISOString(); return '<button class="slot" type="button" data-s="' + iso + '" aria-pressed="' + (iso === A.slot) + '">' + hm(x) + "</button>"; }).join("") + '</div><button class="link" type="button" data-prev>Обрати інший день</button>' + other("Жодна година не підходить?"));
    no(); $("[data-prev]", body).onclick = prev;
    $$(".slot", body).forEach(function (b) { b.onclick = function () { A.slot = b.dataset.s; save(); i++; draw(); load(); }; });
  }
  /* Крок 7. Перевірка. Запис надсилає лише ця кнопка */
  function esc(t) { var x = document.createElement("i"); x.textContent = t; return x.innerHTML; }
  function review() {
    if (!A.slot || !picked()) { i = Q.length + 1; return draw(); }
    var lab = label(A.slot);
    el('<h2>Перевірте запис</h2><dl class="rev"><div><dt>День і час</dt><dd>' + lab + " за Києвом" + "</dd></div><div><dt>Ім’я</dt><dd data-clarity-mask=\"true\">" + esc(A.name.trim()) + "</dd></div><div><dt>Контакт</dt><dd data-clarity-mask=\"true\">" + esc(A.contact.trim()) + '</dd></div></dl><p class="err" role="alert" hidden></p><button class="btn full" type="button" data-send>Надіслати запис</button><button class="link" type="button" data-prev>Змінити день або час</button>');
    $("[data-prev]", body).onclick = function () { i = Q.length + 1; dir = "back"; draw(); };
    $("[data-send]", body).onclick = function () {
      if (C.backendV2 && open && !fits()) return busy();
      /* Дані вже перевірені, тому показуємо «дякую» одразу. Закріплює час сторінка dyakuyu/ і сама скаже, якщо його встигли зайняти */
      keep(A.slot, lab, Object.assign({}, saved.lead, { type: "slot", id: saved.id, path: saved.path, note: "ОБРАНО ЧАС: " + lab + " (Київ)\n" + saved.note.replace(/^ЧАС ЩЕ НЕ ОБРАНО\n/, ""), page: "Маржа: час консультації", slot: A.slot, slotLabel: lab }));
      location.href = X.root + "dyakuyu/";
    };
  }
  function fits() { return open.some(function (x) { return +new Date(x) === +new Date(A.slot); }); }
  function busy() { A.slot = ""; save(); taken = "Цей час щойно зайняли. Оберіть, будь ласка, інший."; i = Q.length + 1; X.track("slot_taken"); draw(); }
  /* Вільний час: починаємо вантажити, щойно відкрилося вікно, і тихо оновлюємо перед перевіркою */
  function ask(n) {
    var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 15000);
    return fetch(C.endpoint + "?action=slots", { signal: ctl.signal }).then(function (r) { return r.json(); }).then(function (j) { clearTimeout(tm); if (!j || !j.slots) throw 0; return j.slots; })
      .catch(function (e) { clearTimeout(tm); if (n) throw e; return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return ask(1); }); });
  }
  function load() {
    if (!C.backendV2 || wait) return; wait = true;
    ask(0).then(function (l) { open = l; fail = false; }, function () { fail = !open; })
      .then(function () { wait = false; near_(); if (!dlg.open || !saved) return; if (i === Q.length + 1 && $(".sk", body)) draw(); else if (i === N - 1 && A.slot && !fits()) busy(); });
  }
  /* «Найближчий час» на першому екрані й унизу сторінки: лише якщо графік справді відповів */
  function near_() { var d = days()[0]; $$("[data-near]").forEach(function (e) { e.textContent = d ? "Найближчий час: " + d.w + ", " + d.n + ", " + hm(d.s[0]) : ""; }); }
  function prev() { if (i) { i--; dir = "back"; draw(); } }
  back.onclick = prev;
  $("[data-close]", dlg).onclick = function () { dlg.close(); };
  dlg.addEventListener("close", function () { X.track("form_close", { step: i + 1 }); });
  function show(place) { from = place; load(); near(); if (saved) i = Math.max(i, Q.length + 1); else { i = 0; while (i < Q.length && A[Q[i].k] && A[Q[i].k] !== "Поки жодної") i++; } X.openDlg(dlg); draw(); X.track("form_open", { place: from }); }
  function near() { if ($("link[rel=prefetch]")) return; ["dyakuyu/", "assets/js/thanks.js"].forEach(function (u) { var l = document.createElement("link"); l.rel = "prefetch"; l.href = X.root + u; document.head.appendChild(l); }); }
  $$("[data-book]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); show(b.dataset.cta || ""); }); });
  addEventListener("load", function () { setTimeout(function () { if (!open) load(); }, 1200); });
  if (location.hash === "#zapys") { taken = X.get("d_taken", sessionStorage) || ""; X.set("d_taken", "", sessionStorage); show("link"); }
})();
