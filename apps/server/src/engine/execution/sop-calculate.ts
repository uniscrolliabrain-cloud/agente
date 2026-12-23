// SOP_CALCULATE_V1 - aritmética determinista para pasos `calculate` de un SOP.
//
// La receta declara la operación en JSON (nunca código). El motor sumas,
// cuenta, resta, porcentaje, agrupa y ordena sobre filas de pasos anteriores.
// El dinero va en céntimos enteros y con moneda explícita: si falta la moneda,
// hay más de una o un importe no es entero, el paso falla en claro y no redondea.
import { AppError } from "../../errors.ts";

type Row = Record<string, unknown>;

const OPS = ["sum", "count", "subtract", "percent", "group", "sort", "aggregate"] as const;
type Op = (typeof OPS)[number];

function invalid(message: string, code = "CALCULATE_INVALID"): never {
  throw new AppError(`${code}: ${message}`, 422);
}

function rowsOf(value: unknown, label = "rows"): Row[] {
  let current = value;
  if (typeof current === "string") {
    const text = current.trim();
    if (!text) return [];
    try {
      current = JSON.parse(text);
    } catch {
      invalid(`«${label}» no es un JSON válido de filas`);
    }
  }
  if (current && typeof current === "object" && !Array.isArray(current)) {
    const record = current as Record<string, unknown>;
    if (Array.isArray(record.rows)) current = record.rows;
  }
  if (!Array.isArray(current)) invalid(`«${label}» debe ser una lista de filas (o un objeto con rows)`);
  if (current.length > 10000) invalid(`«${label}» supera el máximo de 10000 filas`);
  return current.map((row, index) => {
    if (!row || typeof row !== "object" || Array.isArray(row))
      invalid(`la fila ${index + 1} de «${label}» no es un objeto`);
    return row as Row;
  });
}

function filteredRows(params: Record<string, unknown>): Row[] {
  const rows = rowsOf(params.rows);
  const where = params.where;
  if (where === undefined) return rows;
  if (!where || typeof where !== "object" || Array.isArray(where)) invalid("where debe ser un objeto campo: valor");
  const entries = Object.entries(where as Record<string, unknown>);
  return rows.filter((row) =>
    entries.every(([key, expected]) =>
      Array.isArray(expected) ? expected.some((value) => value === row[key]) : row[key] === expected,
    ),
  );
}

function fieldOf(row: Row, field: string, index: number): unknown {
  return Object.hasOwn(row, field) ? row[field] : undefined;
}

function numeric(value: unknown, field: string, index: number, money: boolean): number {
  let parsed: number;
  if (typeof value === "number") parsed = value;
  else if (typeof value === "string" && /^-?\d+(?:\.\d+)?$/.test(value.trim())) parsed = Number(value.trim());
  else invalid(`la fila ${index + 1} no tiene un número en «${field}»`, "CALCULATE_FIELD_INVALID");
  if (!Number.isFinite(parsed)) invalid(`«${field}» no es un número finito en la fila ${index + 1}`, "CALCULATE_FIELD_INVALID");
  if (money && !Number.isSafeInteger(parsed))
    invalid(`«${field}» debe estar en céntimos enteros y la fila ${index + 1} trae ${parsed}`, "CALCULATE_MONEY_NOT_INTEGER");
  if (money && !Number.isSafeInteger(parsed)) invalid("importe fuera de rango", "CALCULATE_MONEY_NOT_INTEGER");
  return parsed;
}

function numberParam(value: unknown, name: string, money: boolean): number {
  let parsed: number;
  if (typeof value === "number") parsed = value;
  else if (typeof value === "string" && /^-?\d+(?:\.\d+)?$/.test(value.trim())) parsed = Number(value.trim());
  else invalid(`falta el número «${name}»`, "CALCULATE_PARAM_MISSING");
  if (!Number.isFinite(parsed)) invalid(`«${name}» no es un número finito`);
  if (money && !Number.isSafeInteger(parsed))
    invalid(`«${name}» debe estar en céntimos enteros (recibido ${parsed})`, "CALCULATE_MONEY_NOT_INTEGER");
  return parsed;
}

