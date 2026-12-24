export function formatDate(dateInput) {
  if (!dateInput) return 'Ongoing';
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return '';
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(timestamp);
}

export function formatCurrencyINR(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '';
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatLandSize(acres) {
  if (acres === '' || acres === null || acres === undefined) return 'Not set';
  const num = Number(acres);
  if (Number.isNaN(num)) return String(acres);
  return `${num} ${num === 1 ? 'acre' : 'acres'}`;
}
