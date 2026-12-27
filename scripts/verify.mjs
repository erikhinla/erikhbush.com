import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');
const POSTS = join(ROOT, 'promptingcircumstance', 'posts');
const IMAGES = join(ROOT, 'promptingcircumstance', 'images');
const failures = [];

function check(cond, message) {
  if (!cond) failures.push(message);
}

function build(env) {
  return spawnSync('node', ['scripts/build-blog.mjs'], {
    cwd: ROOT,
    env: { ...process.env, ...env },
    encoding: 'utf8'
  });
}

function read(rel) {
  const file = join(DIST, rel);
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
}

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

const tempPosts = [
  'newer-note.md',
  'older-note.md',
  'hidden-draft.md',
  'bad-link.md',
  'bad-image.md',
  'bad-key.md'
];

function cleanup() {
  for (const name of tempPosts) rmSync(join(POSTS, name), { force: true });
  rmSync(join(IMAGES, 'sample-cover.png'), { force: true });
}

function writePost(name, body) {
  writeFileSync(join(POSTS, name), body);
}

try {
  let result = build({ VERCEL_ENV: 'production', INCLUDE_DRAFTS: '' });
  check(result.status === 0, `production build failed\n${result.stderr}`);
  check(read('promptingcircumstance/index.html').includes('Just Stay Silent'), 'published post missing from index');
  check(read('promptingcircumstance/just-stay-silent/index.html').includes('id="the-circumstance"'), 'post prose missing');
  const linked = read('promptingcircumstance/send-me-the-link/index.html');
  check(linked.includes('/assets/pc-laptop.jpg'), 'laptop photo missing from send-me-the-link');
  check(linked.includes('pc-msg--user') && linked.includes('pc-msg--ai'), 'chat bubbles missing');
  check(linked.includes('SEND ME A FUCKING LINK'), 'Erik quote missing from the thread');
  check((linked.match(/SEND ME A FUCKING LINK/g) || []).length === 1, 'chat quote was duplicated in the lesson');
  check(linked.includes('id="the-circumstance"'), 'lesson heading missing from send-me-the-link');
  check(linked.includes('There was no mockup'), 'essay paragraph missing');
  check(linked.includes('A case study in conversation between AI'), 'tagline missing');
  check(!linked.includes('Variant B'), 'placeholder label shipped');
  check(read('pc-post.css').includes('prefers-reduced-motion'), 'reduced-motion fallback missing');
  check(existsSync(join(DIST, 'assets/pc-laptop.jpg')), 'laptop asset missing from dist');
  for (const slug of ['just-stay-silent', 'passing-notes', 'build-off-the-foundation', 'send-me-the-link']) {
    const page = read(`promptingcircumstance/${slug}/index.html`);
    check(page.includes('data-pc-stage'), `${slug} is not on the laptop template`);
    check(page.includes('pc-msg--user') && page.includes('pc-msg--ai'), `${slug} is missing the chat thread`);
  }
  const index = read('promptingcircumstance/index.html');
  check(index.includes('Confident answer.') && index.includes('../builds.js'), 'writing hero missing');
  check(index.includes('Forty pages of approved answers') && !index.includes('class="tags"'), 'editorial index copy missing');
  check(read('promptingcircumstance/just-stay-silent/index.html').includes('property="og:title" content="Just Stay Silent"'), 'og title missing');
  check(read('promptingcircumstance/just-stay-silent/index.html').includes('name="twitter:card" content="summary_large_image"'), 'twitter card missing');
  check(!existsSync(join(DIST, 'promptingcircumstance/README.md')), 'agent instructions were published');
  check(!existsSync(join(DIST, 'promptingcircumstance/posts')), 'markdown source was published');
  for (const file of ['index.html', 'story.html', 'hang.html', 'experience.js', 'scrollcraft.css', 'benefit-track.json']) {
    check(readFileSync(join(ROOT, file)).equals(readFileSync(join(DIST, file))), `${file} changed while copying to dist`);
  }
  check(read('index.html').includes('href="/promptingcircumstance"'), 'homepage is missing the blog link');
  check(read('story.html').includes('href="/promptingcircumstance"'), 'story page is missing the blog link');
  check(read('experience.js').includes('>The blog</a>'), 'INFRA menu is missing the blog link');
  check(read('story.html').includes('Field notes') && read('hang.html').includes('The hang lives in the story'), 'existing copy changed');

  mkdirSync(IMAGES, { recursive: true });
  writeFileSync(join(IMAGES, 'sample-cover.png'), PNG);
  writePost('older-note.md', `---
title: "Older note"
date: 2020-01-15
description: "An older published note."
tags: archive
---

Older body.
`);
  writePost('newer-note.md', `---
title: "Newer note"
date: 2026-10-01
description: "A newer published note."
cover: images/sample-cover.png
tags:
  - sample
---

![A one pixel sample](images/sample-cover.png)

See [the story](/story).
`);
  writePost('hidden-draft.md', `---
title: "Hidden draft"
date: 2026-12-01
description: "This draft must not ship."
draft: true
---

Secret draft body.
`);

  result = build({ VERCEL_ENV: 'production', INCLUDE_DRAFTS: '' });
  check(result.status === 0, `production build with fixtures failed\n${result.stderr}`);
  const prodList = read('promptingcircumstance/index.html').split('class="post-list"')[1] || '';
  const newerAt = prodList.indexOf('Newer note');
  const silentAt = prodList.indexOf('Just Stay Silent');
  const olderAt = prodList.indexOf('Older note');
  check(newerAt !== -1 && silentAt !== -1 && olderAt !== -1 && newerAt < silentAt && silentAt < olderAt, 'posts are not newest first');
  check(!read('promptingcircumstance/index.html').includes('Hidden draft'), 'draft appeared on the production index');
  check(!existsSync(join(DIST, 'promptingcircumstance/hidden-draft/index.html')), 'draft page was built for production');
  check(!read('promptingcircumstance/rss.xml').includes('Hidden draft'), 'draft appeared in RSS');
  check(!read('sitemap.xml').includes('hidden-draft'), 'draft appeared in the sitemap');
  const newer = read('promptingcircumstance/newer-note/index.html');
  check(newer.includes('src="/promptingcircumstance/images/sample-cover.png"'), 'inline image path was not rewritten');
  check(newer.includes('property="og:image" content="https://erikhbush.com/promptingcircumstance/images/sample-cover.png"'), 'cover was not used as the share image');
  check(newer.includes('property="og:image:width" content="1"'), 'cover dimensions were not read');
  check(read('sitemap.xml').includes('https://erikhbush.com/promptingcircumstance/newer-note'), 'published post missing from sitemap');
  check(read('promptingcircumstance/rss.xml').includes('https://erikhbush.com/promptingcircumstance/newer-note'), 'published post missing from RSS');

  result = build({ VERCEL_ENV: 'preview', INCLUDE_DRAFTS: '' });
  check(result.status === 0, `preview build failed\n${result.stderr}`);
  const previewIndex = read('promptingcircumstance/index.html');
  const previewList = previewIndex.split('class="post-list"')[1] || '';
  check(previewList.includes('Hidden draft'), 'draft missing from the preview index');
  check(previewList.indexOf('Hidden draft') < previewList.indexOf('Newer note'), 'draft was not sorted newest first on preview');
  const draftPage = read('promptingcircumstance/hidden-draft/index.html');
  check(draftPage.includes('name="robots" content="noindex"'), 'draft page is missing noindex');
  check(draftPage.includes('class="draft-pill"'), 'draft page is missing the draft label');
  check(!read('promptingcircumstance/rss.xml').includes('Hidden draft'), 'draft leaked into preview RSS');
  check(!read('sitemap.xml').includes('hidden-draft'), 'draft leaked into preview sitemap');

  writePost('bad-link.md', `---
title: "Bad link"
date: 2026-01-01
description: "Should fail."
---

See [this](somewhere).
`);
  result = build({ VERCEL_ENV: 'production', INCLUDE_DRAFTS: '' });
  check(result.status !== 0 && result.stderr.includes('relative link'), `relative link should fail the build\n${result.stderr}`);
  rmSync(join(POSTS, 'bad-link.md'), { force: true });

  writePost('bad-image.md', `---
title: "Bad image"
date: 2026-01-01
description: "Should fail."
cover: images/missing.jpg
---

Body.
`);
  result = build({ VERCEL_ENV: 'production', INCLUDE_DRAFTS: '' });
  check(result.status !== 0 && result.stderr.includes('missing promptingcircumstance/images/missing.jpg'), `missing image should fail the build\n${result.stderr}`);
  rmSync(join(POSTS, 'bad-image.md'), { force: true });

  writePost('bad-key.md', `---
title: "Bad key"
date: 2026-01-01
description: "Should fail."
author: Erik
---

Body.
`);
  result = build({ VERCEL_ENV: 'production', INCLUDE_DRAFTS: '' });
  check(result.status !== 0 && result.stderr.includes('unknown front matter key'), `unknown key should fail the build\n${result.stderr}`);
  rmSync(join(POSTS, 'bad-key.md'), { force: true });
} finally {
  cleanup();
}

