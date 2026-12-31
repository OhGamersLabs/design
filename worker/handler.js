import { validateCatalog } from './catalog.js';
import { headFiles } from './head.js';
import { filmFiles, filmRange } from './film.js';

function errorResponse(status, method, extraHeaders = {}) {
  const message = { 404: 'Not found', 405: 'Method not allowed', 412: 'Precondition failed', 416: 'Range not satisfiable', 503: 'Service unavailable' }[status];
  return new Response(method === 'HEAD' ? null : message, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function matchesEtag(header, etag, weak = true) {
  if (header === null) return false;
  const normalize = (value) => weak ? value.replace(/^W\//, '') : value;
  return header.split(',').some((value) => {
    const tag = value.trim();
    return tag === '*' || (weak || !tag.startsWith('W/')) && normalize(tag) === normalize(etag);
  });
}

function conditionalStatus(headers, object) {
  const ifMatch = headers.get('If-Match');
  if (ifMatch !== null && !matchesEtag(ifMatch, object.httpEtag, false)) return 412;
  const modified = Math.floor(new Date(object.uploaded).getTime() / 1000) * 1000;
  const unmodifiedSince = Date.parse(headers.get('If-Unmodified-Since'));
  if (ifMatch === null && Number.isFinite(unmodifiedSince) && modified > unmodifiedSince) return 412;
  const ifNoneMatch = headers.get('If-None-Match');
  if (matchesEtag(ifNoneMatch, object.httpEtag)) return 304;
  const modifiedSince = Date.parse(headers.get('If-Modified-Since'));
  if (ifNoneMatch === null && Number.isFinite(modifiedSince) && modified <= modifiedSince) return 304;
  return 200;
}

/** The binding can access the bucket; this handler only reads exact catalog keys. */
export function createHandler(doc, copies = {}, head = null) {
  const images = validateCatalog(doc);
  const immutable = new Map([...filmFiles(copies), ...headFiles(head)]);

  return {
    async fetch(request, env) {
      // Keep the un-decoded path: URL.pathname can normalize traversal segments.
      const rawPath = /^[a-z][a-z0-9+.-]*:\/\/[^/?#]*([^?#]*)/i.exec(request.url)?.[1] || '/';
      const media = rawPath === '/media' || rawPath.startsWith('/media/') || rawPath.startsWith('/media\\');
      if (!media) return env.ASSETS.fetch(request);

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return errorResponse(405, request.method, { Allow: 'GET, HEAD' });
      }
      if (/[?%\\#]/.test(request.url)) return errorResponse(404, request.method);

      const pinned = immutable.get(rawPath);
      const asset = pinned ?? images.get(rawPath);
      if (!asset) return errorResponse(404, request.method);

      try {
        const options = { onlyIf: request.headers };
        let object;
        if (pinned && request.method === 'GET' && request.headers.has('Range')) {
          let range = filmRange(request.headers.get('Range'), pinned.bytes);
          const validator = request.headers.get('If-Range');
          if (range && (validator || range.length <= 0)) {
            const meta = await env.PUBLIC_RELEASES.head(pinned.key);
            if (!meta) return errorResponse(404, request.method);
            if (meta.size !== pinned.bytes) return errorResponse(503, request.method);
            // Evaluate preconditions before ranges, including unsatisfiable ones.
            if (conditionalStatus(request.headers, meta) !== 200) {
              object = meta;
            } else if (validator && validator !== meta.httpEtag && validator !== new Date(meta.uploaded).toUTCString()) {
              range = null;
            } else if (range.length <= 0) {
              return errorResponse(416, request.method, { 'Content-Range': `bytes */${pinned.bytes}` });
            }
          }
          if (range && !object) options.range = range;
        }
        object ??= request.method === 'HEAD'
          ? await env.PUBLIC_RELEASES.head(asset.key)
          : await env.PUBLIC_RELEASES.get(asset.key, options);
        if (!object) return errorResponse(404, request.method);
        if (pinned && object.size !== pinned.bytes) return errorResponse(503, request.method);

        const status = conditionalStatus(request.headers, object);
        if (status === 412 || (status === 200 && request.method === 'GET' && !('body' in object))) {
          return errorResponse(412, request.method);
        }
        const filename = rawPath.slice(rawPath.lastIndexOf('/') + 1);
        const partial = status === 200 && options.range;
        const start = partial?.offset;
        return new Response(request.method === 'HEAD' || status === 304 ? null : object.body, {
          status: partial ? 206 : status,
          headers: {
            'Content-Type': asset.contentType,
            'Content-Length': String(partial?.length ?? object.size),
            ...(pinned && { 'Accept-Ranges': 'bytes' }),
            ...(partial && { 'Content-Range': `bytes ${start}-${start + partial.length - 1}/${object.size}` }),
            'Content-Disposition': `${asset.contentType === 'image/x-exr' ? 'attachment' : 'inline'}; filename="${filename}"`,
            'ETag': object.httpEtag,
            'Last-Modified': new Date(object.uploaded).toUTCString(),
            'Cache-Control': pinned ? 'public, max-age=31536000, immutable' : 'public, max-age=60, must-revalidate',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      } catch {
        // Never expose provider errors, internal bucket paths, or diagnostics.
        return errorResponse(503, request.method);
      }
    },
  };
}
