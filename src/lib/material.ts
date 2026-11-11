/* Does the material a supplier quoted match the material we asked for?
 *
 * Client, 22 Oct 2026: a supplier quoted a different grade, and the
 * comparison — size and price only — picked it without a word. The purchaser
 * now sees ✓ / ✗ per supplier and the per-item pick avoids a wrong material.
 *
 * "Exact" means the same grade name, not an equivalent: 1.2738 for 718 or
 * ALP Alcoplus 5080 for MIC 6 shows ✗, and the purchaser decides. Names are
 * compared on their grade tokens, so spelling and noise do not matter:
 *   "718 6 SIDE MILL"  ≡ "718"          (machining / form words dropped)
 *   "MIC 6"            ≡ "MIC-6 cast plate"
 *   "SUS 304"          ≡ "SS304"        (SS and SUS are the same family)
 *   "ALU 6061"         ≡ "6061-T651"    (family prefix and temper ignored)
 *   "NYLON 6"          ≢ "NYLON 66",  "S50C" ≢ "S45C"
 */

export type MaterialMatch = "exact" | "different" | "unknown";

/** Machining, form and filler words: they describe the piece, not the grade. */
const NOISE = new Set([
  "SIDE", "SIDES", "SM", "MILL", "MILLED", "MILLING", "GRIND", "GRINDING", "GROUND",
  "CUT", "CUTTING", "SAW", "SAWN", "SAWING", "MACHINE", "MACHINED", "MACHINING",
  "FINISH", "FINISHED", "PRECISION", "STANDARD", "STD",
  "FLAT", "BAR", "BARS", "PLATE", "PLATES", "ROUND", "ROD", "BLOCK", "SHEET", "SQUARE",
  "HEX", "TUBE", "PIPE", "SHAFT", "DISC", "RING", "CAST", "MOULD", "MOLD", "TOOL",
  "STEEL", "MATERIAL", "GRADE", "TYPE", "ALU", "AL", "ALUMINIUM", "ALUMINUM", "AISI", "ESR",
]);

/** Grade tokens, with letters and digits split: "SUS420J2" → SUS 420 J 2. */
function gradeTokens(name: string): string[] {
  const s = name
    .toUpperCase()
    .replace(/\bMILD\s+STEEL\b/g, "MS")
    .replace(/\bSTAINLESS(\s+STEEL)?\b/g, "SUS")
    .replace(/\b\d+\s*-?\s*SIDES?\b/g, " ")    // "6 SIDE", "4-sides"
    .replace(/\b\d+\s*SM\b/g, " ")             // "6SM" = six-side milled
    .replace(/\bSS(?!\s*400\b)(?=\s*\d|\b)/g, "SUS"); // SS 304 → SUS 304 (SS400 is mild steel)
  return s
    .split(/[^A-Z0-9]+/)
    .flatMap((t) => t.match(/[A-Z]+|\d+/g) ?? [])
    .filter((t) => !NOISE.has(t));
}

/** "exact" when every grade token we asked for appears in what was quoted;
 *  "unknown" when either side names no grade. */
export function materialMatch(asked: string | null | undefined, quoted: string | null | undefined): MaterialMatch {
  const a = gradeTokens(asked ?? "");
  const q = gradeTokens(quoted ?? "");
  if (a.length === 0 || q.length === 0) return "unknown";
  const pool = [...q];
  for (const t of a) {
    const i = pool.indexOf(t);
    if (i < 0) return "different";
    pool.splice(i, 1);
  }
  return "exact";
}
