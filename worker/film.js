/** Only the reviewed encodes are addressable. Neither URL nor bucket prefix comes from a request. */
export function filmFiles(copies) {
  const routes = new Map();
  for (const { file, bytes, sha256 } of Object.values(copies)) {
    if (!/^[a-f0-9]{64}$/.test(sha256) || file !== `parkour-${sha256.slice(0, 16)}.mp4` ||
        !Number.isSafeInteger(bytes) || bytes <= 0 || routes.has('/media/bonnie/' + file)) {
      throw new Error('Invalid Bonnie film metadata.');
    }
    routes.set('/media/bonnie/' + file, {
      key: 'x_ops/design/films/bonnie/' + file, contentType: 'video/mp4', bytes,
    });
  }
  return routes;
}

// Browsers request one byte interval per seek. Ignore other units and multipart requests.
export function filmRange(header, size) {
  const match = /^bytes=(\d{0,16})-(\d{0,16})$/i.exec(header);
  if (!match || !(match[1] || match[2])) return null;
  const offset = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const last = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return { offset, length: last - offset + 1 };
}
