/**
 * Mobile-OTP accounts get a placeholder email from the API because the field is
 * required. It is not the user's email and is never shown.
 */
const PLACEHOLDER_EMAIL_DOMAIN = '@temp.ezprep.com';

/** The user's own email, or undefined when they have not added one. */
export function realEmail(email: string | undefined): string | undefined {
  if (!email || email.toLowerCase().endsWith(PLACEHOLDER_EMAIL_DOMAIN)) {
    return undefined;
  }
  return email;
}
