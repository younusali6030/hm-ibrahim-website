/**
 * Text a visitor typed, made safe for a spreadsheet. A cell that begins with = + - or @ is run as a formula by Google
 * Sheets and Excel, so "=IMPORTXML(…)" in a name field could send the owner's data out. A leading apostrophe makes the
 * cell plain text; Sheets does not show it.
 */
export function safeCell(value: unknown): string {
  const s = String(value ?? "").replace(/[\u0000-\u0008\u000b-\u001f]/g, " ");
  return /^[\s'"]*[=+\-@＝＋－＠]/.test(s) ? `'${s}` : s;
}
