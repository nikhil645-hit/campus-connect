const base = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const assetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${base}${path}`;
};
