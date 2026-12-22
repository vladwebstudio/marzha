# Маржа

Три сайти однієї воронки. Чистий HTML, CSS і JavaScript без збірки, GitHub Pages.

| Адреса | Для кого | Дія |
|---|---|---|
| `/` | трафік із реклами | забронювати консультацію |
| `/solo/` | експерти, які продають самі | обрати пакет |
| `/start/` | експерти та школи з 1–3 менеджерами | обрати пакет |
| `/premium/` | відділи продажів від 4 менеджерів | обрати пакет |

Службові: `/dyakuyu/`, `/privacy/`, `/oferta/`, `404.html`. В індекс пошуку йде лише головна.

## Структура
```
assets/css/main.css      токени, перший екран, воронка, форми
assets/css/program.css   блоки, пакети, ціни, бонуси
assets/js/config.js      ціни, розклад, лічильники, реквізити
assets/js/core.js        події, мітки реклами, згода, відправка
assets/js/funnel.js      калькулятор, кейс, A/B
assets/js/booking.js     запис: питання, контакт, час
assets/js/order.js       пакети та запит на рахунок
assets/js/thanks.js      сторінка після запису
assets/img/              сцени, предмети (a- сапфір, b- бордо), шовк
```

## Події
`page`, `scroll_25/50/75/90`, `view_block`, `exit_block`, `cta_click`, `calc_used`, `faq_open`, `form_open`, `form_step`, `form_error`, `form_close`, `Lead`, `QualifiedLead`, `Schedule`, `slot_none`, `pack_view`, `InitiateCheckout`, `InvoiceRequest`, `Contact`.

Лічильники завантажуються лише після згоди. Ключів і токенів у репозиторії немає.
