# QA Automation: тестове завдання (Playwright + TypeScript)

UI-тести для [saucedemo.com](https://www.saucedemo.com), API-тести для [restful-booker](https://restful-booker.herokuapp.com/apidoc/index.html), CI на GitHub Actions.
Тести написані в парі з ШІ-агентом. Інструкції для агента лежать у [CLAUDE.md](CLAUDE.md), журнал роботи з ним у [AI_WORKLOG.md](AI_WORKLOG.md).
Бонус, конвеєр «тест-кейс текстом → Playwright-тест», описано в [bonus/README.md](bonus/README.md).

## Запуск

Потрібен Node.js 20+.

```bash
npm install
npx playwright install chromium

npx playwright test                            # усе: UI + API
npm run test:ui                                # лише UI
npm run test:api                               # лише API
npx playwright test --grep-invert @known-bug   # без перевірок відомих багів
npm run report                                 # відкрити HTML-звіт
npm run typecheck                              # tsc --noEmit
```

Змінні оточення (необовʼязкові):

| Змінна | Що задає | За замовчуванням |
| --- | --- | --- |
| `SAUCE_USER`, `SAUCE_PASSWORD` | користувач saucedemo | `standard_user` / `secret_sauce` |
| `RB_USERNAME`, `RB_PASSWORD` | адмін restful-booker | `admin` / `password123` |
| `UI_BASE_URL`, `API_BASE_URL` | інший стенд | публічні адреси |

**CI.** Workflow `.github/workflows/tests.yml` запускається на кожен push і pull request, а також вручну.
Кроки: `npm ci`, потім Chromium, потім type check, потім усі тести. HTML-звіт (`playwright-report`) і JUnit XML завантажуються як артефакти навіть тоді, коли тести впали.

## Структура

```
src/                тестовий фреймворк (без тестів)
  ui/
    pages/          Page Objects: Login, Header, Inventory, Product, Cart, Checkout
    data/users.ts   облікові дані (з env)
    fixtures.ts     page objects + фікстура loggedIn
  api/
    client/         BookingClient: тонка обгортка, повертає сирий APIResponse
    data/           типи + buildBooking() з унікальними даними
    fixtures.ts     api, token, booking, cleanup (видалення створених бронювань)
tests/              лише специ
  ui/*.spec.ts      login, catalog, sorting, cart, checkout, known-bugs
  ui/generated/     тести, згенеровані конвеєром із bonus/
  api/*.spec.ts     booking-flow, negative, known-bugs
bonus/              конвеєр: тест-кейси, generate-test.mts, dom-snapshot.mts, логи прогонів
```

## Що покрито

**UI (saucedemo, `standard_user`)**

| Сценарій | Тип | Що перевіряється |
| --- | --- | --- |
| Логін | позитивний | редірект на каталог, заголовок, 6 товарів |
| Логаут | позитивний | сесія завершується, `/inventory.html` без логіну дає помилку доступу |
| Каталог | позитивний | кожна картка має назву, опис, ціну й кнопку; сторінка товару збігається з карткою |
| Сортування | позитивний | усі 4 варіанти: A→Z (після Z→A, щоб довести пересортування), Z→A, ціна ↑, ціна ↓ |
| Кошик | позитивний | додавання й видалення, лічильник, кнопки Add/Remove, вміст і ціна, збереження після reload |
| Чекаут | позитивний | повний флоу; Item total = сума цін, Total = Item total + Tax; кошик очищається |
| `locked_out_user` | негативний | вхід заборонено, показано повідомлення |
| Валідація логіну | негативний | порожні поля, порожній пароль, невірний пароль |
| Обовʼязкові поля чекауту | негативний | First Name, Last Name, Postal Code |

**API (restful-booker)**

| Сценарій | Що перевіряється |
| --- | --- |
| Флоу (кроки `test.step`) | токен, потім create (тіло = відправлене, GET і пошук за іменем знаходять), PUT (усі поля), PATCH (лише одне поле), DELETE, і на кінець GET = 404 та пошук порожній |
| Оновлення без токена | 403, бронювання не змінилось |
| Видалення з невалідним токеном | 403, бронювання на місці |
| Неіснуюче бронювання | 404 |
| Невірний пароль | токен не видається |

**Відомі баги.** Кожен із них оформлено тестом в `known-bugs.spec.ts`: 4 баги UI (4 тести) і 6 багів API (7 тестів, BUG-API-05 перевіряється двома).
Тест описує *очікувану* поведінку й позначений `test.fail()`. Поки баг існує, CI зелений, а у звіті такий тест видно як expected failure.
Коли баг виправлять, тест неочікувано пройде і прогін стане червоним. Тоді треба зняти `test.fail()`, і тест перетвориться на звичайний регресійний.

**Чому так влаштовано**
- UI тримається на POM. Локатори беруться через `data-test` (`testIdAttribute`), без CSS-ланцюжків і без `waitForTimeout`.
- API-дані унікальні, а cleanup-фікстура прибирає за собою. Так тести безпечно ганяти паралельно на спільному публічному API.
- У CI є 1 retry, бо обидва стенди публічні. Restful-booker ще й скидає дані кожні 10 хвилин. Тест, який пройшов лише з повтору, у звіті позначається як flaky, тож він не ховається.
- При падінні зберігаються trace, скриншот і відео.

## Що свідомо не покрито

- **Інші користувачі saucedemo** (`problem_user`, `performance_glitch_user`, `error_user`, `visual_user`). Баги в них закладені навмисно, а завдання стосується `standard_user`. `visual_user` використано лише як другий акаунт у BUG-UI-03.
- **Firefox, WebKit, мобільні viewport.** Лишив тільки Chromium, щоб CI був швидким. Інший браузер додається одним project у конфігу.
- **Візуальна регресія, a11y, продуктивність.** За 4 години не вкладаються.
- **Пункти бургер-меню** About, All Items, Reset App State, а також соцпосилання й футер.
- **Решта API**: XML-формат, Basic auth (вручну перевірено, працює), фільтри за датами, `/ping`, строк життя токена, конкурентні оновлення, безпекові перевірки поза авторизацією.

## Знайдені баги

Кожен баг відтворено з чистого стану, звірено з документацією і закріплено тестом `@known-bug`. Дата перевірки 25.11.2026.

**Шкали.**
Severity означає вплив на систему: Critical, Major, Minor, Trivial.
Priority означає, наскільки терміново виправляти: High, Medium, Low.

**Середовище.**
UI: Chromium (Playwright 1.65), Windows 11 / Ubuntu (CI), https://www.saucedemo.com.
API: https://restful-booker.herokuapp.com, запити з заголовками `Content-Type: application/json` і `Accept: application/json`.

### BUG-UI-01. Замовлення оформлюється з порожнім кошиком

| Severity | Priority | Компонент | Тест |
| --- | --- | --- | --- |
| Major | High | Checkout | [known-bugs.spec.ts](tests/ui/known-bugs.spec.ts) |

**Передумови:** користувач `standard_user` увійшов у систему, кошик порожній.

**STR**
1. Натиснути іконку кошика.
2. Натиснути **Checkout**.
3. Заповнити First Name, Last Name, Postal Code будь-якими значеннями і натиснути **Continue**.
4. Натиснути **Finish**.

**ER:** чекаут із порожнім кошиком недоступний: кнопка **Checkout** вимкнена або показано повідомлення. Замовлення не створюється.

**AR:** відкривається Overview з `Item total: $0`, `Tax: $0.00`, `Total: $0.00`. Після **Finish** показано «Thank you for your order!».

### BUG-UI-02. Поля чекауту приймають значення з одних пробілів

| Severity | Priority | Компонент | Тест |
| --- | --- | --- | --- |
| Minor | Medium | Checkout: Your Information | [known-bugs.spec.ts](tests/ui/known-bugs.spec.ts) |

**Передумови:** `standard_user` увійшов у систему, у кошику є щонайменше один товар.

**STR**
1. Відкрити кошик і натиснути **Checkout**.
2. У поля First Name, Last Name і Postal Code ввести по три пробіли.
3. Натиснути **Continue**.

**ER:** значення обрізаються перед валідацією, показано `Error: First Name is required`, користувач лишається на кроці Your Information.

**AR:** відкривається Overview (`/checkout-step-two.html`), замовлення можна завершити з порожніми за змістом даними покупця.

### BUG-UI-03. Кошик попереднього користувача потрапляє до наступного

| Severity | Priority | Компонент | Тест |
| --- | --- | --- | --- |
| Major | High | Cart, Logout (приватність) | [known-bugs.spec.ts](tests/ui/known-bugs.spec.ts) |

**Передумови:** чиста сесія браузера, кошик порожній.

**STR**
1. Увійти як `standard_user`.
2. Додати до кошика «Sauce Labs Backpack». Лічильник кошика показує `1`.
3. Відкрити меню (☰) і натиснути **Logout**.
4. У тій самій вкладці увійти як `visual_user` / `secret_sauce`.
5. Відкрити кошик.

**ER:** кошик `visual_user` порожній, лічильника немає.

**AR:** лічильник показує `1`, у кошику `visual_user` лежить «Sauce Labs Backpack» попереднього користувача.

**Примітка:** вміст кошика зберігається в `localStorage` (`cart-contents`), і логаут його не очищає. Очищає лише **Reset App State**. На спільному комп'ютері дані одного акаунта стають видимі іншому.

### BUG-UI-04. Прямі посилання на сторінки застосунку відповідають HTTP 404

| Severity | Priority | Компонент | Тест |
| --- | --- | --- | --- |
| Minor | Low | Хостинг, маршрутизація | [known-bugs.spec.ts](tests/ui/known-bugs.spec.ts) |

**Передумови:** немає.

**STR**
1. Виконати `curl -I https://www.saucedemo.com/cart.html` (або відкрити адресу в новій вкладці з DevTools, вкладка Network).
2. Повторити для `/inventory.html` і `/checkout-step-one.html`.

**ER:** `HTTP 200 OK`.

**AR:** `HTTP 404 Not Found`. Сторінку дорисовує fallback GitHub Pages (`404.html` з редіректом на `/?/cart.html`). Корінь `/` відповідає `200`.

**Примітка:** моніторинг, лінк-чекери й пошукові роботи вважають ці сторінки битими.

### BUG-API-01. `POST /auth` з невірним паролем відповідає 200 OK

| Severity | Priority | Ендпоінт | Тест |
| --- | --- | --- | --- |
| Major | High | `POST /auth` | [known-bugs.spec.ts](tests/api/known-bugs.spec.ts) |

**Передумови:** немає.

**STR**
1. Надіслати `POST /auth` з тілом `{"username": "admin", "password": "wrong-password"}`.

**ER:** `401 Unauthorized`.

**AR:** `200 OK`, тіло `{"reason": "Bad credentials"}`.

**Примітка:** клієнт, який перевіряє лише статус-код, вважатиме вхід успішним.

### BUG-API-02. `POST /booking` без обов'язкових полів відповідає 500

| Severity | Priority | Ендпоінт | Тест |
| --- | --- | --- | --- |
| Major | Medium | `POST /booking` | [known-bugs.spec.ts](tests/api/known-bugs.spec.ts) |

**Передумови:** немає.

**STR**
1. Надіслати `POST /booking` з тілом `{"firstname": "OnlyFirstName"}`.

**ER:** `400 Bad Request` з описом полів, яких бракує.

**AR:** `500 Internal Server Error`. Помилка валідації вхідних даних видається за збій сервера.

### BUG-API-03. Створюється бронювання, у якого checkout раніше за checkin

| Severity | Priority | Ендпоінт | Тест |
| --- | --- | --- | --- |
| Major | High | `POST /booking` | [known-bugs.spec.ts](tests/api/known-bugs.spec.ts) |

**Передумови:** немає.

**STR**
1. Надіслати `POST /booking` з валідним тілом, у якому `"bookingdates": {"checkin": "2026-12-15", "checkout": "2026-12-05"}`.

**ER:** `400 Bad Request`, бронювання не створено.

**AR:** `200 OK`, бронювання створено.

### BUG-API-04. Невалідна дата приймається і зберігається зіпсованою

| Severity | Priority | Ендпоінт | Тест |
| --- | --- | --- | --- |
| Major | Medium | `POST /booking` | [known-bugs.spec.ts](tests/api/known-bugs.spec.ts) |

**Передумови:** немає.

**STR**
1. Надіслати `POST /booking` з валідним тілом, у якому `"checkin": "not-a-date"`.
2. Виконати `GET /booking/{bookingid}` для створеного бронювання.

**ER:** на кроці 1 `400 Bad Request`, бронювання не створено.

**AR:** `200 OK`, у збереженому бронюванні `"checkin": "0NaN-aN-aN"`.

### BUG-API-05. `totalprice` не валідується

| Severity | Priority | Ендпоінт | Тест |
| --- | --- | --- | --- |
| Major | High | `POST /booking` | [known-bugs.spec.ts](tests/api/known-bugs.spec.ts) (2 тести) |

**Передумови:** немає.

**STR**
1. Надіслати `POST /booking` з валідним тілом, у якому `"totalprice": -100`.
2. Надіслати `POST /booking` з валідним тілом, у якому `"totalprice": "abc"`.

**ER:** `400 Bad Request` в обох випадках.

**AR:** `200 OK` в обох випадках. Від'ємна ціна зберігається як `-100`, а `"abc"` зберігається як `null`.

### BUG-API-06. Повторне видалення відповідає 405 замість 404

| Severity | Priority | Ендпоінт | Тест |
| --- | --- | --- | --- |
| Minor | Low | `DELETE /booking/{id}` | [known-bugs.spec.ts](tests/api/known-bugs.spec.ts) |

**Передумови:** отримано токен (`POST /auth`), створено бронювання.

**STR**
1. Надіслати `DELETE /booking/{id}` з `Cookie: token=<token>`. Відповідь: `201 Created`.
2. Повторити той самий запит.

**ER:** `404 Not Found`, бо ресурсу вже немає.

**AR:** `405 Method Not Allowed`. Відповідь вводить в оману, ніби метод не підтримується.

### Спостереження (не баги, питання до команди)
- `DELETE /booking/{id}` повертає `201 Created`, а `GET /ping` теж `201`. Для REST це нетипово (очікувалось би 204/200), але саме так це описано в apidoc. Тому флоу-тест приймає будь-який 2xx.
- `POST /booking` з `Accept: text/plain` повертає `418 I'm a Teapot`. З `application/json` або `*/*` усе працює.
- Postal Code приймає літери й символи. Це не баг: формати індексів у різних країнах різні (наприклад, `SW1A 1AA`). Правила валідації варто уточнити в постановці.
