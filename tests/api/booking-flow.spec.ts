import { test, expect } from '../../src/api/fixtures';
import { ADMIN, buildBooking, isoDate, type Booking, type CreatedBooking } from '../../src/api/data/booking';

test.describe('Booking lifecycle', () => {
  test('auth -> create -> update -> delete -> booking is gone', async ({ api, cleanup }) => {
    let token = '';
    let bookingId = 0;
    const original = buildBooking();
    const updated: Booking = {
      ...original,
      totalprice: 275,
      depositpaid: false,
      bookingdates: { checkin: isoDate(20), checkout: isoDate(25) },
      additionalneeds: 'Late checkout',
    };

    await test.step('auth: admin gets a token', async () => {
      const response = await api.createToken(ADMIN.username, ADMIN.password);
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.token).toEqual(expect.any(String));
      expect(body.token.length).toBeGreaterThan(0);
      token = body.token;
    });

    await test.step('create: booking is stored exactly as sent', async () => {
      const response = await api.createBooking(original);
      expect(response.status()).toBe(200);
      const body: CreatedBooking = await response.json();
      expect(body.bookingid).toEqual(expect.any(Number));
      expect(body.booking).toEqual(original);
      bookingId = body.bookingid;
      cleanup.push(bookingId);

      const stored = await api.getBooking(bookingId);
      expect(stored.status()).toBe(200);
      expect(await stored.json()).toEqual(original);

      const search = await api.findBookingIds(original.firstname, original.lastname);
      expect(await search.json()).toContainEqual({ bookingid: bookingId });
    });

    await test.step('update (PUT): every field is replaced', async () => {
      const response = await api.updateBooking(bookingId, updated, token);
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(updated);

      const stored = await api.getBooking(bookingId);
      expect(await stored.json()).toEqual(updated);
    });

    await test.step('partial update (PATCH): only the sent field changes', async () => {
      const response = await api.partialUpdateBooking(bookingId, { additionalneeds: 'Airport transfer' }, token);
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ ...updated, additionalneeds: 'Airport transfer' });
    });

    await test.step('delete: request is accepted', async () => {
      const response = await api.deleteBooking(bookingId, token);
      // apidoc documents "201 Created" for DELETE; any 2xx is accepted here (see README, observations)
      await expect(response).toBeOK();
    });

    await test.step('verify: booking no longer exists', async () => {
      const stored = await api.getBooking(bookingId);
      expect(stored.status()).toBe(404);

      const search = await api.findBookingIds(original.firstname, original.lastname);
      expect(search.status()).toBe(200);
      expect(await search.json()).not.toContainEqual({ bookingid: bookingId });
    });
  });
});
