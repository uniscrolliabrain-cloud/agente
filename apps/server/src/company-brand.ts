// Guarda la identidad visual de una empresa y admite solo imágenes PNG pequeñas.
import { z } from "zod";
import type { Store } from "./db.ts";
import { withTenantRls } from "./db-rls.ts";
import { AppError } from "./errors.ts";

const MAX_IMAGE_BYTES = 128 * 1024;
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const png = z.string().max(Math.ceil(MAX_IMAGE_BYTES / 3) * 4).refine(encoded => {
  const bytes = Buffer.from(encoded, "base64");
  if (bytes.length < 33 || bytes.length > MAX_IMAGE_BYTES || bytes.toString("base64") !== encoded) return false;
  if (bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
      bytes.readUInt32BE(8) !== 13 || bytes.toString("ascii", 12, 16) !== "IHDR") return false;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  return width >= 1 && height >= 1 && width <= 2048 && height <= 2048;
}, "La imagen debe ser PNG de hasta 128 KiB y 2048 × 2048 píxeles.");

export const companyBrandInput = z.strictObject({
  expectedVersion: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER - 1),
  name: z.string().trim().min(1).max(80),
  entryText: z.string().trim().max(220),
  primary: color,
  secondary: color,
  logo: png.nullable(),
  icon: png.nullable(),
});
type BrandInput = z.infer<typeof companyBrandInput>;
export type CompanyBrand = Omit<BrandInput, "expectedVersion"> & { version: number };
const KIND = "company-brand";
const ID = "brand";
const keyOf = (tenantId: string) => `${tenantId}:${tenantId}`;

export async function readCompanyBrand(db: Store, tenantId: string): Promise<CompanyBrand | null> {
  const row = await withTenantRls(db, tenantId,
    () => db.get<CompanyBrand>(keyOf(tenantId), KIND, ID));
  return row ? {
    version: row.version, name: row.name, entryText: row.entryText, primary: row.primary,
    secondary: row.secondary, logo: row.logo, icon: row.icon,
  } : null;
}

export async function saveCompanyBrand(db: Store, tenantId: string, input: BrandInput): Promise<CompanyBrand> {
  const { expectedVersion, ...fields } = input;
  const brand = { ...fields, version: expectedVersion + 1 };
  const saved = await withTenantRls(db, tenantId, () => expectedVersion === 0
    ? db.insertIfAbsent(keyOf(tenantId), KIND, { id: ID, ...brand })
    : db.compareAndSwap(keyOf(tenantId), KIND, ID, { version: expectedVersion }, brand));
  if (!saved) throw new AppError("La marca cambió en otro sitio. Vuelve a abrir Ajustes.", 409);
  return brand;
}

/** Sin ficha vuelve la marca de AgntiaPro. Quien la quita ve antes la última versión. */
export async function removeCompanyBrand(db: Store, tenantId: string, expectedVersion: number): Promise<void> {
  await withTenantRls(db, tenantId, async () => {
    const row = await db.get<CompanyBrand>(keyOf(tenantId), KIND, ID);
    if (!row) return;
    if (row.version !== expectedVersion) throw new AppError("La marca cambió en otro sitio. Vuelve a abrir Ajustes.", 409);
    await db.remove(keyOf(tenantId), KIND, ID);
  });
}
