// Public demo credentials published on https://www.saucedemo.com login page.
// Can be overridden from the environment so nothing has to change in code for another stand.
export const PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

export const USERS = {
  standard: process.env.SAUCE_USER ?? 'standard_user',
  lockedOut: 'locked_out_user',
  // used only by the cart-isolation bug check (a second, ordinary account)
  visual: 'visual_user',
} as const;
