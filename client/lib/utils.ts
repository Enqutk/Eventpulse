/**
 * Get the full URL for an image from the backend
 */
export function getImageUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined
  
  // If it's already a full URL, return it
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  
  // Get the backend URL (without /api)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
  const backendUrl = apiUrl.replace('/api', '')
  
  // Ensure path starts with /
  const imagePath = path.startsWith('/') ? path : `/${path}`
  
  return `${backendUrl}${imagePath}`
}

