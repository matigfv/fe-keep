/** Same window the backend uses for GET folders/expiring. */
const WARNING_DAYS = 60;

/** How to announce a `YYYY-MM-DD` expiry date, or null when there is none. */
export function getExpiry(expiresOn: string | null | undefined, language: string, today = new Date()) {
  if (!expiresOn) return null;
  const [year, month, day] = expiresOn.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((date.getTime() - start.getTime()) / 86_400_000);

  return {
    color: days < 0 ? "error" : days <= WARNING_DAYS ? "warning" : "default",
    key: days < 0 ? "files.expiry.expired" : "files.expiry.expiresOn",
    date: date.toLocaleDateString(language, { day: "numeric", month: "short", year: "numeric" }),
  };
}
