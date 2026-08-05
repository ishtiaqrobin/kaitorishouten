import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Condition } from "@/data/catalog";
import { getProduct } from "@/data/catalog";

export type ReservationLine = {
  productId: string;
  condition: Condition;
  quantity: number;
};

type ReservationContextValue = {
  lines: ReservationLine[];
  count: number;
  total: number;
  add: (productId: string, condition: Condition, quantity?: number) => void;
  setQuantity: (productId: string, condition: Condition, quantity: number) => void;
  remove: (productId: string, condition: Condition) => void;
  clear: () => void;
};

const STORAGE_KEY = "kaitori-reservation";

const ReservationContext = createContext<ReservationContextValue | null>(null);

export function ReservationProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<ReservationLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw) as ReservationLine[]);
    } catch {
      /* ignore malformed storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore quota errors */
    }
  }, [lines, hydrated]);

  const add = useCallback((productId: string, condition: Condition, quantity = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.productId === productId && l.condition === condition);
      if (found) {
        return prev.map((l) =>
          l === found ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l,
        );
      }
      return [...prev, { productId, condition, quantity }];
    });
  }, []);

  const setQuantity = useCallback(
    (productId: string, condition: Condition, quantity: number) => {
      setLines((prev) =>
        quantity <= 0
          ? prev.filter((l) => !(l.productId === productId && l.condition === condition))
          : prev.map((l) =>
              l.productId === productId && l.condition === condition
                ? { ...l, quantity: Math.min(99, quantity) }
                : l,
            ),
      );
    },
    [],
  );

  const remove = useCallback((productId: string, condition: Condition) => {
    setLines((prev) =>
      prev.filter((l) => !(l.productId === productId && l.condition === condition)),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<ReservationContextValue>(() => {
    const count = lines.reduce((sum, l) => sum + l.quantity, 0);
    const total = lines.reduce((sum, l) => {
      const product = getProduct(l.productId);
      return product ? sum + product.prices[l.condition] * l.quantity : sum;
    }, 0);
    return { lines, count, total, add, setQuantity, remove, clear };
  }, [lines, add, setQuantity, remove, clear]);

  return <ReservationContext.Provider value={value}>{children}</ReservationContext.Provider>;
}

export function useReservation() {
  const ctx = useContext(ReservationContext);
  if (!ctx) throw new Error("useReservation must be used inside ReservationProvider");
  return ctx;
}
