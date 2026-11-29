import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const bucket = 'media'
const maxFileSize = 10 * 1024 * 1024
const allowedContentTypes = new Set([
  'image/avif',
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/ogg',
  'audio/wav',
])

export async function POST(request: NextRequest) {
  const supabase = await createClient(request.cookies)
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError) {
    const status = authError.name === 'AuthSessionMissingError' ? 401 : 500
    return NextResponse.json({ error: authError.message }, { status })
  }

  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid or missing multipart form data.' }, { status: 400 })
  }

  const file = formData.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'A file is required in the "file" field.' }, { status: 400 })
  }

  if (file.size === 0) {
    return NextResponse.json({ error: 'The file must not be empty.' }, { status: 400 })
  }

  if (file.size > maxFileSize) {
    return NextResponse.json({ error: 'The file must be 10 MB or smaller.' }, { status: 413 })
  }

  if (!allowedContentTypes.has(file.type)) {
    return NextResponse.json({ error: 'Unsupported media type.' }, { status: 415 })
  }

  const extension = file.name.match(/\.([a-zA-Z0-9]{1,10})$/)?.[1]?.toLowerCase()
  const path = `${user.id}/${crypto.randomUUID()}${extension ? `.${extension}` : ''}`
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type, upsert: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    media: {
      bucket,
      contentType: file.type,
      path,
      size: file.size,
    },
  }, { status: 201 })
}
