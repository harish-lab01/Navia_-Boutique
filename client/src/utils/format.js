/**
 * Formats a number as Indian Rupees.
 * e.g. 1999.00 → "₹1,999.00"
 */
export function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(parseFloat(amount) || 0);
}
