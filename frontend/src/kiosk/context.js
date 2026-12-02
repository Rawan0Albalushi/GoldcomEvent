import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
const KioskContext = createContext(null);
export function KioskProvider({ children }) {
    const [boot, setBoot] = useState(null);
    const [error, setError] = useState(false);
    const [tick, setTick] = useState(0);
    useEffect(() => {
        let cancelled = false;
        api("/api/bootstrap")
            .then((data) => {
            if (cancelled)
                return;
            setBoot(data);
            setError(false);
        })
            .catch(() => {
            if (!cancelled)
                setError(true);
        });
        return () => {
            cancelled = true;
        };
    }, [tick]);
    const value = useMemo(() => ({
        boot,
        error,
        reload: () => setTick((current) => current + 1),
    }), [boot, error]);
    return _jsx(KioskContext, { value: value, children: children });
}
export function useKiosk() {
    const value = useContext(KioskContext);
    if (!value)
        throw new Error("useKiosk must be used within KioskProvider");
    return value;
}
