You are turning a manual test case into one Playwright test.

Test case written by a QA engineer:
<test-case>
# Кошик не переходить до іншого користувача після виходу

**Передумови:** чистий браузер, нікого не залогінено.

**Кроки**
1. Увійти як `standard_user`.
2. Додати до кошика «Sauce Labs Backpack».
3. Через меню вийти з системи (Logout).
4. У тому ж браузері увійти як `visual_user` (пароль `secret_sauce`).
5. Відкрити кошик.

**Очікуваний результат**
- Після кроку 4 на іконці кошика немає лічильника.
- На кроці 5 кошик порожній.
</test-case>

Write the test to `tests/ui/generated/03-cart-after-relogin.spec.ts`. Create or change only that file.

Requirements:
- Follow CLAUDE.md in this repository.
- Import `test` and `expect` from '../../../src/ui/fixtures'. Read src/ui/fixtures.ts and the page objects in src/ui/pages/ first and use them. Do not change anything under src/.
- If you need a selector or text that the page objects do not cover, take it from the live site: `node bonus/dom-snapshot.mts <page> [--login [username]] [--add "<product name>"]`, where <page> has no leading slash (`login`, `inventory.html`, `cart.html`). Do not guess selectors.
- Every expected result in the test case must become an assertion.
- Do not run the test yourself. The pipeline runs it when you finish and sends you the output if it fails.

When you are done, reply in a few lines: which page objects you used, and which selectors or texts you took from dom-snapshot.