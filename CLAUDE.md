# Instructions for the AI agent

Playwright + TypeScript test suite for two public demo systems:

- UI: https://www.saucedemo.com (user `standard_user`)
- API: https://restful-booker.herokuapp.com (docs: `/apidoc/index.html`)

## Ground rules

1. **Evidence before assertions.** Every expected value in a test (selector, text, status
   code, response body) must come from the live system or from the official docs. Check it
   first. Do not guess, and do not "remember" how a demo site usually works.
2. **Never weaken an assertion to make a test green.** If the system disagrees with the
   expected behaviour, keep the expected behaviour, mark the test `test.fail()` with a
   `BUG-xxx` id, and write a bug report in README.md.
3. **A bug is reported only after an isolated re-check.** Reproduce it from a clean state
   (no leftover cookies or tokens, fresh data) at least twice. Then compare it with the
   apidoc. Documented behaviour is an *observation* or a question for the team, not a bug.
4. **UI behaviour is verified with real input.** Use Playwright actions (`fill`, `click`,
   `selectOption`) or real browser input. Synthetic DOM events (setting `.value` and
   dispatching `change`) are not evidence that a React UI is broken.
5. **Comments state only checked facts.** If a comment explains *why* (e.g. a header is
   required), that reason must have been verified.

## Project conventions

- UI: Page Object Model in `src/ui/pages`. Locators use `getByTestId()`, which maps to
  saucedemo's `data-test` attribute through `testIdAttribute` in `playwright.config.ts`.
  Use `getByRole` where the accessible name is the point, e.g. "Add to cart" / "Remove".
- UI login goes through the `loggedIn` fixture in `src/ui/fixtures.ts`.
- API: `src/api/client/BookingClient.ts` returns raw `APIResponse`, so status codes stay
  assertable. The token is sent as `Cookie: token=<token>`.
- API test data comes from `buildBooking()`. Each booking gets a unique first name, so tests
  stay safe when run in parallel on a shared API. Anything a test creates is pushed to the
  `cleanup` fixture.
- No `waitForTimeout` and no manual sleeps. Use web-first assertions (`await expect(locator)...`).
- saucedemo is an SPA: the URL changes before the DOM is re-rendered, and the product page
  reuses the catalog's `data-test` ids. After navigation, wait for an element that exists
  only on the new page (a page object's `waitForLoaded()`) before reading its content.
- A test that touches navigation is checked for stability before it is called done:
  `npx playwright test <file> --headed --repeat-each=10`.
- Known bugs live in `known-bugs.spec.ts` with the `@known-bug` tag. Each test body asserts
  the *expected* behaviour.
- Test titles describe behaviour ("logout ends the session..."), not implementation.

## Before saying "done"

```bash
npm run typecheck
npx playwright test --list      # discovery + config load
npx playwright test             # full run; open the report on failures: npm run report
```

Report what was run and the result. Never claim a run that did not happen.