const finalBuild = build({ VERCEL_ENV: 'production', INCLUDE_DRAFTS: '' });
check(finalBuild.status === 0, `final production build failed\n${finalBuild.stderr}`);
check(!read('promptingcircumstance/index.html').includes('Hidden draft'), 'draft survived cleanup');
check(!read('promptingcircumstance/index.html').includes('Newer note'), 'fixture post survived cleanup');
check(read('promptingcircumstance/index.html').includes('Just Stay Silent'), 'published post missing after cleanup');

const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
check(vercel.cleanUrls === true, 'cleanUrls was turned off');
check(vercel.buildCommand === 'npm run build', 'build command missing');
check(vercel.outputDirectory === 'dist', 'output directory missing');
check(JSON.stringify(vercel.rewrites) === JSON.stringify([
  { source: '/story', destination: '/story.html' },
  { source: '/hang', destination: '/hang.html' },
  { source: '/hang/:slug', destination: '/hang.html' },
  { source: '/hang/:slug/', destination: '/hang.html' },
  { source: '/scan', destination: '/scan.html' },
  { source: '/daily', destination: '/scan.html' },
  { source: '/life', destination: '/scan.html' }
]), 'rewrites changed');

function resolveFile(urlPath) {
  const path = decodeURIComponent(urlPath.split('?')[0]).replace(/\/+$/, '') || '/';
  let dest = path;
  if (path === '/story') dest = '/story.html';
  else if (path === '/hang' || path.startsWith('/hang/')) dest = '/hang.html';
  else if (path === '/scan' || path === '/daily' || path === '/life') dest = '/scan.html';
  const rel = dest.replace(/^\//, '');
  const candidates = [join(DIST, rel)];
  if (!extname(dest)) {
    candidates.push(join(DIST, `${rel}.html`));
    candidates.push(join(DIST, rel, 'index.html'));
  }
  for (const file of candidates) {
    const full = normalize(file);
    if (!full.startsWith(`${DIST}/`)) continue;
    if (existsSync(full) && statSync(full).isFile()) return full;
  }
  return null;
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8'
};

await new Promise((resolve, reject) => {
  const server = createServer((req, res) => {
    const file = resolveFile(req.url || '/');
    if (!file) {
      res.writeHead(404);
      res.end('missing');
      return;
    }
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  server.listen(0, '127.0.0.1', () => {
    const port = server.address().port;
    const paths = [
      ['/', 'We must learn to be'],
      ['/', 'href="/promptingcircumstance/passing-notes"'],
      ['/story', 'Field notes'],
      ['/story', 'Prompting Circumstance'],
      ['/story', 'href="/privacy"'],
      ['/privacy', 'Google API Services User Data Policy'],
      ['/privacy', 'Limited Use requirements'],
      ['/privacy', 'erikhbush@gmail.com'],
      ['/privacy', 'September 27, 2026'],
      ['/terms', 'erikhbush@gmail.com'],
      ['/terms', 'September 27, 2026'],
      ['/sitemap.xml', 'https://erikhbush.com/privacy'],
      ['/sitemap.xml', 'https://erikhbush.com/terms'],
      ['/hang/fog', 'The hang lives in the story'],
      ['/scan', 'Digital Fog Scan'],
      ['/daily', 'Digital De-Fog Daily'],
      ['/life', 'AI'],
      ['/promptingcircumstance', 'Prompting Circumstance'],
      ['/promptingcircumstance/just-stay-silent', 'The Circumstance'],
      ['/promptingcircumstance/rss.xml', '<rss version="2.0"'],
      ['/sitemap.xml', 'https://erikhbush.com/promptingcircumstance/just-stay-silent'],
      ['/robots.txt', 'Sitemap: https://erikhbush.com/sitemap.xml'],
      ['/scrollcraft.css', ''],
      ['/assets/og.jpg', '']
    ];
    Promise.all(paths.map(async ([path, needle]) => {
      const response = await fetch(`http://127.0.0.1:${port}${path}`);
      const body = Buffer.from(await response.arrayBuffer());
      check(response.status === 200, `${path} returned ${response.status}`);
      if (needle) check(body.includes(Buffer.from(needle)), `${path} did not contain ${needle}`);
    })).then(() => {
      const xml = spawnSync('python3', ['-c', `
import xml.etree.ElementTree as ET
ET.parse(${JSON.stringify(join(DIST, 'sitemap.xml'))})
ET.parse(${JSON.stringify(join(DIST, 'promptingcircumstance/rss.xml'))})
print('xml-ok')
`], { encoding: 'utf8' });
      check(xml.status === 0 && xml.stdout.includes('xml-ok'), `XML parse failed\n${xml.stderr}`);
      server.close();
      if (failures.length) {
        console.error(failures.map((item) => `- ${item}`).join('\n'));
        process.exit(1);
      }
      console.log('Verified production build, draft hiding, preview drafts, feed, sitemap, and existing routes.');
      resolve();
    }).catch((err) => {
      server.close();
      reject(err);
    });
  });
});
