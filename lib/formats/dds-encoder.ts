/**
 * DDS texture encoder - converts images to DDS format (uncompressed A8R8G8B8).
 *
 * The DDS format is the standard texture format for GTA V / RAGE engine.
 * We use uncompressed A8R8G8B8 for maximum compatibility with CodeWalker.
 *
 * DDS file structure:
 *   [4 bytes] Magic number "DDS " (0x20534444)
 *   [124 bytes] DDS_HEADER
 *   [variable] Pixel data (mipmap chain)
 */

// DDS header constants
const DDS_MAGIC = 0x20534444 // "DDS "
const DDS_HEADER_SIZE = 124
const DDSD_CAPS = 0x1
const DDSD_HEIGHT = 0x2
const DDSD_WIDTH = 0x4
const DDSD_PITCH = 0x8
const DDSD_PIXELFORMAT = 0x1000
const DDSD_MIPMAPCOUNT = 0x20000
const DDSD_LINEARSIZE = 0x80000

const DDPF_ALPHAPIXELS = 0x1
const DDPF_RGB = 0x40

const DDSCAPS_COMPLEX = 0x8
const DDSCAPS_TEXTURE = 0x1000
const DDSCAPS_MIPMAP = 0x400000

/** Read an image file into RGBA pixel data using Canvas */
async function readImagePixels(
  file: File
): Promise<{ width: number; height: number; data: Uint8Array }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      // Power-of-two sizing (required by RAGE engine)
      const w = nearestPow2(img.width)
      const h = nearestPow2(img.height)

      const canvas = document.createElement("canvas")
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext("2d")!
      ctx.drawImage(img, 0, 0, w, h)
      const imageData = ctx.getImageData(0, 0, w, h)
      resolve({ width: w, height: h, data: new Uint8Array(imageData.data.buffer) })
      URL.revokeObjectURL(img.src)
    }
    img.onerror = () => {
      URL.revokeObjectURL(img.src)
      reject(new Error(`Failed to load image: ${file.name}`))
    }
    img.src = URL.createObjectURL(file)
  })
}

function nearestPow2(n: number): number {
  let p = 1
  while (p < n) p *= 2
  return p
}

/** Generate mipmap levels from RGBA data by averaging 2x2 blocks */
function generateMipmaps(
  width: number,
  height: number,
  data: Uint8Array
): Array<{ width: number; height: number; data: Uint8Array }> {
  const levels: Array<{ width: number; height: number; data: Uint8Array }> = [
    { width, height, data },
  ]

  let w = width
  let h = height
  let src = data

  while (w > 1 || h > 1) {
    const nw = Math.max(1, w >> 1)
    const nh = Math.max(1, h >> 1)
    const dst = new Uint8Array(nw * nh * 4)

    for (let y = 0; y < nh; y++) {
      for (let x = 0; x < nw; x++) {
        const sx = x * 2
        const sy = y * 2

        // Average 2x2 block (clamped to source dimensions)
        let r = 0, g = 0, b = 0, a = 0
        let count = 0
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const px = Math.min(sx + dx, w - 1)
            const py = Math.min(sy + dy, h - 1)
            const idx = (py * w + px) * 4
            r += src[idx]
            g += src[idx + 1]
            b += src[idx + 2]
            a += src[idx + 3]
            count++
          }
        }

        const di = (y * nw + x) * 4
        dst[di] = (r / count) | 0
        dst[di + 1] = (g / count) | 0
        dst[di + 2] = (b / count) | 0
        dst[di + 3] = (a / count) | 0
      }
    }

    levels.push({ width: nw, height: nh, data: dst })
    w = nw
    h = nh
    src = dst
  }

  return levels
}

/** Convert RGBA to BGRA (A8R8G8B8 in DDS is actually B8G8R8A8 in memory order) */
function rgbaToBgra(data: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length)
  for (let i = 0; i < data.length; i += 4) {
    out[i] = data[i + 2]     // B
    out[i + 1] = data[i + 1] // G
    out[i + 2] = data[i]     // R
    out[i + 3] = data[i + 3] // A
  }
  return out
}

