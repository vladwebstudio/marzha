/* Сторінка після запису: одразу показує час, у фоні закріплює його на сервері, далі календар, «Привіт» і нагадування */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, L = X.json("d_last", sessionStorage);
  if (!L) { $("#has").hidden = true; $("#none").hidden = false; return; }
  $("#none").hidden = true;
  $("#t-name").textContent = L.name + (L.slot ? ", до зустрічі" : ", заявку отримано");
  var hi = X.tg("Привіт! Це " + L.name + "." + (L.label ? " Мій запис: " + L.label + " (Київ)." : " Підберімо час для консультації."));
  $("#t-conf").href = hi;
  if (C.backendV2) { var bot = $("#t-bot"); bot.hidden = false; bot.href = "https://t.me/" + C.bot + "?start=" + L.id; bot.addEventListener("click", function () { X.track("bot_remind"); }); }
  if (!L.slot) { $("#t-line").textContent = "Час підберемо разом"; $("#t-tz").hidden = true; $("#t-cal").hidden = true; return; }
  $("#t-slot").textContent = L.label;
  var s = new Date(L.slot), e = new Date(+s + 40 * 6e4), f = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ""); };
  var ti = "Консультація «Маржа» з Владиславом", de = "40 хвилин. Посилання на дзвінок надійде в Telegram від @" + C.telegram;
  $("#t-g").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(ti) + "&dates=" + f(s) + "/" + f(e) + "&details=" + encodeURIComponent(de);
  var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Marzha//UA", "BEGIN:VEVENT", "UID:" + L.id + "@marzha", "DTSTAMP:" + f(new Date()), "DTSTART:" + f(s), "DTEND:" + f(e), "SUMMARY:" + ti, "DESCRIPTION:" + de, "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:" + ti, "END:VALARM", "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + ti, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  $("#t-i").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  X.$$("#t-cal a").forEach(function (a) { a.addEventListener("click", function () { X.track("calendar_add"); }); });

  /* Закріплення часу */
  var st = $("#t-st");
  function say(c, h) { st.hidden = false; st.className = "stt " + c; st.innerHTML = h; }
  if (L.send) lock(); else say("ok", "Час закріплено за вами");
  function lock() {
    say("go", "Закріплюю час…");
    X.push(L.send).then(function () {
      L.send = null; X.set("d_last", JSON.stringify(L), sessionStorage);
      ["d_form", "d_saved"].forEach(function (k) { X.set(k, "", sessionStorage); });
      X.track("Schedule", { segment: L.seg }, L.id + "s"); say("ok", "Час закріплено за вами");
    }).catch(function (e) {
      if (e && (e.code === "taken" || e.code === "slot")) {
        X.track("slot_taken"); X.set("d_taken", "Цей час щойно зайняли. Оберіть, будь ласка, інший.", sessionStorage);
        var A = X.json("d_form", sessionStorage) || {}; A.slot = ""; X.set("d_form", JSON.stringify(A), sessionStorage);
        location.replace(X.root + "#zapys"); return;
      }
      X.track("form_fail");
      say("bad", 'Немає зв’язку, час ще не закріплено. <button class="link" type="button">Спробувати ще раз</button> або <a target="_blank" rel="noopener" href="' + hi + '">надішліть його в Telegram</a>.');
      $("button", st).onclick = lock;
    });
  }
})();
