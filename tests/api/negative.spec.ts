import { test, expect } from '../../src/api/fixtures';
import { ADMIN, buildBooking } from '../../src/api/data/booking';

test.describe('Booking API: negative cases', () => {
  test('update without a token is rejected with 403 and the booking is unchanged', async ({ api, booking }) => {
    const response = await api.updateBooking(booking.bookingid, buildBooking({ firstname: 'Hacker' }));
    expect(response.status()).toBe(403);

    const stored = await api.getBooking(booking.bookingid);
    expect(await stored.json()).toEqual(booking.booking);
  });

  test('delete with an invalid token is rejected with 403 and the booking still exists', async ({ api, booking }) => {
    const response = await api.deleteBooking(booking.bookingid, 'not-a-real-token');
    expect(response.status()).toBe(403);

    const stored = await api.getBooking(booking.bookingid);
    expect(stored.status()).toBe(200);
  });

  test('a booking that does not exist returns 404', async ({ api }) => {
    const response = await api.getBooking(999_999_999);
    expect(response.status()).toBe(404);
  });

  test('wrong password does not issue a token', async ({ api }) => {
    const response = await api.createToken(ADMIN.username, 'wrong-password');
    const body = await response.json();

    expect(body).not.toHaveProperty('token');
    expect(body).toEqual({ reason: 'Bad credentials' });
    // the status code itself is wrong (200 instead of 401): covered by BUG-API-01 in known-bugs.spec.ts
  });
});
