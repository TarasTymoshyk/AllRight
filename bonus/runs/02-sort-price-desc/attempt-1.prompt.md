You are turning a manual test case into one Playwright test.

Test case written by a QA engineer:
<test-case>
# Сортування каталогу за ціною від найвищої

**Передумови:** користувач `standard_user` увійшов у систему, відкрито каталог.

**Кроки**
1. У списку сортування вибрати «Price (high to low)».

**Очікуваний результат**
- Ціни товарів ідуть від найвищої до найнижчої.
- Першим іде «Sauce Labs Fleece Jacket» ($49.99), останнім «Sauce Labs Onesie» ($7.99).
- У списку сортування показано вибраний варіант «Price (high to low)».
</test-case>

Write the test to `tests/ui/generated/02-sort-price-desc.spec.ts`. Create or change only that file.

Requirements:
- Follow CLAUDE.md in this repository.
- Import `test` and `expect` from '../../../src/ui/fixtures'. Read src/ui/fixtures.ts and the page objects in src/ui/pages/ first and use them. Do not change anything under src/.
- If you need a selector or text that the page objects do not cover, take it from the live site: `node bonus/dom-snapshot.mts <page> [--login [username]] [--add "<product name>"]`, where <page> has no leading slash (`login`, `inventory.html`, `cart.html`). Do not guess selectors.
- Every expected result in the test case must become an assertion.
- Do not run the test yourself. The pipeline runs it when you finish and sends you the output if it fails.

When you are done, reply in a few lines: which page objects you used, and which selectors or texts you took from dom-snapshot.