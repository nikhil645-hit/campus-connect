export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Case-insensitive exact match for stored email (handles legacy casing). */
export const emailMatchFilter = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  return { $regex: new RegExp(`^${escapeRegex(trimmed)}$`, 'i') };
};
