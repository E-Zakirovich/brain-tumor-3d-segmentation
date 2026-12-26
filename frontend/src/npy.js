// Reads the .npy files written by the encoder (float32 images, uint8 labels)
const TYPES = { '<f4': Float32Array, '|u1': Uint8Array }

export async function readNpy(file) {
  const buffer = await file.arrayBuffer()
  const bytes = new Uint8Array(buffer)
  if (bytes[0] !== 0x93 || String.fromCharCode(...bytes.slice(1, 6)) !== 'NUMPY') {
    throw new Error(`${file.name} is not a .npy file`)
  }

  const view = new DataView(buffer)
  const oldFormat = bytes[6] === 1
  const headerLength = oldFormat ? view.getUint16(8, true) : view.getUint32(8, true)
  const start = (oldFormat ? 10 : 12) + headerLength
  const header = new TextDecoder().decode(bytes.slice(oldFormat ? 10 : 12, start))

  const type = TYPES[header.match(/'descr':\s*'([^']+)'/)?.[1]]
  const shape = header.match(/'shape':\s*\(([^)]*)\)/)?.[1].split(',').filter((n) => n.trim()).map(Number)
  if (!type || !shape || header.includes("'fortran_order': True")) {
    throw new Error(`${file.name} has an unsupported type or layout`)
  }

  return { data: new type(buffer.slice(start)), shape }
}
