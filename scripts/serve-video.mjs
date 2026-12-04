// Serving byte ranges lets the native video player seek before it has downloaded the full clip.
export function serveVideo(request, response, bytes) {
  const headers = {'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes'};
  const range = request.headers.range;
  if (!range) {
    response.writeHead(200, {...headers, 'Content-Length': bytes.length});
    response.end(bytes);
    return;
  }
  const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
  let start, end;
  if (parts && (parts[1] || parts[2])) {
    start = parts[1] ? Number(parts[1]) : Math.max(0, bytes.length - Number(parts[2]));
    end = parts[1] && parts[2] ? Math.min(Number(parts[2]), bytes.length - 1) : bytes.length - 1;
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= bytes.length) {
    response.writeHead(416, {...headers, 'Content-Range': 'bytes */' + bytes.length});
    response.end();
    return;
  }
  response.writeHead(206, {...headers, 'Content-Range': 'bytes ' + start + '-' + end + '/' + bytes.length,
    'Content-Length': end - start + 1});
  response.end(bytes.subarray(start, end + 1));
}
