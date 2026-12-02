import { jsx as _jsx } from "react/jsx-runtime";
import { toString as qrToSvg } from "qrcode";
import { useEffect, useState } from "react";
export function QrCode({ value, label }) {
    const [svg, setSvg] = useState("");
    useEffect(() => {
        let cancelled = false;
        if (!value)
            return;
        void qrToSvg(value, {
            type: "svg",
            margin: 1,
            errorCorrectionLevel: "M",
            color: { dark: "#493220", light: "#ffffff" },
        }).then((markup) => {
            if (!cancelled)
                setSvg(markup);
        }).catch(() => {
            if (!cancelled)
                setSvg("");
        });
        return () => {
            cancelled = true;
        };
    }, [value]);
    return (_jsx("div", { className: "size-28 bg-paper", role: "img", "aria-label": label, children: svg ? (_jsx("div", { className: "size-full [&_svg]:size-full", dangerouslySetInnerHTML: { __html: svg } })) : (_jsx("span", { className: "block size-full bg-border" })) }));
}
