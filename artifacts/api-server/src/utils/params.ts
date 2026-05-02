export function parseIdParam(value: string | string[] | undefined): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const id = Number.parseInt(value, 10);
  return Number.isNaN(id) ? null : id;
}