function currencyOf(params: Record<string, unknown>, rows: Row[], money: boolean, index = 0): string | undefined {
  if (!money) return undefined;
  const declared = typeof params.currency === "string" ? params.currency.trim().toUpperCase() : "";
  const fromRow = typeof rows[index]?.currency === "string" ? (rows[index]!.currency as string).trim().toUpperCase() : "";
  const currency = declared || fromRow;
  if (!currency) invalid("indica la moneda en currency (por ejemplo EUR) o en el campo currency de cada fila", "CALCULATE_CURRENCY_REQUIRED");
  return currency;
}

function ensureSameCurrency(money: boolean, currencies: Array<string | undefined>): string | undefined {
  if (!money) return undefined;
  const unique = new Set(currencies.filter((value): value is string => Boolean(value)));
  if (unique.size > 1) invalid(`hay más de una moneda: ${[...unique].join(", ")}`, "CALCULATE_CURRENCY_MISMATCH");
  const currency = [...unique][0];
  if (!currency) invalid("indica la moneda en currency (por ejemplo EUR) o en el campo currency de cada fila", "CALCULATE_CURRENCY_REQUIRED");
  return currency;
}

function moneyFields(money: boolean, currency: string | undefined) {
  return money && currency ? { currency, unit: "cents" as const } : {};
}

function isAbsent(value: unknown): boolean {
  return value === undefined || value === null || (typeof value === "string" && value.trim() === "");
}

// Un importe ausente no se convierte en 0 en silencio: se cuenta en `missing`
// y `complete` queda en false. La moneda es obligatoria en cuanto hay importes.
function valuesWithCurrency(params: Record<string, unknown>, rows: Row[], field: string, money: boolean) {
  const declared = typeof params.currency === "string" ? params.currency.trim().toUpperCase() : "";
  const values: number[] = [];
  const rowCurrencies: Array<string | undefined> = [];
  let missing = 0;
  rows.forEach((row, index) => {
    const value = fieldOf(row, field, index);
    if (isAbsent(value)) {
      missing += 1;
      return;
    }
    values.push(numeric(value, field, index, money));
    const own = typeof row.currency === "string" ? (row.currency as string).trim().toUpperCase() : "";
    rowCurrencies.push(own || declared || undefined);
  });
  if (!money) return { values, currency: undefined, missing };
  if (values.length === 0) return { values, currency: declared || undefined, missing };
  const currency = ensureSameCurrency(true, rowCurrencies);
  return { values, currency, missing };
}

function compareValues(a: unknown, b: unknown, field: string, index: number): number {
  const av = a === null || a === undefined ? "" : a;
  const bv = b === null || b === undefined ? "" : b;
  if (typeof av === "number" && typeof bv === "number") return av - bv;
  if (typeof av === "number" || typeof bv === "number")
    invalid(`el campo «${field}» mezcla números y texto en la fila ${index + 1}`, "CALCULATE_FIELD_INVALID");
  return String(av).localeCompare(String(bv), "es");
}

