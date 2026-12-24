const directoryEnd = 0x06054b50
const directoryEndSize = 22
const longestComment = 65535
const deflated = 8

const readNames = (view: DataView, offset: number, count: number): Array<[name: string, offset: number]> => {
  if (count === 0) {
    return []
  }
  const nameLength = view.getUint16(offset + 28, true)
  const name = new TextDecoder().decode(new Uint8Array(view.buffer, offset + 46, nameLength))
  const next = offset + 46 + nameLength + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true)
  return [[name, offset], ...readNames(view, next, count - 1)]
}

export const unzip = async (file: Blob) => {
  const view = new DataView(await file.arrayBuffer())
  const lastEnd = view.byteLength - directoryEndSize
  const end = Array.from({ length: Math.min(lastEnd, longestComment) + 1 }, (_, index) => lastEnd - index).find(
    (offset) => view.getUint32(offset, true) === directoryEnd,
  )
  if (end === undefined) {
    throw new Error('Not a zip file')
  }
  const offsets = new Map(readNames(view, view.getUint32(end + 16, true), view.getUint16(end + 10, true)))

  return async (name: string) => {
    const entry = offsets.get(name)
    if (entry === undefined) {
      return undefined
    }
    const header = view.getUint32(entry + 42, true)
    const start = header + 30 + view.getUint16(header + 26, true) + view.getUint16(header + 28, true)
    const packed = new Blob([new Uint8Array(view.buffer, start, view.getUint32(entry + 20, true))])
    return view.getUint16(entry + 10, true) === deflated
      ? new Response(packed.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
      : packed.text()
  }
}
