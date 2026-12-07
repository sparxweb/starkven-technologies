export interface PaginatedResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  safePage: number;
}

export function paginateItems<T>(
  allItems: T[],
  requestedPage: number,
  pageSize: number
): PaginatedResult<T> {
  const totalItems = allItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const normalizedPage = Math.max(1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1);
  const safePage = Math.min(normalizedPage, totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: allItems.slice(start, start + pageSize),
    totalItems,
    totalPages,
    safePage,
  };
}

export function matchesSearchTerms(
  fields: Array<string | null | undefined>,
  query: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = fields.filter(Boolean).join(" ").toLowerCase();
  return haystack.includes(q);
}
