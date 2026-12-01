declare module "qrcode" {
  export function toString(
    text: string,
    options: {
      type: "svg";
      margin?: number;
      width?: number;
      color?: { dark?: string; light?: string };
      errorCorrectionLevel?: "L" | "M" | "Q" | "H";
    },
  ): Promise<string>;
}
