import { readFile } from 'node:fs/promises';

const site = new URL('../site/', import.meta.url);
const pattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const texts = ['title', 'summary', 'category', 'difficulty', 'language', 'context', 'task', 'reflection'];
const sourceTexts = ['repo', 'url', 'path', 'before', 'after', 'license', 'licenseFile', 'adaptation'];
const hasText = (value) => typeof value === 'string' && value.trim();
const getJson = async (url) => JSON.parse(await readFile(url, 'utf8'));

function ensure(condition, message) {
  if (!condition) throw new Error(message);
}

export async function loadLesson(id) {
  ensure(typeof id === 'string' && pattern.test(id), 'Use a lesson ID from the catalog.');
  const folder = new URL('lessons/' + id + '/', site);
  const lesson = await getJson(new URL('lesson.json', folder));
  const prefix = id + ': ';
  ensure(lesson.id === id && texts.every((key) => hasText(lesson[key])), prefix + 'missing lesson metadata.');
  ensure(Number.isInteger(lesson.minutes) && lesson.minutes > 0, prefix + 'supply a positive number of minutes.');
  ensure(Array.isArray(lesson.hints) && lesson.hints.length === 2 && lesson.hints.every(hasText), prefix + 'supply two hints.');
  ensure(sourceTexts.every((key) => hasText(lesson.source?.[key])), prefix + 'missing upstream attribution.');
  const source = lesson.source;
  ensure(/^[\w.-]+\/[\w.-]+$/u.test(source.repo) && (source.url.startsWith('https://github.com/' + source.repo + '/pull/')
    || source.url.startsWith('https://github.com/' + source.repo + '/commit/')), prefix + 'use a GitHub source URL.');
  ensure(/^[a-f0-9]{40}$/u.test(source.before) && /^[a-f0-9]{40}$/u.test(source.after) && source.before !== source.after,
    prefix + 'supply both full commit hashes.');
  ensure(/^[\w.-]+\.txt$/u.test(source.licenseFile), prefix + 'invalid license filename.');
  const license = await readFile(new URL('../licenses/' + source.licenseFile, site), 'utf8');
  ensure(license.trim(), prefix + 'license file is empty.');
  ensure(['javascript', 'css'].includes(lesson.mode), prefix + 'unsupported lesson mode.');
  ensure(Array.isArray(lesson.checks) && lesson.checks.length >= 2 && lesson.checks.length <= 20 &&
    lesson.checks.every((check) => hasText(check.label) && Object.hasOwn(check, 'expected')),
    prefix + 'provide two to twenty labeled checks with expected results.');
  if (lesson.mode === 'css') {
    ensure(lesson.fixture && Number.isInteger(lesson.fixture.width) && lesson.fixture.width >= 200 && lesson.fixture.width <= 1200
      && hasText(lesson.fixture.html) && hasText(lesson.fixture.css)
      && lesson.checks.every((c) => hasText(c.selector) && hasText(c.property) && typeof c.expected === 'string'),
    prefix + 'provide a CSS fixture and computed-style checks.');
  } else {
    ensure(lesson.checks.every((check) => Object.hasOwn(check, 'input')), prefix + 'provide a JSON input for every check.');
  }
  const extension = lesson.mode === 'css' ? 'css' : 'js';
  const [starter, reference] = await Promise.all(['starter', 'reference'].map((variant) => (
    readFile(new URL(variant + '.' + extension, folder), 'utf8')
  )));
  ensure(starter.trim() && reference.trim() && starter !== reference, prefix + 'starter and reference must differ.');
  return { lesson, starter, reference, license, extension };
}

export async function loadCatalog() {
  const index = await getJson(new URL('lessons/catalog.json', site));
  ensure(Array.isArray(index) && index.length && new Set(index).size === index.length, 'The catalog needs distinct lesson IDs.');
  return Promise.all(index.map(loadLesson));
}
