import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Neon Object Storage (S3-compatible). Credentials, endpoint and region come from the
// AWS_* variables that `neon deploy` / `neon env pull` write to .env.local.
const BUCKET = "images";
const endpoint = process.env.AWS_ENDPOINT_URL_S3;

const s3 = new S3Client({ forcePathStyle: true }); // path-style addressing is required by Neon

// Vercel rejects request bodies over about 4.5 MB, so keep uploads safely below that.
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// Identify the real file type from its first bytes instead of trusting the client-supplied type.
export function detectImage(buf: Buffer): { ext: string; type: string } | null {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: "png", type: "image/png" };
  if (buf.length > 12 && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP")
    return { ext: "webp", type: "image/webp" };
  return null;
}

export function imageUrl(key: string | null): string | null {
  return key && endpoint ? `${endpoint.replace(/\/$/, "")}/${BUCKET}/${key}` : null;
}

// Files uploaded from the page editors live under content/.
export const uploadPrefix = () => imageUrl("content/");

// The CV: a PDF, recognised by its first bytes.
export function detectPdf(buf: Buffer): { ext: string; type: string } | null {
  return buf.subarray(0, 5).toString("latin1") === "%PDF-" ? { ext: "pdf", type: "application/pdf" } : null;
}

// Each upload gets a fresh key, so cached copies never go stale.
export async function putImage(buf: Buffer, image: { ext: string; type: string }, prefix = "entries"): Promise<string> {
  const key = `${prefix}/${randomUUID()}.${image.ext}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buf,
      ContentType: image.type,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return key;
}

export async function deleteImage(key: string | null) {
  if (!key) return;
  try {
    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
  } catch (err) {
    console.error("Could not delete image", key, err);
  }
}
