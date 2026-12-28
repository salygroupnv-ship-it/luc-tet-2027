const { buildSync } = require('esbuild');
const { dirname, join } = require('node:path');
const { readFileSync, writeFileSync, mkdirSync, copyFileSync } = require('node:fs');

const packageDir = name => dirname(require.resolve(name + '/package.json'));
const license = name => readFileSync(join(packageDir(name), 'LICENSE'), 'utf8').trim();
const credits = [
  'React, React DOM, Scheduler', license('react'),
  'Lucide React', license('lucide-react')
].join('\n\n');

mkdirSync('docs', { recursive: true });
buildSync({
  entryPoints: ['src/app.tsx'],
  outfile: 'docs/app.js',
  nodePaths: [dirname(packageDir('react'))],
  bundle: true,
  jsx: 'automatic',
  minify: true,
  target: 'es2020',
  charset: 'utf8',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'none',
  banner: { js: '/*!\n' + credits + '\n*/' }
});
for (const file of ['index.html', 'luc-coffee-tea.png', 'quan-luc.svg']) {
  copyFileSync(join('src', file), join('docs', file));
}
writeFileSync('docs/.nojekyll', '');
