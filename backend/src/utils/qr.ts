import QRCode from "qrcode";

export async function generateQrSvg(text: string): Promise<string> {
  return QRCode.toString(text, {
    type: "svg",
    margin: 2,
    width: 280,
    color: {
      dark: "#0F766E",
      light: "#FFFFFF"
    }
  });
}

export async function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    margin: 2,
    width: 280,
    color: {
      dark: "#0F766E",
      light: "#FFFFFF"
    }
  });
}
