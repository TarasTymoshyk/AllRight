import { test as base, expect } from '@playwright/test';
import { BookingClient } from './client/BookingClient';
import { buildBooking, type CreatedBooking } from './data/booking';

type ApiFixtures = {
  api: BookingClient;
  token: string;
  /** IDs pushed here are deleted after the test, even if the test fails midway. */
  cleanup: number[];
  /** A fresh booking created through the API (and cleaned up afterwards). */
  booking: CreatedBooking;
};

export const test = base.extend<ApiFixtures>({
  api: async ({ request }, use) => use(new BookingClient(request)),

  token: async ({ api }, use) => use(await api.getToken()),

  cleanup: async ({ api, token }, use) => {
    const ids: number[] = [];
    await use(ids);
    // best effort: restful-booker is reset periodically anyway, and some IDs may be deleted by the test itself
    for (const id of ids) await api.deleteBooking(id, token).catch(() => undefined);
  },

  booking: async ({ api, cleanup }, use) => {
    const response = await api.createBooking(buildBooking());
    expect(response.status(), 'precondition: booking is created').toBe(200);
    const created: CreatedBooking = await response.json();
    cleanup.push(created.bookingid);
    await use(created);
  },
});

export { expect };
