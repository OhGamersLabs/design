/** Technical maps live apart from replaceable character sheets. Only reviewed, pinned files are served. */
export function headFiles(model) {
  const routes = new Map();
  if (!model) return routes;
  if (model.version !== 1 || model.downloadBase !== '/media/bonnie/head/' ||
      model.previewBase !== '/site/models/bonnie/' || model.stages?.length !== 8 || model.width !== 2720 || model.height !== 1530) {
    throw new Error('Invalid head reference layout');
  }
  for (const [i, { files }] of model.stages.entries()) {
    const kinds = ['drawing', 'normal', 'depth', 'parts', 'labels', 'views', 'alpha', 'check',
      'geometry', 'prediction', 'source-normal', 'source-depth', 'source-parts'];
    if (i > 0) kinds.push('added');
    if (i === 2 || i === 5) kinds.push('source-added');
    if (!files || Object.keys(files).length !== kinds.length) throw new Error('Incomplete head reference');
    for (const kind of kinds) {
      const { file, sha256, bytes } = files[kind] ?? {};
      const exr = kind === 'geometry' || kind === 'prediction';
      const ext = exr ? 'exr' : 'png';
      if (!/^[0-9a-f]{64}$/.test(sha256) || file !== `0${i}-${kind}-${sha256.slice(0, 16)}.${ext}` ||
          !Number.isSafeInteger(bytes) || bytes <= 0) {
        throw new Error('Invalid head reference file: ' + kind);
      }
      routes.set('/media/bonnie/head/' + file, {
        key: 'x_ops/design/models/bonnie/head/' + file,
        contentType: exr ? 'image/x-exr' : 'image/png', sha256, bytes,
      });
    }
  }
  return routes;
}
