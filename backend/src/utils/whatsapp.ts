import type { PriceType } from "../types/api.js";

export function normalizeIndonesianPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`;
  }
  if (!/^62[0-9]{8,13}$/.test(digits)) {
    return null;
  }
  return digits;
}

export function buildClaimWhatsappUrl(params: {
  whatsapp: string;
  code: string;
  title: string;
  portions: number;
  pickupWindow: string;
  userName: string;
  note?: string | null;
}): string {
  const lines = [
    `Halo, saya *${params.userName}* ingin konfirmasi klaim ReloITB:`,
    `• Kode Klaim: *${params.code}*`,
    `• Menu: ${params.title}`,
    `• Jumlah: ${params.portions} porsi`,
    `• Jam Ambil: ${params.pickupWindow}`
  ];
  if (params.note && params.note.trim().length > 0) {
    lines.push(`• Catatan: ${params.note.trim()}`);
  }
  lines.push("Terima kasih sudah berbagi pangan.");
  return `https://wa.me/${params.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildSurplusShareUrl(
  post: {
    title: string;
    vendor: string;
    priceType: PriceType;
    priceAmount: number;
    portionsLeft: number;
    pickupWindow: string;
    location: string;
  },
  publicAppUrl: string
): string {
  const priceLabel =
    post.priceType === "gratis"
      ? "GRATIS (Rp 0)"
      : `Tebus Murah Rp ${post.priceAmount.toLocaleString("id-ID")}`;

  const text = [
    `[ReloITB] Ada pangan berlebih siap diambil:`,
    `*${post.title}* — ${post.vendor}`,
    `• Harga: ${priceLabel}`,
    `• Sisa: ${post.portionsLeft} porsi`,
    `• Ambil: ${post.pickupWindow}`,
    `• Lokasi: ${post.location}`,
    `Klaim sekarang di: ${publicAppUrl}`
  ].join("\n");

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildRecipeShareUrl(
  recipe: {
    title: string;
    method: string;
    prepTime: string;
    kcal: number;
    wasteSavedGrams: number;
  },
  publicAppUrl: string
): string {
  const text = [
    `[ReloITB — Olahan Sisa & Gizi]`,
    `Yuk olah bahan sisa jadi *${recipe.title}* (${recipe.method}, ${recipe.prepTime}).`,
    `• Estimasi energi: ${recipe.kcal} kcal`,
    `• Selamatkan ~${recipe.wasteSavedGrams}g pangan agar tidak terbuang`,
    `Lihat resepnya di: ${publicAppUrl}`
  ].join("\n");

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