/** Encode an image file as a DDS ArrayBuffer (uncompressed A8R8G8B8 with mipmaps) */
export async function encodeDDS(file: File): Promise<{
  data: ArrayBuffer
  width: number
  height: number
}> {
  // Check if the file is already a DDS
  if (file.name.toLowerCase().endsWith(".dds")) {
    const ab = await file.arrayBuffer()
    // Read dimensions from header
    const view = new DataView(ab)
    const height = view.getUint32(12, true)
    const width = view.getUint32(16, true)
    return { data: ab, width, height }
  }

  const { width, height, data } = await readImagePixels(file)
  const mipmaps = generateMipmaps(width, height, data)
  const mipmapCount = mipmaps.length

  // Calculate total data size
  let totalPixelDataSize = 0
  for (const mip of mipmaps) {
    totalPixelDataSize += mip.width * mip.height * 4
  }

  // Create buffer: magic (4) + header (124) + pixel data
  const buffer = new ArrayBuffer(4 + DDS_HEADER_SIZE + totalPixelDataSize)
  const view = new DataView(buffer)
  const u8 = new Uint8Array(buffer)

  let offset = 0

  // Magic number
  view.setUint32(offset, DDS_MAGIC, true)
  offset += 4

  // DDS_HEADER
  const headerStart = offset
  view.setUint32(offset, DDS_HEADER_SIZE, true) // dwSize
  offset += 4

  const flags =
    DDSD_CAPS |
    DDSD_HEIGHT |
    DDSD_WIDTH |
    DDSD_PITCH |
    DDSD_PIXELFORMAT |
    DDSD_MIPMAPCOUNT
  view.setUint32(offset, flags, true) // dwFlags
  offset += 4

  view.setUint32(offset, height, true) // dwHeight
  offset += 4
  view.setUint32(offset, width, true) // dwWidth
  offset += 4
  view.setUint32(offset, width * 4, true) // dwPitchOrLinearSize (pitch = width * bytesPerPixel)
  offset += 4
  view.setUint32(offset, 0, true) // dwDepth
  offset += 4
  view.setUint32(offset, mipmapCount, true) // dwMipMapCount
  offset += 4

  // dwReserved1[11]
  for (let i = 0; i < 11; i++) {
    view.setUint32(offset, 0, true)
    offset += 4
  }

  // DDS_PIXELFORMAT (32 bytes)
  view.setUint32(offset, 32, true) // dwSize
  offset += 4
  view.setUint32(offset, DDPF_RGB | DDPF_ALPHAPIXELS, true) // dwFlags
  offset += 4
  view.setUint32(offset, 0, true) // dwFourCC (0 for uncompressed)
  offset += 4
  view.setUint32(offset, 32, true) // dwRGBBitCount
  offset += 4
  view.setUint32(offset, 0x00ff0000, true) // dwRBitMask
  offset += 4
  view.setUint32(offset, 0x0000ff00, true) // dwGBitMask
  offset += 4
  view.setUint32(offset, 0x000000ff, true) // dwBBitMask
  offset += 4
  view.setUint32(offset, 0xff000000, true) // dwABitMask
  offset += 4

  // dwCaps
  const caps = DDSCAPS_TEXTURE | (mipmapCount > 1 ? DDSCAPS_COMPLEX | DDSCAPS_MIPMAP : 0)
  view.setUint32(offset, caps, true)
  offset += 4
  view.setUint32(offset, 0, true) // dwCaps2
  offset += 4
  view.setUint32(offset, 0, true) // dwCaps3
  offset += 4
  view.setUint32(offset, 0, true) // dwCaps4
  offset += 4
  view.setUint32(offset, 0, true) // dwReserved2
  offset += 4

  // Ensure header is correct size
  const headerSize = offset - headerStart
  if (headerSize !== DDS_HEADER_SIZE) {
    throw new Error(`DDS header size mismatch: ${headerSize} vs expected ${DDS_HEADER_SIZE}`)
  }

  // Write pixel data for each mipmap level
  for (const mip of mipmaps) {
    const bgra = rgbaToBgra(mip.data)
    u8.set(bgra, offset)
    offset += bgra.length
  }

  return { data: buffer, width, height }
}

/** Get image dimensions without full DDS encoding (for preview) */
export async function getImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  if (file.name.toLowerCase().endsWith(".dds")) {
    const ab = await file.arrayBuffer()
    const view = new DataView(ab)
    return {
      height: view.getUint32(12, true),
      width: view.getUint32(16, true),
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      resolve({ width: nearestPow2(img.width), height: nearestPow2(img.height) })
      URL.revokeObjectURL(img.src)
    }
    img.onerror = () => {
      URL.revokeObjectURL(img.src)
      reject(new Error(`Failed to load image: ${file.name}`))
    }
    img.src = URL.createObjectURL(file)
  })
}
