// next/image loader (images.loaderFile). Cloudinary resizes and picks the format; it also drops metadata.
const UPLOAD = "/image/upload/";

export default function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (!src.startsWith("https://res.cloudinary.com/")) return src;
  const i = src.indexOf(UPLOAD) + UPLOAD.length;
  return `${src.slice(0, i)}f_auto,q_${quality ?? "auto"},w_${width}/${src.slice(i)}`;
}
