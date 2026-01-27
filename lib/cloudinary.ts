import { v2 as cloudinary } from 'cloudinary'

// Configure Cloudinary using the CLOUDINARY_URL environment variable.
// On Vercel/production, set CLOUDINARY_URL in the environment.
// Locally, add it to your .env file.
cloudinary.config({
  secure: true,
})

export async function uploadImage(buffer: Buffer, folder = 'event-posters') {
  const base64 = buffer.toString('base64')
  const dataUri = `data:image/jpeg;base64,${base64}`

  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: 'image',
  })

  return result.secure_url
}

