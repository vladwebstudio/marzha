# Дійшло

Чотири сайти однієї воронки. Чистий HTML, CSS і JavaScript без збірки, GitHub Pages.

| Адреса | Для кого | Одна дія |
|---|---|---|
| `/` | трафік із реклами | записатися на консультацію |
| `/plan/` | клієнт після консультації, персональне посилання | отримати рахунок |
| `/start/` | експерти та команди до 3 менеджерів | обрати тариф |
| `/premium/` | команди від 4 менеджерів | обрати тариф |

Службові: `/dyakuyu/`, `/privacy/`, `/oferta/`, `404.html`. В індекс пошуку йде лише головна.

## Структура
```
assets/css/main.css      токени, типографіка, спільні блоки
assets/css/product.css   демо кабінету й тарифи
assets/js/config.js      ціни, розклад, лічильники, реквізити
assets/js/core.js        події, мітки реклами, згода, валюта, відправка
assets/js/funnel.js      перший екран, калькулятор, кейс, A/B
assets/js/booking.js     запис: питання, час за Києвом, контакт
assets/js/demo.js        інтерактивне демо
assets/js/plan.js        персональний план
assets/js/order.js       запит на рахунок, термін бонусу
assets/js/thanks.js      сторінка після запису, подія Lead
```

## Події
`page`, `scroll_25/50/75/90`, `view_block`, `exit_block`, `cta_click`, `calc_used`, `demo_used`, `faq_open`, `form_open`, `form_step`, `form_error`, `form_close`, `Lead`, `Schedule`, `QualifiedLead`, `ViewContent`, `InitiateCheckout`, `InvoiceRequest`, `Contact`.

Лічильники завантажуються лише після згоди. Ключів і токенів у репозиторії немає.

## Локально
`python3 -m http.server` у корені, далі http://localhost:8000
