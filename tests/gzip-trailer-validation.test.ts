import { expect, test } from "bun:test"
import { gzipSync } from "node:zlib"
import { decodeSysConfigHash, SYSCONFIG_HASH_PREFIX } from "../lib/url"

test("decodeSysConfigHash rejects truncated trailers and CRC32 mismatches", async () => {
  const compressed = gzipSync(
    JSON.stringify({
      schema_version: 2,
      filename: "board.syscfg",
      source: 'GPIO1.pin.$assign = "DIO8";\n',
    }),
  )
  const truncated = compressed.subarray(0, compressed.byteLength - 8)
  const corrupted = Uint8Array.from(compressed)
  corrupted[corrupted.byteLength - 8] =
    (corrupted[corrupted.byteLength - 8] ?? 0) ^ 0xff

  await expect(
    decodeSysConfigHash(
      SYSCONFIG_HASH_PREFIX + Buffer.from(truncated).toString("base64"),
    ),
  ).rejects.toThrow("gzip")
  await expect(
    decodeSysConfigHash(
      SYSCONFIG_HASH_PREFIX + Buffer.from(corrupted).toString("base64"),
    ),
  ).rejects.toThrow("gzip")
})
