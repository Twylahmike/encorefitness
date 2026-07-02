export const WHATSAPP_NUMBER = "254757840844";
export const MPESA_TILL = "9442965";

export function waLink(message: string, phone?: string | null): string {
  const encoded = encodeURIComponent(message);
  const num = (phone ?? WHATSAPP_NUMBER).replace(/[^\d]/g, "").replace(/^0/, "254");
  return `https://wa.me/${num}?text=${encoded}`;
}

export const DAY_NAMES = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DAY_FULL = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function formatTime(t: string): string {
  // "06:00:00" -> "6:00am"
  const [hStr, m] = t.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m}${period}`;
}
