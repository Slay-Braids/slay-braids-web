"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { findBundle, type Bundle } from "@/content/catalogue";

/**
 * The bag (cart), kept on this device (localStorage). No payment yet: checkout sends the whole
 * bag to SLAY BRAIDS on WhatsApp. When online payment (Paystack) comes, it replaces that step.
 */
export interface BagLine {
  code: string;
  qty: number;
}
interface BagState {
  lines: { bundle: Bundle; qty: number }[];
  count: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (code: string, qty?: number) => void;
  setQty: (code: string, qty: number) => void;
  remove: (code: string) => void;
  clear: () => void;
}
const KEY = "slay-bag";
const Ctx = createContext<BagState | null>(null);

export function BagProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<BagLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "[]") as BagLine[];
      // Read once after hydration: the static HTML always renders an empty bag.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(v)) setRaw(v.filter((l) => findBundle(l.code) && l.qty > 0));
    } catch {
      /* empty bag */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(raw));
    } catch {
      /* not kept between visits */
    }
  }, [raw, ready]);
  const add = useCallback((code: string, qty = 1) => {
    setRaw((r) => {
      const i = r.findIndex((l) => l.code === code);
      if (i < 0) return [...r, { code, qty }];
      const next = [...r];
      next[i] = { code, qty: next[i]!.qty + qty };
      return next;
    });
    setOpen(true);
  }, []);
  const setQty = useCallback(
    (code: string, qty: number) =>
      setRaw((r) => (qty <= 0 ? r.filter((l) => l.code !== code) : r.map((l) => (l.code === code ? { code, qty } : l)))),
    [],
  );
  const remove = useCallback((code: string) => setRaw((r) => r.filter((l) => l.code !== code)), []);
  const clear = useCallback(() => setRaw([]), []);
  const value = useMemo<BagState>(() => {
    const lines = raw.map((l) => ({ bundle: findBundle(l.code)!, qty: l.qty })).filter((l) => l.bundle);
    return { lines, count: lines.reduce((a, l) => a + l.qty, 0), open, setOpen, add, setQty, remove, clear };
  }, [raw, open, add, setQty, remove, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBag() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBag outside BagProvider");
  return v;
}
