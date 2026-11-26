import { test, expect } from '../../src/api/fixtures';
import { ADMIN, buildBooking, isoDate, type CreatedBooking } from '../../src/api/data/booking';
import type { APIResponse } from '@playwright/test';

/**
 * Each test describes the EXPECTED behaviour and is marked test.fail(), because the API
 * currently behaves differently (bug reports are in README.md). When a bug is fixed the
 * test passes unexpectedly, the run goes red, and test.fail() has to be removed.
 */

/** Registers a booking created by a bug check for cleanup, if one was created at all. */
async function trackCreated(response: APIResponse, cleanup: number[]): Promise<void> {
  const body = (await response.json().catch(() => null)) as Partial<CreatedBooking> | null;
  if (body?.bookingid) cleanup.push(body.bookingid);
}

test.describe('Known bugs', { tag: '@known-bug' }, () => {
  test('BUG-API-01: wrong credentials are answered with 401 Unauthorized', async ({ api }) => {
    test.fail(true, 'BUG-API-01: POST /auth with a wrong password returns 200 OK');

    const response = await api.createToken(ADMIN.username, 'wrong-password');
    expect(response.status()).toBe(401);
  });

  test('BUG-API-02: a booking without required fields is rejected with 400', async ({ api, cleanup }) => {
    test.fail(true, 'BUG-API-02: POST /booking without required fields returns 500 Internal Server Error');

    const response = await api.createBooking({ firstname: 'OnlyFirstName' });
    await trackCreated(response, cleanup);
    expect(response.status()).toBe(400);
  });

  test('BUG-API-03: checkout before checkin is rejected with 400', async ({ api, cleanup }) => {
    test.fail(true, 'BUG-API-03: a booking that ends before it starts is accepted');

    const response = await api.createBooking(buildBooking({ bookingdates: { checkin: isoDate(20), checkout: isoDate(10) } }));
    await trackCreated(response, cleanup);
    expect(response.status()).toBe(400);
  });

  test('BUG-API-04: an invalid date is rejected with 400', async ({ api, cleanup }) => {
    test.fail(true, 'BUG-API-04: checkin "not-a-date" is accepted and stored as "0NaN-aN-aN"');

    const response = await api.createBooking(buildBooking({ bookingdates: { checkin: 'not-a-date', checkout: isoDate(10) } }));
    await trackCreated(response, cleanup);
    expect(response.status()).toBe(400);
  });

  const invalidPrices = [
    { title: 'negative', value: -100 },
    { title: 'not a number', value: 'abc' },
  ];
  for (const { title, value } of invalidPrices) {
    test(`BUG-API-05: totalprice that is ${title} is rejected with 400`, async ({ api, cleanup }) => {
      test.fail(true, 'BUG-API-05: negative price is stored as is, a non-numeric price is stored as null');

      const response = await api.createBooking({ ...buildBooking(), totalprice: value });
      await trackCreated(response, cleanup);
      expect(response.status()).toBe(400);
    });
  }

  test('BUG-API-06: deleting an already deleted booking returns 404', async ({ api, token, booking }) => {
    test.fail(true, 'BUG-API-06: second DELETE returns 405 Method Not Allowed');

    await expect(await api.deleteBooking(booking.bookingid, token)).toBeOK();
    const second = await api.deleteBooking(booking.bookingid, token);
    expect(second.status()).toBe(404);
  });
});
