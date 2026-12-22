/* Відео кейса: пуск на кнопку, далі звичайні елементи керування */
(function () {
  "use strict";
  document.querySelectorAll("[data-vid]").forEach(function (b) {
    var v = b.querySelector("video"), p = b.querySelector(".play");
    p.addEventListener("click", function () { p.hidden = true; v.controls = true; v.play(); v.focus(); window.D.track("video_play", { v: location.pathname }); });
    v.addEventListener("ended", function () { v.controls = false; v.load(); p.hidden = false; });
  });
})();
