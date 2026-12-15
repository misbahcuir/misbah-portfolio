export const PHOTO_TYPES = "image/jpeg,image/png,image/webp";
const MAX_SIDE = 2000;
const MAX_BYTES = 4 * 1024 * 1024; // the backend's limit

/**
 * Makes a photo ready to upload: phone photos are far larger than a website needs, so big ones are
 * scaled down here. Transparent backgrounds survive. Throws an Error with a message for the user.
 */
export async function preparePhoto(file: File): Promise<File> {
  if (!PHOTO_TYPES.split(",").includes(file.type)) throw new Error("Use a JPEG, PNG or WebP photo.");
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("This photo can't be opened. Try another one.");
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 600 * 1024) return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // JPEG has no transparency, so anything else becomes WebP (browsers that can't write WebP give PNG).
  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.86));
  const result = blob && blob.size < file.size ? new File([blob], "photo", { type: blob.type }) : file;
  if (result.size > MAX_BYTES) throw new Error("This photo is too large. Choose one under 4 MB.");
  return result;
}
