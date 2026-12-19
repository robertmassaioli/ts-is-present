/**
 * @deprecated With TypeScript 5.5 or later, prefer `value => value != null`
 * in the filter call. Kept for older TypeScript versions and reusable guards.
 */
export function isPresent<T>(t: T | undefined | null | void): t is T {
  return t !== undefined && t !== null;
}

/**
 * @deprecated With TypeScript 5.5 or later, prefer
 * `value => value !== undefined` in the filter call. Kept for older TypeScript
 * versions and reusable guards.
 */
export function isDefined<T>(t: T | undefined): t is T {
  return t !== undefined;
}

/**
 * @deprecated With TypeScript 5.5 or later, prefer
 * `value => value !== null` in the filter call. Kept for older TypeScript
 * versions and reusable guards.
 */
export function isFilled<T>(t: T | null): t is T {
  return t !== null;
}

/**
 * Returns a function that can be used to filter down objects
 * to objects with a non-nullish value under the key `k`.
 *
 * @example
 * ```ts
 * const filesWithUrl = files.filter(file => file.url != null);
 * // The result element type still has an optional `url` property.
 *
 * const filesWithUrl = files.filter(hasPresentKey("url"));
 * filesWithUrl[0].url // The result type has a required, non-nullish `url`.
 * ```
 *
 * A direct property check does not generally make an optional property
 * required on the array elements returned by `filter`.
 */
export function hasPresentKey<K extends string | number | symbol>(k: K) {
  return function <T, V>(
    a: T & { [k in K]?: V | null }
  ): a is T & { [k in K]: V } {
    return a[k] !== undefined && a[k] !== null;
  };
}

/**
 * Returns a predicate that keeps objects whose key `k` equals `v`.
 *
 * @example
 * ```ts
 * type Row = { state: "new" | "sent" | null };
 * const rows: Row[] = [];
 *
 * const newRows = rows.filter(hasValueAtKey("state", "new" as const));
 * newRows[0].state // "new"
 *
 * // For a discriminated union, TypeScript 5.5+ can infer this narrowing:
 * type Media = { type: "image", imageUrl: string } | { type: "pdf", pdfUrl: string };
 * const media: Media[] = [];
 * const imageFiles = media.filter(file => file.type === "image");
 *
 * // The `as const` keeps the helper's generic value as a string literal.
 * ```
 */
export function hasValueAtKey<K extends string | number | symbol, V>(
  k: K,
  v: V
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return function <T>(a: T & { [k in K]: any }): a is T & { [k in K]: V } {
    return a[k] === v;
  };
}
