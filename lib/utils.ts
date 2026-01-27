/**
 * Get the full URL for an image from the backend
 */
export function getImageUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined

  // If it's already a full URL, return it
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  // In the unified Next.js app, images are served from the public folder
  // which is accessible via relative paths.
  return path.startsWith('/') ? path : `/${path}`
}

