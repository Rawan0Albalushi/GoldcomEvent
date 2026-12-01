import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, type Bootstrap } from "../lib/api";

type KioskValue = {
  boot: Bootstrap | null;
  error: boolean;
  reload: () => void;
};

const KioskContext = createContext<KioskValue | null>(null);

export function KioskProvider({ children }: { children: ReactNode }) {
  const [boot, setBoot] = useState<Bootstrap | null>(null);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api<Bootstrap>("/api/bootstrap")
      .then((data) => {
        if (cancelled) return;
        setBoot(data);
        setError(false);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const value = useMemo(
    () => ({
      boot,
      error,
      reload: () => setTick((current) => current + 1),
    }),
    [boot, error],
  );

  return <KioskContext value={value}>{children}</KioskContext>;
}

export function useKiosk() {
  const value = useContext(KioskContext);
  if (!value) throw new Error("useKiosk must be used within KioskProvider");
  return value;
}
