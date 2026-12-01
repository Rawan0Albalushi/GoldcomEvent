import { toString as qrToSvg } from "qrcode";
import { useEffect, useState } from "react";

type Props = {
  value: string;
  label: string;
};

export function QrCode({ value, label }: Props) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!value) return;
    void qrToSvg(value, {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#493220", light: "#ffffff" },
    }).then((markup) => {
      if (!cancelled) setSvg(markup);
    }).catch(() => {
      if (!cancelled) setSvg("");
    });
    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <div className="size-28 bg-paper" role="img" aria-label={label}>
      {svg ? (
        <div className="size-full [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <span className="block size-full bg-border" />
      )}
    </div>
  );
}
