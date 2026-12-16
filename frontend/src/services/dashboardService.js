import { mockData } from "../data/mockData";

/**
 * Dashboard ma'lumotlari.
 *
 * Hozircha backendda tegishli endpoint yo'qi, shuning uchun mockData ishlatiladi.
 * Kelgida bu funksiyaga haqiqiy API chaqiruvi qo'shib, mockData.dashboard
 * o'rniga server javobini qaytarish mumkin:
 *
 * const res = await fetch(`${import.meta.env.VITE_API_URL || ""}/api/dashboard`);
 * if (!res.ok) throw new Error(`HTTP ${res.status}`);
 * return res.json();
 */
export function getDashboardData() {
  return mockData.dashboard;
}