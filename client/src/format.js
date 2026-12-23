const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

// 2925 becomes ₹2,925.00
export function formatMoney(amount) {
  return rupees.format(amount);
}
