// Exports tech-stack-icons SVGs into assets/tech-stack/ and rewrites the README's tech stack icon block.
// Dark variants are only written when they differ from the light one.
// Usage: npm run icons
import { readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const icons = JSON.parse(readFileSync(require.resolve('tech-stack-icons/icons.json'), 'utf8'));

const groups = [
  ['Backend', [['php', 'PHP'], ['laravel', 'Laravel'], ['python', 'Python'], ['fastapi', 'FastAPI'], ['nodejs', 'Node.js'], ['graphql', 'GraphQL']]],
  ['Data & AI', [['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['redis', 'Redis'], ['openai', 'OpenAI'], ['claude', 'Claude']]],
  ['Frontend, mobile & cloud', [['typescript', 'TypeScript'], ['vuejs', 'Vue'], ['react', 'React'], ['flutter', 'Flutter'], ['aws', 'AWS'], ['docker', 'Docker']]],
];
const size = 40;
const base = 'assets/tech-stack';

rmSync(base, { recursive: true, force: true });
mkdirSync(`${base}/dark`, { recursive: true });

const tag = ([name, label]) => {
  const { light, dark } = icons[name]?.svg ?? {};
  if (!light || !dark) throw new Error(`Missing icon "${name}"`);
  writeFileSync(`${base}/${name}.svg`, light);
  const img = `<img src="${base}/${name}.svg" width="${size}" height="${size}" alt="${label}" title="${label}">`;
  if (dark === light) return `  ${img}`;
  writeFileSync(`${base}/dark/${name}.svg`, dark);
  return `  <picture><source media="(prefers-color-scheme: dark)" srcset="${base}/dark/${name}.svg">${img}</picture>`;
};

const block = [
  '<!-- tech-stack:start -->',
  groups.map(([label, icons]) => [
    '<p align="center">',
    `  <sub><b>${label.toUpperCase().replace('&', '&amp;')}</b></sub>`,
    '  <br>',
    icons.map(tag).join('\n'),
    '</p>',
  ].join('\n')).join('\n'),
  '<!-- tech-stack:end -->',
].join('\n');

const readme = readFileSync('README.md', 'utf8');
const pattern = /<!-- tech-stack:start -->[\s\S]*?<!-- tech-stack:end -->/;
if (!pattern.test(readme)) throw new Error('README is missing the tech-stack markers');
writeFileSync('README.md', readme.replace(pattern, block));

console.log(`Exported ${groups.flatMap(([, icons]) => icons).length} icons to ${base}/ and updated README.md`);
