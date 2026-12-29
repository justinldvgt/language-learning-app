/**
 * Makes big progress smaller before it is uploaded: the account table allows at most 1 MB per person,
 * and three courses with up to 1,000 words each would be more than that.
 *
 * Per-word lists repeat their field names for every word. Packed, the names are written once:
 *   { "food:apfel": { correct: 3, wrong: 1 } }  →  { fields: ["correct", "wrong"], rows: { "food:apfel": [3, 1] } }
 * Very big progress is packed tighter: the word keys are written once for all lists, and rows start with
 * the number of their key: { keys: ["food:apfel"], tables: { words: { fields, rows: [[0, 3, 1]] } } }
 * Days are written once too: `dates` names the fields that hold a number from the list `days` instead of a day.
 * App versions from before the Swedish course can't read that, so it is only used when it is needed.
 * Only the upload is packed. On the device and in backup files everything stays as it is.
 */
type Data = Record<string, unknown>;
type Table = { fields: string[]; rows: Record<string, unknown[]> };

/** Smaller progress is uploaded unpacked (in characters). */
export const PACK_FROM = 300_000;
/** Packed progress longer than this is packed tighter (the limit of the account table is 1,000,000 bytes). */
export const PACK_TIGHT_FROM = 700_000;
const MARK = "packed-v1";
const TIGHT_MARK = "packed-v2";
/** `dates` is missing in progress that was saved before days were packed. */
type TightTable = { fields: string[]; dates?: string[]; rows: unknown[][] };
type Tight = { keys: string[]; days?: string[]; tables: Record<string, TightTable> };

const isObject = (value: unknown): value is Data => typeof value === "object" && value !== null && !Array.isArray(value);

/** Turns a list of objects that all have the same fields into a table, or returns null if it isn't one. */
function toTable(value: unknown): Table | null {
  if (!isObject(value)) return null;
  const entries = Object.entries(value);
  const first = entries[0]?.[1];
  if (!isObject(first)) return null;
  const fields = Object.keys(first);
  const same = entries.every(
    ([, entry]) => isObject(entry) && Object.keys(entry).length === fields.length && fields.every((field) => field in entry),
  );
  if (!same) return null;
  return { fields, rows: Object.fromEntries(entries.map(([key, entry]) => [key, fields.map((field) => (entry as Data)[field])])) };
}

const fromTable = ({ fields, rows }: Table): Data =>
  Object.fromEntries(Object.entries(rows).map(([key, row]) => [key, Object.fromEntries(fields.map((field, i) => [field, row[i]]))]));

/** Gives every text a number, in the order they come. */
function numbering() {
  const index = new Map<string, number>();
  const numberOf = (text: string) => {
    if (!index.has(text)) index.set(text, index.size);
    return index.get(text)!;
  };
  return { numberOf, list: () => [...index.keys()] };
}

const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value);

function tighten(tables: Record<string, Table>): Tight {
  const keys = numbering();
  const days = numbering();
  const tight: Record<string, TightTable> = {};
  for (const [name, { fields, rows }] of Object.entries(tables)) {
    const all = Object.values(rows);
    // Only fields that hold nothing but days (or null), so they can be turned back safely.
    const isDate = fields.map((_, i) => all.every((row) => row[i] === null || isDay(row[i])));
    tight[name] = {
      fields,
      dates: fields.filter((_, i) => isDate[i]),
      rows: Object.entries(rows).map(([key, row]) => [keys.numberOf(key), ...row.map((value, i) => (isDate[i] && value !== null ? days.numberOf(value as string) : value))]),
    };
  }
  return { tables: tight, keys: keys.list(), days: days.list() };
}

const loosen = ({ keys, days = [] }: Omit<Tight, "tables">, { fields, dates = [], rows }: TightTable): Table => {
  const isDate = fields.map((field) => dates.includes(field));
  return {
    fields,
    rows: Object.fromEntries(rows.map(([key, ...row]) => [keys[key as number], row.map((value, i) => (isDate[i] && value !== null ? days[value as number] : value))])),
  };
};

export function pack(data: Data, from = PACK_FROM, tightFrom = PACK_TIGHT_FROM): Data {
  if (JSON.stringify(data).length < from) return data;
  const tables: Record<string, Table> = {};
  const rest: Data = {};
  for (const [key, value] of Object.entries(data)) {
    const table = toTable(value);
    if (table) tables[key] = table;
    else rest[key] = value;
  }
  // One long text takes less space in the database than thousands of small values.
  const text = JSON.stringify({ tables, rest });
  return text.length < tightFrom ? { [MARK]: text } : { [TIGHT_MARK]: JSON.stringify({ ...tighten(tables), rest }) };
}

/** The original data; data that isn't packed is returned as it is. */
export function unpack(data: Data): Data {
  const tight = data[TIGHT_MARK];
  if (typeof tight === "string") {
    const { keys, days, tables, rest } = JSON.parse(tight) as Tight & { rest: Data };
    return { ...rest, ...Object.fromEntries(Object.entries(tables).map(([name, table]) => [name, fromTable(loosen({ keys, days }, table))])) };
  }
  const text = data[MARK];
  if (typeof text !== "string") return data;
  const { tables, rest } = JSON.parse(text) as { tables: Record<string, Table>; rest: Data };
  return { ...rest, ...Object.fromEntries(Object.entries(tables).map(([key, table]) => [key, fromTable(table)])) };
}
