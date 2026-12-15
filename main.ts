// One Spreadsheet Formula That Saves an Hour — entry program.
// Writes the formula guide to /output/entry.txt and self-checks the
// 1,000-character cap and the four required parts before handing in.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const lines = [
  "ONE FORMULA, WHOLE PIVOT TABLE (Google Sheets)",
  "Paste in a blank cell; A2:C holds Rep | Order | Amount:",
  `=QUERY(A2:C,"select A, sum(C), count(B) where A is not null group by A order by sum(C) desc label A 'Rep', sum(C) 'Total $', count(B) 'Orders'",0)`,
  "",
  "Example in:        Result:",
  "Ana | #101 | 40    Rep | Total $ | Orders",
  "Ben | #102 | 25    Ana | 100     | 2",
  "Ana | #103 | 60    Ben | 40      | 2",
  "Ben | #104 | 15",
  "",
  "When: every weekly/monthly roll-up — no pivot table to rebuild;",
  "new rows fold in automatically, ranked by total.",
  "",
  "Error checklist:",
  "- Totals 0/blank: amounts stored as text; fix with VALUE() or Format > Number.",
  "- #VALUE!: a text cell inside C; hunt it with =FILTER(C2:C,ISTEXT(C2:C)).",
  "- Header counted as data: start the range at A2, headers stay out.",
  "- One rep splits in two: trailing spaces; clean the source with TRIM.",
  "- Wrong column: letters are range-relative (in A2:C, C is column 3).",
];

const entry = lines.join("\n") + "\n";
const required = ["=QUERY(", "Example in:", "Result:", "When:", "Error checklist:"];
for (const part of required) {
  if (!entry.includes(part)) throw new Error(`entry is missing: ${part}`);
}
if (entry.length > 1000) throw new Error(`entry is ${entry.length} characters, cap is 1000`);
// The example must add up exactly as the formula would return it.
const example = [["Ana", 40], ["Ben", 25], ["Ana", 60], ["Ben", 15]] as const;
const totals = new Map<string, number>();
for (const [rep, amount] of example) totals.set(rep, (totals.get(rep) ?? 0) + amount);
if (totals.get("Ana") !== 100 || totals.get("Ben") !== 40) {
  throw new Error("example totals do not match the printed result");
}

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "entry.txt"), entry);
console.log(`entry.txt written: ${entry.length} characters`);
