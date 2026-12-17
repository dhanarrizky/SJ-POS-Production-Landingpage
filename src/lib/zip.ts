// Utility ZIP murni (tanpa dependensi eksternal) untuk paket backup Database + Object Storage.
// Mendukung penulisan dan pembacaan ZIP standar (Store method 0 & Deflate method 8 via Web CompressionStream).

export interface ZipInputEntry {
  path: string
  data: Uint8Array | string
}

const textEncoder = new TextEncoder()
const textDecoder = new TextDecoder()

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    table[i] = c >>> 0
  }
  return table
})()

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function toDosTimeDate(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear())
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hours = date.getHours()
  const minutes = date.getMinutes()
  const seconds = Math.floor(date.getSeconds() / 2)
  const dosTime = ((hours & 0x1f) << 11) | ((minutes & 0x3f) << 5) | (seconds & 0x1f)
  const dosDate = (((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f)
  return { dosTime, dosDate }
}

async function pipeThroughStream(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const readPromise = new Response(stream.readable).arrayBuffer()
  const writer = stream.writable.getWriter()
  const writePromise = (async () => {
    await writer.write(copy)
    await writer.close()
  })()
  const [buf] = await Promise.all([readPromise, writePromise])
  return new Uint8Array(buf)
}

async function deflateRaw(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null
  try {
    return await pipeThroughStream(bytes, new CompressionStream("deflate-raw"))
  } catch {
    return null
  }
}

async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Browser tidak mendukung dekompresi deflate-raw.")
  }
  return pipeThroughStream(bytes, new DecompressionStream("deflate-raw"))
}

function isAlreadyCompressedPath(path: string): boolean {
  return /\.(webp|png|jpe?g|gif|avif|woff2?|zip|gz)$/i.test(path)
}

export async function createZip(
  entries: ZipInputEntry[],
  onProgress?: (done: number, total: number) => void,
): Promise<Blob> {
  const { dosTime, dosDate } = toDosTimeDate(new Date())
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let offset = 0

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    const cleanPath = entry.path.replace(/^\/+/, "")
    const nameBytes = textEncoder.encode(cleanPath)
    const rawBytes =
      typeof entry.data === "string" ? textEncoder.encode(entry.data) : entry.data
    const crc = crc32(rawBytes)

    let method = 0
    let payload = rawBytes
    if (!isAlreadyCompressedPath(cleanPath) && rawBytes.length > 128) {
      const compressed = await deflateRaw(rawBytes)
      if (compressed && compressed.length < rawBytes.length) {
        method = 8
        payload = compressed
      }
    }

    // Local File Header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length)
    const lv = new DataView(localHeader.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true) // version needed: 2.0
    lv.setUint16(6, 0x0800, true) // UTF-8 filename flag
    lv.setUint16(8, method, true)
    lv.setUint16(10, dosTime, true)
    lv.setUint16(12, dosDate, true)
    lv.setUint32(14, crc, true)
    lv.setUint32(18, payload.length, true)
    lv.setUint32(22, rawBytes.length, true)
    lv.setUint16(26, nameBytes.length, true)
    lv.setUint16(28, 0, true)
    localHeader.set(nameBytes, 30)

    localParts.push(localHeader, payload)

    // Central Directory Header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length)
    const cv = new DataView(centralHeader.buffer)
    cv.setUint32(0, 0x02014b50, true)
    cv.setUint16(4, 20, true) // version made by
    cv.setUint16(6, 20, true) // version needed
    cv.setUint16(8, 0x0800, true) // UTF-8 flag
    cv.setUint16(10, method, true)
    cv.setUint16(12, dosTime, true)
    cv.setUint16(14, dosDate, true)
    cv.setUint32(16, crc, true)
    cv.setUint32(20, payload.length, true)
    cv.setUint32(24, rawBytes.length, true)
    cv.setUint16(28, nameBytes.length, true)
    cv.setUint16(30, 0, true)
    cv.setUint16(32, 0, true)
    cv.setUint16(34, 0, true)
    cv.setUint16(36, 0, true)
    cv.setUint32(38, 0, true)
    cv.setUint32(42, offset, true)
    centralHeader.set(nameBytes, 46)

    centralParts.push(centralHeader)
    offset += localHeader.length + payload.length
    onProgress?.(i + 1, entries.length)
  }

  const centralDirSize = centralParts.reduce((sum, p) => sum + p.length, 0)
  const eocd = new Uint8Array(22)
  const ev = new DataView(eocd.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(4, 0, true)
  ev.setUint16(6, 0, true)
  ev.setUint16(8, entries.length, true)
  ev.setUint16(10, entries.length, true)
  ev.setUint32(12, centralDirSize, true)
  ev.setUint32(16, offset, true)
  ev.setUint16(20, 0, true)

  const blobParts: BlobPart[] = [...localParts, ...centralParts, eocd].map((u8) => {
    const ab = u8.buffer as ArrayBuffer
    return ab.slice(u8.byteOffset, u8.byteOffset + u8.byteLength)
  })
  return new Blob(blobParts, { type: "application/zip" })
}

export async function readZip(buffer: ArrayBuffer): Promise<Record<string, Uint8Array>> {
  const bytes = new Uint8Array(buffer)
  const view = new DataView(buffer)

  // Cari End of Central Directory (0x06054b50) dari belakang
  let eocdOffset = -1
  const minOffset = Math.max(0, bytes.length - 65558)
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i
      break
    }
  }
  if (eocdOffset < 0) {
    throw new Error("File ZIP tidak valid (End of Central Directory tidak ditemukan).")
  }

  const entryCount = view.getUint16(eocdOffset + 10, true)
  const cdOffset = view.getUint32(eocdOffset + 16, true)

  const result: Record<string, Uint8Array> = {}
  let cursor = cdOffset

  for (let i = 0; i < entryCount; i++) {
    if (cursor + 46 > bytes.length || view.getUint32(cursor, true) !== 0x02014b50) {
      throw new Error("Struktur Central Directory ZIP rusak.")
    }

    const method = view.getUint16(cursor + 10, true)
    const compressedSize = view.getUint32(cursor + 20, true)
    const nameLen = view.getUint16(cursor + 28, true)
    const extraLen = view.getUint16(cursor + 30, true)
    const commentLen = view.getUint16(cursor + 32, true)
    const localHeaderOffset = view.getUint32(cursor + 42, true)

    const nameBytes = bytes.slice(cursor + 46, cursor + 46 + nameLen)
    const filename = textDecoder.decode(nameBytes)
    cursor += 46 + nameLen + extraLen + commentLen

    // Lewati folder entry
    if (filename.endsWith("/")) continue

    if (
      localHeaderOffset + 30 > bytes.length ||
      view.getUint32(localHeaderOffset, true) !== 0x04034b50
    ) {
      throw new Error(`Header lokal ZIP tidak valid untuk ${filename}.`)
    }

    const localNameLen = view.getUint16(localHeaderOffset + 26, true)
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true)
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen
    const slice = bytes.slice(dataStart, dataStart + compressedSize)

    if (method === 0) {
      result[filename] = slice
    } else if (method === 8) {
      result[filename] = await inflateRaw(slice)
    } else {
      throw new Error(`Metode kompresi ZIP (${method}) tidak didukung untuk ${filename}.`)
    }
  }

  return result
}
