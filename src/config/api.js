export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000/api"
).replace(/\/+$/, "");

const API_ORIGIN = new URL(API_URL).origin;

export function getProductImageUrl(imagePath) {
  if (!imagePath) {
    return "";
  }

  try {
    return new URL(imagePath, `${API_ORIGIN}/`).href;
  } catch {
    return imagePath;
  }
}
