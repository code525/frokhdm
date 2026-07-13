import api from '../api/axios'

/**
 * The backend's ProductResponse.imageUrl already comes back as a full
 * path including the API prefix, e.g.:
 *   "/api/products/images/8d46c46d-1e37-4bbb-bc7f-84281920496e_1783681432521.jpg"
 *
 * An <img> tag doesn't go through axios' baseURL, so this relative path
 * resolves against the FRONTEND origin and 404s if used as-is.
 *
 * Fix: prefix it with the API's origin only (protocol + host + port),
 * WITHOUT re-adding "/api" — it's already part of imageUrl.
 *
 * If your backend ever returns absolute URLs (http://, https://) or a
 * CDN URL, or a blob:/data: preview URL, this passes them through unchanged.
 */
export function resolveImageUrl(imageUrl) {
  if (!imageUrl) return null
  if (/^(https?:|blob:|data:)/i.test(imageUrl)) return imageUrl

  // Origin of the API server (e.g. "http://localhost:8080"), stripped of "/api"
  const origin = (api.defaults.baseURL || '')
    .replace(/\/api\/?$/, '')
    .replace(/\/$/, '')

  const path = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`
  return `${origin}${path}`
}