/* Єдине місце для налаштувань: ціни, розклад, посилання, лічильники.
   Після зміни залийте файл на GitHub, сторінки оновляться самі. */
window.DC = {
  brand: "Маржа",
  telegram: "vlad_dev_studio",
  // Приймач заявок (Google Apps Script): рядок у таблиці + повідомлення в Telegram-бот
  endpoint: "https://script.google.com/macros/s/AKfycbwkIE9_B8VEwQ9vHVrvmvn1KaCWAZZPSEy57xEGejiTiN4Y0tMnAEtXx9bSYD4VfMQ/exec",
  // true лише після оновлення скрипта до версії 2 (зайняті години, події, нагадування клієнту)
  backendV2: false,
  bot: "oplacheno_leads_bot",

  // Лічильники. Порожньо = не завантажується. Працюють лише на воронці й сторінці «дякую», після згоди відвідувача.
  metaPixelId: "",
  ga4Id: "",
  clarityId: "zwqxeg1e3q",

  // Години консультацій за Києвом. days: 1 = понеділок … 7 = неділя
  schedule: { days: [1, 2, 3, 4, 5], times: ["11:00", "13:00", "15:00", "17:00", "19:00"], showDays: 6, minHoursAhead: 12 },

  // Пакети, EUR. full: звичайна ціна; hold: із бронюванням на консультації; now: повна оплата на консультації.
  // pay: посилання WayForPay для кожного варіанта. Порожньо = кнопка надсилає запит на рахунок.
  deposit: 200,
  plans: {
    self:   { name: "Самостійно", full: 900,  hold: 850,  now: 790,  pay: {} },
    duo:    { name: "Разом",      full: 1500, hold: 1400, now: 1290, pay: {} },
    done:   { name: "Під ключ",   full: 2200, hold: 2050, now: 1890, pay: {} },
    team:   { name: "Контроль",   full: 3500, hold: 3300, now: 2990, pay: {} },
    auto:   { name: "Автопілот",  full: 5500, hold: 5200, now: 4900, pay: {} },
    scale:  { name: "Масштаб",    full: 7900, hold: 7500, now: 6900, pay: {} }
  },

  // Кейс на воронці. Заповнюйте лише реальними даними з письмового дозволу клієнта: блок з'явиться сам.
  // { who: "", metric: "", before: "", after: "", period: "", quote: "" }
  "case": null,

  // Реквізити для юридичних сторінок
  legal: { name: "", id: "", address: "", email: "" },

  // A/B-тест заголовка. Вмикайте від ~300 відвідувань на варіант, інакше результат випадковий.
  ab: { on: false, b: "Ви вже заплатили за ці заявки" }
};
