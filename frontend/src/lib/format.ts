export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function formatWeightKg(grams: number): string {
  const kg = grams / 1000;
  return `${kg.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })} kg`;
}

export function formatShortTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "";
  }
}
