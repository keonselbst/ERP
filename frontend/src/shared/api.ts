export function apiV1(path: string): string {
  const cleaned = path.replace(/^\/+/, "");
  return `/api/v1/${cleaned}`;
}

