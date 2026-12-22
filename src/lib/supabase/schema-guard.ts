export function isMissingSchemaError(
  error: { code?: string | null; message?: string | null } | null | undefined
): boolean {
  if (!error) return false;
  const code = (error.code ?? "").toUpperCase();
  const msg = (error.message ?? "").toLowerCase();
  if (
    code === "PGRST205" ||
    code === "PGRST202" ||
    code === "PGRST204" ||
    code === "42P01" ||
    code === "42703" ||
    code === "42883"
  ) {
    return true;
  }
  return (
    msg.includes("could not find the table") ||
    msg.includes("schema cache") ||
    (msg.includes("relation ") && msg.includes(" does not exist")) ||
    (msg.includes("column ") && msg.includes(" does not exist")) ||
    (msg.includes("function ") && msg.includes(" does not exist"))
  );
}

export function isPermissionSchemaError(
  error: { code?: string | null; message?: string | null } | null | undefined
): boolean {
  if (!error) return false;
  const code = (error.code ?? "").toUpperCase();
  const msg = (error.message ?? "").toLowerCase();
  return code === "42501" || msg.includes("permission denied");
}
