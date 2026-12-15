export interface BookingReceiptPdfInput {
  bookingRef: string;
  transactionId: string;
  guestName: string;
  phone: string;
  email: string;
  experienceTitle: string;
  durationLabel: string;
  stayDates: string;
  daysCount: number;
  guestCount: number;
  paymentMethodLabel: string;
  payableAmount: number;
  remainingAmount?: number;
  paymentOption?: string;
}

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt

function yFromTop(top: number): number {
  return PAGE_H - top;
}

function rgbColor(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return `${r.toFixed(4)} ${g.toFixed(4)} ${b.toFixed(4)}`;
}

/**
 * Encodes text as a WinAnsi pure-ASCII PDF string literal (safe for Helvetica/Times).
 */
function pdfStr(text: string): string {
  let out = "";
  for (const ch of String(text ?? "")) {
    if (ch === "\\") out += "\\\\";
    else if (ch === "(") out += "\\(";
    else if (ch === ")") out += "\\)";
    else if (ch === "•") out += "\\225";
    else if (ch === "–" || ch === "—") out += "\\226";
    else if (ch === "₹") out += "INR ";
    else {
      const code = ch.charCodeAt(0);
      if (code >= 32 && code <= 126) {
        out += ch;
      } else if (code >= 160 && code <= 255) {
        out += `\\${code.toString(8).padStart(3, "0")}`;
      } else {
        out += " ";
      }
    }
  }
  return `(${out})`;
}

/**
 * Rough average character width estimator for Helvetica/Times wrapping.
 */
