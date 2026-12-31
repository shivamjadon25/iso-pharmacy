import QRCode from "qrcode";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function generateQrPng(url: string, width = 512): Promise<Buffer> {
  return QRCode.toBuffer(url, {
    type: "png",
    width,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#0f172a", light: "#ffffff" },
  });
}

export async function generateQrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#0f172a", light: "#ffffff" },
  });
}

/**
 * Generates a clean printable A4 PDF poster containing the pharmacy QR code,
 * name, address, public URL, and compliance disclaimer.
 * Never embeds internal tokens or dashboard links.
 */
export async function generateQrPosterPdf(params: {
  pharmacyName: string;
  publicUrl: string;
  address?: string;
  phone?: string;
  licenceNumber?: string;
}): Promise<Buffer> {
  const doc = await PDFDocument.create();
  // A4 in points: 595.28 x 841.89
  const page = doc.addPage([595.28, 841.89]);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  const primary = rgb(0.016, 0.471, 0.341); // Medical green
  const slate = rgb(0.059, 0.09, 0.165);
  const muted = rgb(0.392, 0.455, 0.545);

  // Header band
  page.drawRectangle({
    x: 0,
    y: 720,
    width: 595.28,
    height: 121.89,
    color: primary,
  });

  const title = params.pharmacyName.slice(0, 42);
  page.drawText(title, {
    x: 48,
    y: 780,
    size: 26,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  page.drawText("Scan to view our latest published medicine catalogue & details", {
    x: 48,
    y: 748,
    size: 12,
    font: fontRegular,
    color: rgb(0.86, 0.96, 0.92),
  });

  // QR code centered
  const qrPng = await generateQrPng(params.publicUrl, 768);
  const qrImage = await doc.embedPng(qrPng);
  const qrSize = 300;
  const qrX = (595.28 - qrSize) / 2;
  const qrY = 365;

  // Frame around QR
  page.drawRectangle({
    x: qrX - 20,
    y: qrY - 20,
    width: qrSize + 40,
    height: qrSize + 40,
    borderColor: rgb(0.82, 0.85, 0.88),
    borderWidth: 2,
    color: rgb(1, 1, 1),
  });

  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });

  page.drawText("SCAN QR CODE", {
    x: 238,
    y: 312,
    size: 14,
    font: fontBold,
    color: primary,
  });

  const displayUrl = params.publicUrl.slice(0, 65);
  page.drawText(displayUrl, {
    x: 48,
    y: 280,
    size: 12,
    font: fontRegular,
    color: slate,
  });

  let infoY = 230;
  if (params.address) {
    page.drawText(`Address: ${params.address.slice(0, 75)}`, {
      x: 48,
      y: infoY,
      size: 11,
      font: fontRegular,
      color: slate,
    });
    infoY -= 20;
  }
  if (params.phone) {
    page.drawText(`Phone: ${params.phone}`, {
      x: 48,
      y: infoY,
      size: 11,
      font: fontRegular,
      color: slate,
    });
    infoY -= 20;
  }
  if (params.licenceNumber) {
    page.drawText(`Drug Licence No.: ${params.licenceNumber}`, {
      x: 48,
      y: infoY,
      size: 11,
      font: fontRegular,
      color: slate,
    });
  }

  // Disclaimer footer
  page.drawLine({
    start: { x: 48, y: 110 },
    end: { x: 547.28, y: 110 },
    thickness: 0.75,
    color: rgb(0.85, 0.87, 0.9),
  });
  page.drawText(
    "Disclaimer: Public catalogue reflects the last formally published stock snapshot and does not",
    { x: 48, y: 88, size: 9, font: fontRegular, color: muted }
  );
  page.drawText(
    "guarantee live counter availability. No medical advice or online ordering is provided.",
    { x: 48, y: 74, size: 9, font: fontRegular, color: muted }
  );

  const bytes = await doc.save();
  return Buffer.from(bytes);
}