/** Ejecuta una declaración de cálculo y devuelve un resultado con forma estable. */
export function runCalculate(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) invalid("la declaración debe ser un objeto JSON");
  const params = raw as Record<string, unknown>;
  const op = params.op;
  if (typeof op !== "string" || !(OPS as readonly string[]).includes(op))
    invalid(`operación desconocida «${String(op)}». Usa ${OPS.join(", ")}`, "CALCULATE_OP_UNKNOWN");
  const money = params.money === true;
  if (params.money !== undefined && typeof params.money !== "boolean") invalid("money debe ser true o false");
  const field = typeof params.field === "string" ? params.field.trim() : "";

  switch (op as Op) {
    case "count": {
      const rows = filteredRows(params);
      return { op: "count", count: rows.length };
    }
    case "sum": {
      if (Array.isArray(params.values)) {
        const declared = typeof params.currency === "string" ? params.currency.trim().toUpperCase() : "";
        const values = params.values.map((value, index) => numberParam(value, `values[${index}]`, money));
        let currency: string | undefined;
        if (money) {
          if (values.length === 0) currency = declared || undefined;
          else {
            if (!declared) invalid("indica la moneda en currency para sumar importes", "CALCULATE_CURRENCY_REQUIRED");
            currency = declared;
          }
        }
        const total = values.reduce((acc, value) => acc + value, 0);
        return { op: "sum", count: values.length, missing: 0, complete: true, total, ...moneyFields(money, currency) };
      }
      if (!field) invalid("sum necesita field o values");
      const rows = filteredRows(params);
      const { values, currency, missing } = valuesWithCurrency(params, rows, field, money);
      const total = values.reduce((acc, value) => acc + value, 0);
      return { op: "sum", count: values.length, missing, complete: missing === 0, total, ...moneyFields(money, currency) };
    }
    case "aggregate": {
      if (!field) invalid("aggregate necesita field");
      const rows = filteredRows(params);
      const { values, currency, missing } = valuesWithCurrency(params, rows, field, money);
      if (values.length === 0)
        return { op: "aggregate", count: 0, missing, complete: missing === 0, ...moneyFields(money, currency) };
      const total = values.reduce((acc, value) => acc + value, 0);
      const min = Math.min(...values);
      const max = Math.max(...values);
      const average = money ? Math.round(total / values.length) : Math.round((total / values.length) * 100) / 100;
      return {
        op: "aggregate", count: values.length, missing, complete: missing === 0, total, min, max, average,
        ...moneyFields(money, currency),
      };
    }
    case "subtract": {
      const left = numberParam(params.left, "left", money);
      const right = numberParam(params.right, "right", money);
      const currency = money
        ? ensureSameCurrency(true, [
            typeof params.currency === "string" ? params.currency.trim().toUpperCase() : undefined,
            typeof params.leftCurrency === "string" ? params.leftCurrency.trim().toUpperCase() : undefined,
            typeof params.rightCurrency === "string" ? params.rightCurrency.trim().toUpperCase() : undefined,
          ])
        : undefined;
      return { op: "subtract", left, right, value: left - right, ...moneyFields(money, currency) };
    }
    case "percent": {
      // Dos formas: {part, total} devuelve el porcentaje que representa la parte;
      // {of, rate} devuelve el importe que supone ese porcentaje (por ejemplo un IVA).
      if (params.of !== undefined || params.rate !== undefined) {
        const base = numberParam(params.of, "of", money);
        const rate = numberParam(params.rate, "rate", false);
        if (rate < 0 || rate > 100) invalid("rate debe estar entre 0 y 100");
        const exact = (base * rate) / 100;
        if (money && !Number.isSafeInteger(exact)) {
          const rounded = Math.round(exact);
          const declared = typeof params.currency === "string" ? params.currency.trim().toUpperCase() : "";
          if (!declared) invalid("indica la moneda en currency (por ejemplo EUR)", "CALCULATE_CURRENCY_REQUIRED");
          return { op: "percent", of: base, rate, total: rounded, rounding: "cents", ...moneyFields(true, declared) };
        }
        const value = money ? exact : Math.round(exact * 100) / 100;
        const currency = money
          ? ensureSameCurrency(true, [typeof params.currency === "string" ? params.currency.trim().toUpperCase() : undefined])
          : undefined;
        return { op: "percent", of: base, rate, total: value, ...moneyFields(money, currency) };
      }
      const part = numberParam(params.part, "part", money);
      const total = numberParam(params.total, "total", money);
      if (total === 0) invalid("no se puede calcular un porcentaje sobre cero", "CALCULATE_ZERO_TOTAL");
      const decimals = params.decimals === undefined ? 2 : numberParam(params.decimals, "decimals", false);
      if (!Number.isInteger(decimals) || decimals < 0 || decimals > 6) invalid("decimals debe ser un entero entre 0 y 6");
      const factor = 10 ** decimals;
      const value = Math.round(((part / total) * 100) * factor) / factor;
      const currency = money
        ? ensureSameCurrency(true, [typeof params.currency === "string" ? params.currency.trim().toUpperCase() : undefined])
        : undefined;
      return { op: "percent", part, total, value, ...moneyFields(money, currency) };
    }
    case "group": {
      const by = typeof params.by === "string" ? params.by.trim() : "";
      if (!by) invalid("group necesita by");
      const aggregate = params.aggregate === undefined ? "count" : String(params.aggregate);
      if (aggregate !== "count" && aggregate !== "sum") invalid("group.aggregate debe ser count o sum");
      if (aggregate === "sum" && !field) invalid("group con sum necesita field");
      const rows = filteredRows(params);
      const declared = typeof params.currency === "string" ? params.currency.trim().toUpperCase() : "";
      const buckets = new Map<string, { key: string; count: number; total: number; currencies: Array<string | undefined> }>();
      let missing = 0;
      rows.forEach((row, index) => {
        const rawKey = fieldOf(row, by, index);
        const key = rawKey === undefined || rawKey === null ? "" : String(rawKey);
        const bucket = buckets.get(key) ?? { key, count: 0, total: 0, currencies: [] };
        bucket.count += 1;
        if (aggregate === "sum") {
          const rawValue = fieldOf(row, field, index);
          if (isAbsent(rawValue)) missing += 1;
          else {
            bucket.total += numeric(rawValue, field, index, money);
            const own = typeof row.currency === "string" ? (row.currency as string).trim().toUpperCase() : "";
            bucket.currencies.push(own || declared || undefined);
          }
        }
        buckets.set(key, bucket);
      });
      let currency: string | undefined;
      if (money) {
        if (aggregate === "sum") {
          const currencies = [...buckets.values()].flatMap((bucket) => bucket.currencies).filter((value): value is string => Boolean(value));
          currency = currencies.length ? ensureSameCurrency(true, currencies) : declared || undefined;
          if (currencies.length === 0 && buckets.size > 0 && rows.some((row, index) => !isAbsent(fieldOf(row, field, index))))
            invalid("indica la moneda en currency (por ejemplo EUR) o en el campo currency de cada fila", "CALCULATE_CURRENCY_REQUIRED");
        } else {
          currency = declared || undefined;
        }
      }
      const groups = [...buckets.values()]
        .map((bucket) => ({
          key: bucket.key,
          count: bucket.count,
          ...(aggregate === "sum" ? { total: bucket.total } : {}),
        }))
        .sort((a, b) => {
          const av = "total" in a ? (a.total as number) : a.count;
          const bv = "total" in b ? (b.total as number) : b.count;
          return bv - av || a.key.localeCompare(b.key, "es");
        });
      return {
        op: "group",
        by,
        aggregate,
        groups,
        ...(aggregate === "sum" ? { missing, complete: missing === 0 } : {}),
        ...(money && aggregate === "sum" ? { ...moneyFields(true, currency) } : {}),
      };
    }
    case "sort": {
      const by = typeof params.by === "string" ? params.by.trim() : "";
      if (!by) invalid("sort necesita by");
      const direction = params.direction === undefined ? "asc" : String(params.direction);
      if (direction !== "asc" && direction !== "desc") invalid("sort.direction debe ser asc o desc");
      const rows = filteredRows(params);
      const sorted = rows
        .map((row, index) => ({ row, index }))
        .sort((a, b) => {
          const comparison = compareValues(fieldOf(a.row, by, a.index), fieldOf(b.row, by, b.index), by, a.index);
          return (direction === "desc" ? -comparison : comparison) || a.index - b.index;
        })
        .map(({ row }) => row);
      const limit = params.limit === undefined ? undefined : numberParam(params.limit, "limit", false);
      if (limit !== undefined && (!Number.isInteger(limit) || limit < 1 || limit > 10000))
        invalid("limit debe ser un entero entre 1 y 10000");
      const result = limit === undefined ? sorted : sorted.slice(0, limit);
      return { op: "sort", rows: result, count: result.length };
    }
  }
  return invalid(`operación desconocida «${String(op)}»`, "CALCULATE_OP_UNKNOWN");
}
