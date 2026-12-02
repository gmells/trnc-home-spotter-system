/** Escapes text so it matches literally inside a RegExp (no ReDoS or injected patterns). */
export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORTABLE = ["createdAt", "standardPrice", "discountedPrice"];

/** Only known fields and directions reach Mongo's sort. */
export const safeSort = (sort, order) => ({
  [SORTABLE.includes(sort) ? sort : "createdAt"]: order === "asc" || order === "ascending" ? 1 : -1,
});

/** A bounded non-negative integer from a query string. */
export const intParam = (value, fallback, max) => {
  const n = parseInt(value, 10);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(n, max);
};
