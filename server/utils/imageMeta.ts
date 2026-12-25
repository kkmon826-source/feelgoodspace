export type ImageMeta = {
  width: number;
  height: number;
  mime: "image/jpeg" | "image/png" | "image/webp";
  extension: "jpg" | "png" | "webp";
};

function readUInt16BE(buffer: Buffer, offset: number) {
  return buffer.readUInt16BE(offset);
}

function readJpegSize(buffer: Buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
    return null;
  }

  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = buffer[offset + 1];
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2;
      continue;
    }

    const size = readUInt16BE(buffer, offset + 2);
    if (size < 2) return null;

    const isSof =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;

    if (isSof) {
      return {
        height: readUInt16BE(buffer, offset + 5),
        width: readUInt16BE(buffer, offset + 7),
      };
    }

    offset += 2 + size;
  }

  return null;
}

function readPngSize(buffer: Buffer) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.length < 24 || !buffer.subarray(0, 8).equals(signature)) {
    return null;
  }

  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

function readWebpSize(buffer: Buffer) {
  if (
    buffer.length < 30 ||
    buffer.toString("ascii", 0, 4) !== "RIFF" ||
    buffer.toString("ascii", 8, 12) !== "WEBP"
  ) {
    return null;
  }

  const chunk = buffer.toString("ascii", 12, 16);

  if (chunk === "VP8X" && buffer.length >= 30) {
    const width = 1 + buffer.readUIntLE(24, 3);
    const height = 1 + buffer.readUIntLE(27, 3);
    return { width, height };
  }

  if (chunk === "VP8L" && buffer.length >= 25) {
    const bits = buffer.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }

  if (chunk === "VP8 " && buffer.length >= 30) {
    return {
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }

  return null;
}

export function readImageMeta(buffer: Buffer, mimeHint = ""): ImageMeta {
  const jpeg = readJpegSize(buffer);
  if (jpeg?.width && jpeg?.height) {
    return { ...jpeg, mime: "image/jpeg", extension: "jpg" };
  }

  const png = readPngSize(buffer);
  if (png?.width && png?.height) {
    return { ...png, mime: "image/png", extension: "png" };
  }

  const webp = readWebpSize(buffer);
  if (webp?.width && webp?.height) {
    return { ...webp, mime: "image/webp", extension: "webp" };
  }

  throw createError({
    statusCode: 400,
    statusMessage:
      mimeHint.startsWith("image/")
        ? "Could not read the photo size. Try another JPG, PNG, or WEBP file."
        : "Please choose a JPG, PNG, or WEBP photo.",
  });
}

export function extensionForMime(mime: string) {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}
