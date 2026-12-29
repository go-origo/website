import { flattenTree } from 'fumadocs-core/page-tree';
import { getCollection } from 'astro:content';
import { llms, loader } from 'fumadocs-core/source';
import { toFumadocsSource } from '@fumadocs/astro/source';
import { docsRoute } from './shared';

export const source = loader({
  source: toFumadocsSource(await getCollection('docs'), await getCollection('meta')),
  baseUrl: docsRoute,
});

// Check the resolved menu, including pages referenced from sibling folders.
const unlisted = new Set(source.getPages().map((page) => page.url));
for (const item of flattenTree(source.getPageTree().children)) {
  if (!unlisted.delete(item.url)) throw new Error(`Duplicate or unknown docs link: ${item.url}`);
}
if (unlisted.size) throw new Error(`Missing docs links: ${[...unlisted].join(', ')}`);

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});
