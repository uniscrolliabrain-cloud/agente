// Lee y aplica la identidad visual de la empresa activa.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { apiFetch } from "../api/client";
import { txt } from "../i18n";
import "./company-brand.css";

export interface CompanyBrand {
  name: string;
  entryText: string;
  primary: string;
  secondary: string;
  logo: string | null;
  icon: string | null;
  version: number;
}
type BrandDraft = Omit<CompanyBrand, "version"> & { expectedVersion: number };
type BrandModel = { brand: CompanyBrand | null; save: (draft: BrandDraft) => Promise<void>; /** Quita la ficha: vuelven los colores y el nombre de AgntiaPro. */ reset: (version: number) => Promise<void> };

export const CompanyBrandContext = createContext<BrandModel | null>(null);
export const useBrand = () => useContext(CompanyBrandContext);
export const brandImage = (image: string) => `data:image/png;base64,${image}`;

function channels(hex: string): number[] {
  return [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16));
}

function luminance(hex: string): number {
  const values = channels(hex).map(component => {
    const value = component / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * values[0]! + 0.7152 * values[1]! + 0.0722 * values[2]!;
}

export function accentFor(color: string, dark: boolean): string {
  const background = dark ? luminance("#242329") : luminance("#f5f2ee");
  const source = channels(color);
  const target = dark ? 255 : 0;
  for (let step = 0; step < 20; step++) {
    const hex = "#" + source.map(component =>
      Math.round(component + (target - component) * step / 20).toString(16).padStart(2, "0")).join("");
    const bright = luminance(hex);
    if ((Math.max(bright, background) + 0.05) / (Math.min(bright, background) + 0.05) >= 4.5) return hex;
  }
  return dark ? "#ffffff" : "#000000";
}

export function useCompanyBrand(tenantId: string | undefined, publicEntry: boolean): BrandModel {
  const key = tenantId ?? (publicEntry ? "public" : undefined);
  const active = useRef(key);
  active.current = key;
  const [stored, setStored] = useState<{ key: string; value: CompanyBrand | null }>();
  const brand = stored?.key === key ? stored?.value ?? null : null;
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const load = tenantId
      ? apiFetch<CompanyBrand | null>("/api/company/brand", { signal: controller.signal })
      : fetch("/api/app-brand", { cache: "no-store", signal: controller.signal }).then(response =>
          response.ok ? response.json() as Promise<CompanyBrand | null> : null);
    void load.then(value => {
      if (!controller.signal.aborted) setStored({ key, value });
    }).catch(() => undefined);
    return () => controller.abort();
  }, [key, tenantId]);
  useEffect(() => {
    if (!brand) return;
    const root = document.documentElement;
    const originalTitle = document.title;
    const icon = document.createElement("link");
    const shades = {
      "--company-accent": accentFor(brand.primary, false),
      "--company-accent-dark": accentFor(brand.primary, true),
      "--company-secondary": accentFor(brand.secondary, false),
      "--company-secondary-dark": accentFor(brand.secondary, true),
    };
    root.dataset.companyBrand = "true";
    for (const [name, value] of Object.entries(shades)) root.style.setProperty(name, value);
    document.title = brand.name;
    if (brand.icon) {
      icon.rel = "icon";
      icon.type = "image/png";
      icon.href = brandImage(brand.icon);
      document.head.append(icon);
    }
    return () => {
      delete root.dataset.companyBrand;
      for (const name of Object.keys(shades)) root.style.removeProperty(name);
      document.title = originalTitle;
      icon.remove();
    };
  }, [brand]);
  return {
    brand,
    save: async draft => {
      if (!tenantId || !key) throw Error(txt("Abre tu empresa para editar la marca."));
      const value = await apiFetch<CompanyBrand>("/api/company/brand", { method: "PUT", body: draft });
      if (active.current === key) setStored({ key, value });
    },
    reset: async version => {
      if (!tenantId || !key) throw Error(txt("Abre tu empresa para editar la marca."));
      await apiFetch<void>("/api/company/brand", { method: "DELETE", body: { expectedVersion: version } });
      if (active.current === key) setStored({ key, value: null });
    },
  };
}
