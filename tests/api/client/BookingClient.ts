import type { APIRequestContext, APIResponse } from '@playwright/test';
import { ADMIN } from '../data/booking';

/**
 * Thin wrapper over restful-booker endpoints. It returns raw APIResponse objects on purpose:
 * status codes are part of what the tests verify, so the client never throws on non-2xx.
 */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  createToken(username: string, password: string): Promise<APIResponse> {
    return this.request.post('/auth', { data: { username, password } });
  }

  /** Happy-path helper for fixtures: returns the token or fails loudly. */
  async getToken(username = ADMIN.username, password = ADMIN.password): Promise<string> {
    const response = await this.createToken(username, password);
    const body = await response.json();
    if (!response.ok() || typeof body.token !== 'string') {
      throw new Error(`POST /auth did not return a token: ${response.status()} ${JSON.stringify(body)}`);
    }
    return body.token;
  }

  createBooking(data: unknown): Promise<APIResponse> {
    return this.request.post('/booking', { data });
  }

  getBooking(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  findBookingIds(firstname: string, lastname: string): Promise<APIResponse> {
    return this.request.get('/booking', { params: { firstname, lastname } });
  }

  updateBooking(id: number, data: unknown, token?: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data, headers: authHeader(token) });
  }

  partialUpdateBooking(id: number, data: unknown, token?: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data, headers: authHeader(token) });
  }

  deleteBooking(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: authHeader(token) });
  }
}

/**
 * restful-booker expects the token as a cookie: `Cookie: token=<token>`.
 * Playwright sends an explicit Cookie header as-is (it only adds jar cookies when
 * the header is absent), so no cookie jar setup is needed.
 */
function authHeader(token?: string): Record<string, string> {
  return token === undefined ? {} : { Cookie: `token=${token}` };
}
