/* Єдине місце для налаштувань: ціни, розклад, посилання, лічильники.
   Після зміни залийте файл на GitHub, сторінки оновляться самі. */
window.DC = {
  brand: "Дійшло",
  telegram: "vlad_dev_studio",
  // Приймач заявок (Google Apps Script): рядок у таблиці + повідомлення в Telegram-бот
  endpoint: "https://script.google.com/macros/s/AKfycbwkIE9_B8VEwQ9vHVrvmvn1KaCWAZZPSEy57xEGejiTiN4Y0tMnAEtXx9bSYD4VfMQ/exec",
  // true лише після оновлення скрипта до версії 2 (зайняті години, події, нагадування клієнту)
  backendV2: false,
  bot: "oplacheno_leads_bot",

  // Лічильники. Порожньо = не завантажується. Вмикаються лише після згоди відвідувача.
  metaPixelId: "",
  ga4Id: "",
  clarityId: "zqgup81e3c",

  // Курс для перемикача «грн» (орієнтовно)
  eurUah: 51,

  // Години консультацій за Києвом. days: 1 = понеділок … 7 = неділя
  schedule: { days: [1, 2, 3, 4, 5], times: ["11:00", "13:00", "15:00", "17:00", "19:00"], showDays: 6, minHoursAhead: 12 },

  // Тарифи, EUR. pay: посилання WayForPay на передоплату. Порожньо = кнопка надсилає запит на рахунок
  plans: {
    start:    { name: "Старт",    price: 900,  days: [7, 10],  support: 0,   page: "start",   from: false, bonus: "14 днів супроводу після запуску", pay: "" },
    standard: { name: "Стандарт", price: 1500, days: [10, 14], support: 100, page: "start",   from: false, bonus: "перший місяць супроводу без оплати", pay: "" },
    pro:      { name: "Про",      price: 2200, days: [14, 18], support: 100, page: "start",   from: false, bonus: "перший місяць супроводу без оплати", pay: "" },
    premium:  { name: "Преміум",  price: 3500, days: [21, 28], support: 200, page: "premium", from: false, bonus: "перший місяць супроводу без оплати", pay: "" },
    plus:     { name: "Преміум+", price: 5500, days: [35, 42], support: 350, page: "premium", from: true,  bonus: "перший місяць супроводу без оплати", pay: "" }
  },
  audit: { price: 150, pay: "" },

  // Кейс на воронці. Заповнюйте лише реальними даними з письмового дозволу клієнта: блок з'явиться сам.
  // { who: "", metric: "", before: "", after: "", period: "", quote: "" }
  "case": null,

  // Реквізити для юридичних сторінок
  legal: { name: "", id: "", address: "", email: "" },

  // A/B-тест заголовка. Вмикайте від ~300 відвідувань на варіант, інакше результат випадковий.
  ab: { on: false, b: "Реклама приводить людей. Далі вони губляться" }
};
