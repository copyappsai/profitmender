export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}
export function isValidEmail(value) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
export function isLoopsFormEndpoint(value) {
  return typeof value === "string" && /^https:\/\/app\.loops\.so\/api\/newsletter-form\/[a-zA-Z0-9]+$/.test(value);
}
