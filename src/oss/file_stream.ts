import fs, { type FileHandle } from "node:fs/promises";

const defaultChunkSize = 1024 * 64;
class RangeRead {
  constructor(public end?: number) {}
  getChunkSize(offset: number) {
    if (this.end === undefined) {
      return defaultChunkSize;
    }
    const size = this.end - offset;
    if (size >= defaultChunkSize) return defaultChunkSize;
    return size;
  }
}
export function createFileStream(path: string, option: CreateFileStreamOption = {}): ReadableStream<Uint8Array> {
  let fd: FileHandle | Promise<FileHandle>;
  const { start: rangeStart, end: rangeEnd } = option;
  let offset = rangeStart ?? 0;
  const rangeRead = new RangeRead(rangeEnd);

  return new ReadableStream({
    async cancel() {
      const fhd = await fd;
      return fhd.close();
    },
    async start() {
      fd = fs.open(path, "r");
      fd = await fd;
    },
    async pull(ctrl) {
      const fhd = fd as FileHandle;
      const readSize = rangeRead.getChunkSize(offset);
      const chunk = new Uint8Array(readSize);
      const { bytesRead } = await fhd.read(chunk, { position: offset });
      if (bytesRead === 0) {
        ctrl.close();
        return fhd.close();
      } else if (bytesRead < readSize) {
        ctrl.enqueue(chunk.subarray(0, bytesRead));
        ctrl.close();
        return fhd.close();
      }
      offset += bytesRead;
      ctrl.enqueue(chunk);
    },
  });
}
export type CreateFileStreamOption = {
  start?: number;
  end?: number;
};
