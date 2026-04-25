export const apiBaseUrl = (fallback = 'http://localhost:4001'): string => {
  if (typeof process !== 'undefined' && process.env?.API_URL) return process.env.API_URL;
  return fallback;
};
