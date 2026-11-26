# Скасування чекауту не очищає кошик

**Передумови:** користувач `standard_user` увійшов у систему, кошик порожній.

**Кроки**
1. У каталозі додати до кошика «Sauce Labs Backpack» і «Sauce Labs Bike Light».
2. Відкрити кошик і натиснути **Checkout**.
3. На кроці «Checkout: Your Information» натиснути **Cancel**.
4. Знову натиснути **Checkout**, заповнити First Name `Ivan`, Last Name `Test`, Postal Code `01001` і натиснути **Continue**.
5. На кроці «Checkout: Overview» натиснути **Cancel**.
6. Відкрити кошик.

**Очікуваний результат**
- Після кроку 3 відкрито кошик (заголовок «Your Cart»), у ньому обидва товари.
- Після кроку 5 відкрито каталог (заголовок «Products»), лічильник кошика показує 2.
- На кроці 6 у кошику обидва товари: «Sauce Labs Backpack» і «Sauce Labs Bike Light».
