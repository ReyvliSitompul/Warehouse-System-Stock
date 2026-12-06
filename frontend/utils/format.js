// src/utils/format.js

/**
 * Format angka ke Rupiah
 * @param {number} amount - Jumlah yang akan diformat
 * @returns {string} - Format Rupiah (contoh: Rp 1.500.000)
 */
export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Format angka dengan separator ribuan
 * @param {number} amount - Jumlah yang akan diformat
 * @returns {string} - Format angka (contoh: 1.500.000)
 */
export function formatNumber(amount) {
  return new Intl.NumberFormat('id-ID').format(amount);
}

/**
 * Parse string Rupiah ke number
 * @param {string} rupiahString - String format Rupiah (contoh: "Rp 1.500.000")
 * @returns {number} - Nilai number
 */
export function parseRupiah(rupiahString) {
  return parseInt(rupiahString.replace(/[^0-9]/g, '')) || 0;
}

export default {
  formatRupiah,
  formatNumber,
  parseRupiah
};