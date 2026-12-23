/**
 * Async-iterator helper for cursor-paginated endpoints.
 *
 * Usage:
 * ```ts
 * for await (const page of client.listDocuments({ indexId: "..." })) {
 *   for (const doc of page.items) console.log(doc.id);
 * }
 * ```
 *
 * The fetcher returns `{ items, nextCursor }` per page. Iteration stops when
 * `nextCursor` is `null`, and a page can be empty before that. The iterator is
 * single-pass — re-iterating a paginator starts a new sequence. To continue
 * after an error, call `next()` again on the same iterator: it repeats the
 * request with the same cursor.
 */

import type { Page } from "./types.js";

export type PageFetcher<T> = (cursor: string | undefined, signal?: AbortSignal) => Promise<Page<T>>;

export class Paginator<T> implements AsyncIterable<Page<T>> {
  constructor(
    private readonly fetcher: PageFetcher<T>,
    private readonly signal?: AbortSignal,
    /** Names an item, to drop the items that come again after a partial page. */
    private readonly idOf?: (item: T) => string | undefined,
  ) {}

  [Symbol.asyncIterator](): AsyncIterator<Page<T>> {
    let cursor: string | undefined;
    let done = false;
    const fetcher = this.fetcher;
    const signal = this.signal;
    const idOf = this.idOf;
    // Only an ID of a partial page or a later page can come again, so no ID is
    // held before the first partial page.
    let seen: Set<string> | undefined;

    return {
      next: async (): Promise<IteratorResult<Page<T>>> => {
        if (done) return { done: true, value: undefined };
        const page = await fetcher(cursor, signal);
        if (page.nextCursor === null || page.nextCursor === undefined) {
          done = true;
        } else {
          cursor = page.nextCursor;
        }
        if (idOf === undefined || (seen === undefined && page.shards?.partial !== true)) {
          return { done: false, value: page };
        }
        const known = (seen ??= new Set());
        const items = page.items.filter((item) => {
          const id = idOf(item);
          if (id === undefined) return true;
          if (known.has(id)) return false;
          known.add(id);
          return true;
        });
        return { done: false, value: { ...page, items } };
      },
    };
  }

  /** Convenience: collapse all pages into a single array. */
  async all(): Promise<T[]> {
    const out: T[] = [];
    for await (const page of this) out.push(...page.items);
    return out;
  }
}
