/**
 * Replaces each `null` list in `response` with `[]`. The server encodes an
 * unset list as `null`. An absent list stays absent.
 */
export function nullListsAsEmpty<T>(response: T, ...lists: (keyof T)[]): T {
  if (response === null || typeof response !== "object") return response;
  const empty = lists.filter((name) => response[name] === null).map((name) => [name, []]);
  return empty.length === 0
    ? response
    : { ...response, ...(Object.fromEntries(empty) as Partial<T>) };
}
