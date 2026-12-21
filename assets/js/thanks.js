/* Сторінка після запису: час, календар, підтвердження */
(function () {
  "use strict";
  var C = window.DC, X = window.D, $ = X.$, L = X.json("d_last", sessionStorage);
  if (!L) { $("#has").hidden = true; $("#none").hidden = false; return; }
  $("#none").hidden = true;
  $("#t-name").textContent = L.name + ", заявку отримано";
  $("#t-conf").href = X.tg("Привіт! Це " + L.name + "." + (L.label ? " Мій запис: " + L.label + " (Київ)." : " Підберімо час для консультації."));
  if (C.backendV2) { var bot = $("#t-bot"); bot.hidden = false; bot.href = "https://t.me/" + C.bot + "?start=" + L.id; }
  if (!L.slot) { $("#t-line").textContent = "Час підберемо разом"; $("#t-tz").hidden = true; $("#t-cal").hidden = true; return; }
  $("#t-slot").textContent = L.label;
  var s = new Date(L.slot), e = new Date(+s + 40 * 6e4), f = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ""); };
  var ti = "Консультація «Маржа» з Владиславом", de = "40 хвилин. Посилання на дзвінок надійде в Telegram від @" + C.telegram;
  $("#t-g").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(ti) + "&dates=" + f(s) + "/" + f(e) + "&details=" + encodeURIComponent(de);
  var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Marzha//UA", "BEGIN:VEVENT", "UID:" + L.id + "@marzha", "DTSTAMP:" + f(new Date()), "DTSTART:" + f(s), "DTEND:" + f(e), "SUMMARY:" + ti, "DESCRIPTION:" + de, "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:" + ti, "END:VALARM", "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + ti, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  $("#t-i").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  X.$$("#t-cal a").forEach(function (a) { a.addEventListener("click", function () { X.track("calendar_add"); }); });
})();
