/**
 * Escapes special RegExp characters in user-supplied search strings
 * to prevent invalid regex errors and ReDoS.
 */
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a MongoDB case-insensitive $or regex filter across specified fields.
 */
export function buildSearchFilter(search, fields) {
  if (typeof search !== 'string') return null;
  const trimmed = search.trim();
  if (!trimmed) return null;

  const pattern = escapeRegex(trimmed);
  return fields.map((field) => ({
    [field]: { $regex: pattern, $options: 'i' },
  }));
}

/**
 * Picks only whitelisted fields from a request body object.
 */
export function pickFields(source, allowedFields) {
  if (!source || typeof source !== 'object') return {};
  const result = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
}

/**
 * Resolves a UI status color badge from a status label and mapping.
 */
export function resolveStatusType(status, map, fallback) {
  if (status && Object.prototype.hasOwnProperty.call(map, status)) {
    return map[status];
  }
  return fallback;
}

/**
 * Computes warehouse stock status & statusType from part quantity.
 */
export function computePartStatus(quantity) {
  const qty = Number(quantity);
  if (Number.isNaN(qty) || qty <= 0) {
    return { status: 'Нет в наличии', statusType: 'red' };
  }
  if (qty <= 5) {
    return { status: 'Заканчивается', statusType: 'orange' };
  }
  return { status: 'В наличии', statusType: 'green' };
}

/**
 * Generates up to 2 uppercase initials from a full client name.
 */
export function generateInitials(name) {
  if (typeof name !== 'string' || !name.trim()) return '';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() || '')
    .filter(Boolean)
    .slice(0, 2)
    .join('');
}
