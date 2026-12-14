const SHA256_RE = /^[0-9a-f]{64}$/;
const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";

export function isValidSha256(hex: string): boolean {
  return SHA256_RE.test(hex.trim().toLowerCase());
}

/** Derive a CIDv1 (codec raw 0x55, multihash sha2-256 0x12 0x20, base32 lower) from 64 hex chars. */
export function cidFromSha256(rawHex: string): string {
  const hex = rawHex.trim().toLowerCase();
  if (!SHA256_RE.test(hex)) {
    throw new Error(`INVALID_SHA256_OR_CID: expected 64 lowercase hex chars, got '${rawHex}'`);
  }
  const bytes = [0x01, 0x55, 0x12, 0x20];
  for (let i = 0; i < 64; i += 2) {
    bytes.push(parseInt(hex.slice(i, i + 2), 16));
  }
  let out = "b";
  let value = 0;
  let bits = 0;
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return out;
}

/** Decode a CIDv1 raw sha2-256 base32 string ("bafkrei...") back to 64 hex chars, or throw. */
export function digestHexFromCid(rawCid: string): string {
  const cid = rawCid.trim();
  if (!cid.startsWith("b") || cid.length !== 59) {
    throw new Error(`INVALID_SHA256_OR_CID: invalid CIDv1 raw base32 length '${rawCid}'`);
  }
  const body = cid.slice(1);
  let value = 0;
  let bits = 0;
  const out: number[] = [];
  for (const ch of body) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) {
      throw new Error(`INVALID_SHA256_OR_CID: invalid base32 char '${ch}'`);
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >>> bits) & 0xff);
      value &= (1 << bits) - 1;
    }
  }
  if (
    value !== 0 ||
    out.length !== 36 ||
    out[0] !== 0x01 ||
    out[1] !== 0x55 ||
    out[2] !== 0x12 ||
    out[3] !== 0x20
  ) {
    throw new Error(`INVALID_SHA256_OR_CID: CID is not raw sha2-256 '${rawCid}'`);
  }
  return out
    .slice(4)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function yataverseIpfsRawUrl(cid: string): string {
  digestHexFromCid(cid);
  return `https://yataverse.com/ipfs/${cid.trim()}?format=raw`;
}