function wrapText(text: string, fontSize: number, maxWidthPt: number): string[] {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  const avgCharW = fontSize * 0.53;
  const maxChars = Math.max(12, Math.floor(maxWidthPt / avgCharW));
  if (clean.length <= maxChars) return [clean];

  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      if (word.length <= maxChars) {
        current = word;
      } else {
        for (let i = 0; i < word.length; i += maxChars) {
          lines.push(word.slice(i, i + maxChars));
        }
      }
    } else if ((current + " " + word).length <= maxChars) {
      current += " " + word;
    } else {
      lines.push(current);
      if (word.length <= maxChars) {
        current = word;
      } else {
        current = "";
        for (let i = 0; i < word.length; i += maxChars) {
          const part = word.slice(i, i + maxChars);
          if (i + maxChars >= word.length) current = part;
          else lines.push(part);
        }
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function roundedRectPath(x: number, top: number, w: number, h: number, r: number): string {
  const rad = Math.min(r, w / 2, h / 2);
  const k = 0.55228475 * rad;
  const x0 = x;
  const x1 = x + w;
  const yTop = yFromTop(top);
  const yBot = yFromTop(top + h);

  return [
    `${(x0 + rad).toFixed(2)} ${yTop.toFixed(2)} m`,
    `${(x1 - rad).toFixed(2)} ${yTop.toFixed(2)} l`,
    `${(x1 - rad + k).toFixed(2)} ${yTop.toFixed(2)} ${x1.toFixed(2)} ${(yTop - rad + k).toFixed(2)} ${x1.toFixed(2)} ${(yTop - rad).toFixed(2)} c`,
    `${x1.toFixed(2)} ${(yBot + rad).toFixed(2)} l`,
    `${x1.toFixed(2)} ${(yBot + rad - k).toFixed(2)} ${(x1 - rad + k).toFixed(2)} ${yBot.toFixed(2)} ${(x1 - rad).toFixed(2)} ${yBot.toFixed(2)} c`,
    `${(x0 + rad).toFixed(2)} ${yBot.toFixed(2)} l`,
    `${(x0 + rad - k).toFixed(2)} ${yBot.toFixed(2)} ${x0.toFixed(2)} ${(yBot + rad - k).toFixed(2)} ${x0.toFixed(2)} ${(yBot + rad).toFixed(2)} c`,
    `${x0.toFixed(2)} ${(yTop - rad).toFixed(2)} l`,
    `${x0.toFixed(2)} ${(yTop - rad + k).toFixed(2)} ${(x0 + rad - k).toFixed(2)} ${yTop.toFixed(2)} ${(x0 + rad).toFixed(2)} ${yTop.toFixed(2)} c`,
    "h",
  ].join("\n");
}

function drawVectorPdfBytes(input: BookingReceiptPdfInput): Uint8Array {
  const ops: string[] = [];

  const fillRect = (x: number, top: number, w: number, h: number, hex: string) => {
    ops.push(`${rgbColor(hex)} rg`);
    ops.push(`${x.toFixed(2)} ${yFromTop(top + h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };

  const fillAndStrokeRounded = (
    x: number,
    top: number,
    w: number,
    h: number,
    r: number,
    fillHex: string,
    strokeHex: string,
    lineWidth = 0.8
  ) => {
    ops.push(`${rgbColor(fillHex)} rg`);
    ops.push(`${rgbColor(strokeHex)} RG`);
    ops.push(`${lineWidth.toFixed(2)} w`);
    ops.push(roundedRectPath(x, top, w, h, r));
    ops.push("B");
  };

  const drawHLine = (x1: number, x2: number, top: number, hex: string, lineWidth = 0.6) => {
    const y = yFromTop(top);
    ops.push(`${rgbColor(hex)} RG`);
    ops.push(`${lineWidth.toFixed(2)} w`);
    ops.push(`${x1.toFixed(2)} ${y.toFixed(2)} m ${x2.toFixed(2)} ${y.toFixed(2)} l S`);
  };

  const drawText = (
    font: "F1" | "F2" | "F3" | "F4",
    size: number,
    x: number,
    topBaseline: number,
    hex: string,
    text: string
  ) => {
    ops.push("BT");
    ops.push(`/${font} ${size.toFixed(2)} Tf`);
    ops.push(`${rgbColor(hex)} rg`);
    ops.push(`1 0 0 1 ${x.toFixed(2)} ${yFromTop(topBaseline).toFixed(2)} Tm`);
    ops.push(`${pdfStr(text)} Tj`);
    ops.push("ET");
  };

  // Page outer background
  fillRect(0, 0, PAGE_W, PAGE_H, "#faf9f5");

  // White main sheet
  const cardX = 34;
  const cardY = 34;
  const cardW = PAGE_W - 68;
  const cardH = PAGE_H - 68;
  fillAndStrokeRounded(cardX, cardY, cardW, cardH, 8, "#ffffff", "#e4ddd0", 1);

  // Dark charcoal header band
  const headerH = 114;
  fillAndStrokeRounded(cardX, cardY, cardW, headerH, 8, "#1d2229", "#1d2229", 0.5);
  // Square off lower corners of header band cleanly
  fillRect(cardX, cardY + headerH - 10, cardW, 10, "#1d2229");
  // Gold accent rule below header
  fillRect(cardX, cardY + headerH - 3.5, cardW, 3.5, "#8a5a10");

  // Brand Header Text
  drawText("F3", 23, cardX + 28, cardY + 42, "#ffffff", "GVK RESORTS");
  drawText(
    "F2",
    9,
    cardX + 28,
    cardY + 62,
    "#e8cf9d",
    "OFFICIAL BOOKING RECEIPT & CONFIRMATION"
  );

  const issuedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  drawText("F1", 8.8, cardX + 28, cardY + 82, "#cbd5e1", `Issued on ${issuedAt} (IST)`);

  // CONFIRMED vector pill on header right
  const badgeW = 92;
  const badgeH = 24;
  const badgeX = cardX + cardW - 28 - badgeW;
  const badgeY = cardY + 34;
  fillAndStrokeRounded(badgeX, badgeY, badgeW, badgeH, 12, "#193c2a", "#4ade80", 0.9);
  drawText("F2", 9, badgeX + 16.5, badgeY + 15.5, "#dcfce7", "CONFIRMED");

  // Reference & Amount Strip
  const refY = cardY + headerH + 22;
  const refH = 58;
  fillAndStrokeRounded(cardX + 28, refY, cardW - 56, refH, 6, "#faf7f0", "#e6dfd1", 0.9);

  drawText("F2", 8, cardX + 44, refY + 20, "#525866", "CONFIRMATION REFERENCE");
  drawText("F2", 15, cardX + 44, refY + 42, "#7c510a", input.bookingRef || "GVK-RESORTS");

  const rightColX = cardX + cardW - 178;
  drawText("F2", 8, rightColX, refY + 20, "#525866", "AMOUNT PAID");
  drawText(
    "F2",
    16,
    rightColX,
    refY + 42,
    "#166534",
    `INR ${Number(input.payableAmount || 0).toLocaleString("en-IN")}`
  );

  // Section Heading
  const sectionTop = refY + refH + 26;
  drawText("F2", 9, cardX + 28, sectionTop, "#7c510a", "RESERVATION & PAYMENT DETAILS");

  const rows: Array<{ label: string; value: string; highlight?: boolean }> = [
    { label: "Guest Name", value: input.guestName || "Guest" },
    { label: "Phone Number", value: input.phone || "+91 63028 48001" },
    { label: "Email Address", value: input.email || "N/A" },
    {
      label: "Dates & Stay",
      value: `${input.stayDates} (${input.daysCount} ${input.daysCount === 1 ? "Day" : "Days"})`,
    },
    {
      label: "Experience",
      value: `${input.experienceTitle} • ${input.durationLabel}`,
    },
    { label: "Total Guests", value: `${input.guestCount} Guests` },
    { label: "Payment Method", value: input.paymentMethodLabel },
    { label: "Transaction ID", value: input.transactionId },
    { label: "Booking Status", value: "Confirmed", highlight: true },
  ];

  if (input.paymentOption === "advance" && Number(input.remainingAmount || 0) > 0) {
    rows.push({
      label: "Balance Due at Resort",
      value: `INR ${Number(input.remainingAmount).toLocaleString("en-IN")}`,
      highlight: true,
    });
  }

  const tableX = cardX + 28;
  const tableY = sectionTop + 14;
  const tableW = cardW - 56;
  const valueX = tableX + 168;
  const valueMaxW = tableX + tableW - 18 - valueX;

  const rowLayouts = rows.map((row) => {
    const lines = wrapText(row.value, 10.5, valueMaxW);
    const height = Math.max(34, lines.length * 14 + 20);
    return { ...row, lines, height };
  });
  const tableH = rowLayouts.reduce((sum, r) => sum + r.height, 0);

  fillAndStrokeRounded(tableX, tableY, tableW, tableH, 6, "#fcfbf8", "#e6dfd1", 0.9);

  let rowTop = tableY;
  rowLayouts.forEach((row, idx) => {
    if (idx > 0) {
      drawHLine(tableX + 14, tableX + tableW - 14, rowTop, "#ebe5d8", 0.6);
    }

    drawText("F1", 10, tableX + 18, rowTop + 21, "#525866", row.label);

    const valColor = row.highlight ? "#166534" : "#181c22";
    row.lines.forEach((line, lineIdx) => {
      drawText("F2", 10.5, valueX, rowTop + 21 + lineIdx * 14, valColor, line);
    });

    rowTop += row.height;
  });

  // Footer
  const footerTop = cardY + cardH - 92;
  drawHLine(cardX + 28, cardX + cardW - 28, footerTop, "#e6dfd1", 0.8);

  drawText("F2", 10.5, cardX + 28, footerTop + 20, "#181c22", "GVK Resorts Private Limited");
  drawText(
    "F1",
    9,
    cardX + 28,
    footerTop + 36,
    "#4b5260",
    "Survey No. 42/2, Warangal - Mulugu Road, Near Ghanpur, Warangal, Telangana 506002"
  );
  drawText(
    "F2",
    9,
    cardX + 28,
    footerTop + 53,
    "#7c510a",
    "Helpline: +91 63028 48001   •   Email: myworkspacegvkdigital@gmail.com"
  );
  drawText(
    "F1",
    8.2,
    cardX + 28,
    footerTop + 70,
    "#6b7280",
    "This is a computer-generated booking receipt and does not require a physical signature."
  );

  const streamContent = ops.join("\n") + "\n";
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(streamContent);

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(
      2
    )}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> /Contents 8 0 R >>\nendobj\n`,
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
    "7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>\nendobj\n",
    `8 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamContent}endstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }

  const xrefStart = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \r\n";
  for (const off of offsets) {
    pdf += `${String(off).padStart(10, "0")} 00000 n \r\n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return encoder.encode(pdf);
}

export async function downloadBookingReceiptPdf(input: BookingReceiptPdfInput): Promise<boolean> {
  if (typeof document === "undefined") return false;

  const pdfBytes = drawVectorPdfBytes(input);
  const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);
  new Uint8Array(pdfBuffer).set(pdfBytes);
  const blob = new Blob([pdfBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);

  const safeRef = (input.bookingRef || "GVK-Receipt").replace(/[^A-Za-z0-9_-]/g, "");
  const link = document.createElement("a");
  link.href = url;
  link.download = `GVK-Resorts-Receipt-${safeRef}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
