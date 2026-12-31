import catalog from '../catalog/releases.json' with { type: 'json' };
import film from '../docs/.vitepress/data/bonnie-pv.json' with { type: 'json' };
import head from '../docs/public/catalog/bonnie/head-model.json' with { type: 'json' };
import { createHandler } from './handler.js';

export default createHandler(catalog, film.copies, head);
