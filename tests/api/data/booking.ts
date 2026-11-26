export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

export interface CreatedBooking {
  bookingid: number;
  booking: Booking;
}

// Public credentials from https://restful-booker.herokuapp.com/apidoc (overridable from env).
export const ADMIN = {
  username: process.env.RB_USERNAME ?? 'admin',
  password: process.env.RB_PASSWORD ?? 'password123',
};

/** YYYY-MM-DD, `days` from today (UTC). */
export function isoDate(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Valid booking with a unique first name, so a test can find exactly its own booking
 * via GET /booking?firstname=...&lastname=... on a shared public API.
 */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const unique = `${Date.now()}${Math.floor(Math.random() * 10_000)}`;
  return {
    firstname: `QA${unique}`,
    lastname: 'Automation',
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: isoDate(14), checkout: isoDate(16) },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
