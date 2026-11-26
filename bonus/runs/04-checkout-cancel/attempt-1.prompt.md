You are turning a manual test case into one Playwright test.

Test case written by a QA engineer:
<test-case>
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
</test-case>

Write the test to `tests/ui/generated/04-checkout-cancel.spec.ts`. Create or change only that file.

Requirements:
- Follow CLAUDE.md in this repository.
- Import `test` and `expect` from '../../../src/ui/fixtures'. Read src/ui/fixtures.ts and the page objects in src/ui/pages/ first and use them. Do not change anything under src/.
- If you need a selector or text that the page objects do not cover, take it from the live site: `node bonus/dom-snapshot.mts <page> [--login [username]] [--add "<product name>"]`, where <page> has no leading slash (`login`, `inventory.html`, `cart.html`). Do not guess selectors.
- Every expected result in the test case must become an assertion.
- Do not run the test yourself. The pipeline runs it when you finish and sends you the output if it fails.

When you are done, reply in a few lines: which page objects you used, and which selectors or texts you took from dom-snapshot.