import { runExercise } from './runner.js';

const main = document.querySelector('main');
let lessons = [];
let selectedFilter = 'All';
let view = 0;
let sandbox;
const bag = readProgress();

document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

function readProgress() {
  try {
    const value = JSON.parse(localStorage.getItem('fix-real-bugs:v1') ?? '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}

function updateProgress(id, change) {
  bag[id] = { ...bag[id], ...change };
  try { localStorage.setItem('fix-real-bugs:v1', JSON.stringify(bag)); } catch { /* In-memory progress still works. */ }
}

function safe(value) {
  return String(value ?? '').replace(/[&<>"']/gu, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

async function get(relative, as = 'json') {
  const response = await fetch(new URL(relative, import.meta.url));
  if (!response.ok) throw new Error('This exercise file could not load. Try refreshing the page.');
  return response[as]();
}

function catalog() {
  const categories = ['All', ...new Set(lessons.map((lesson) => lesson.category))];
  const completed = lessons.filter((lesson) => bag[lesson.id]?.complete).length;
  const pinned = lessons.find((entry) => entry.id === 'json-array-diff') ?? lessons[0];
  const after = lessons.filter((entry) => selectedFilter === 'All' || entry.category === selectedFilter);
  document.title = 'Fix Real Bugs';
  main.innerHTML = `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <h1 id="hero-title">Learn by fixing<br>real bugs.</h1>
        <p>Step into a bug from open-source history. Edit the code and run the checks until your fix passes.</p>
        <div class="actions">
          <a class="button" href="#${safe(pinned.id)}">Try the first bug</a>
          <a class="button secondary" href="#exercises">Browse exercises</a>
        </div>
      </div>
      <div class="hero-art">
        <div class="preview">
          <div class="preview-header"><span>JSON diff</span><span>One array item changed</span></div>
          <div class="preview-body trace">
            <span class="pill fail">Before</span><code>items</code>
            <span></span><p>The result points to the whole array.</p>
            <hr>
            <span class="pill pass">After</span><code>items[1]</code>
            <span></span><p>The result points to the changed item.</p>
          </div>
        </div>
        <p class="art-caption">A regression from <a href="https://github.com/simonw/tools">simonw/tools</a></p>
      </div>
    </section>
    <section class="library" id="exercises" aria-labelledby="catalog-title">
      <div class="library-head">
        <div><h2 id="catalog-title" tabindex="-1">Exercises</h2><p class="tally">${completed} of ${lessons.length} completed</p></div>
        <div class="filters" aria-label="Filter exercises">
          ${categories.map((category) => `<button type="button" aria-pressed="${selectedFilter === category}" data-category="${safe(category)}">${safe(category)}</button>`).join('')}
        </div>
      </div>
      <div class="lesson-list">${after.map((lesson) => `
        <article class="lesson-row">
          <div class="row-category"><span class="pill${bag[lesson.id]?.complete ? ' pass' : ''}">${bag[lesson.id]?.complete ? 'Completed' : safe(lesson.category)}</span></div>
          <div><h3><a href="#${safe(lesson.id)}">${safe(lesson.title)}</a></h3><p class="summary">${safe(lesson.summary)}</p></div>
          <div class="row-meta"><span class="meta">${lesson.minutes} min</span><a href="#${safe(lesson.id)}" aria-label="Open ${safe(lesson.title)}">Open <span aria-hidden="true">↗</span></a></div>
        </article>`).join('')}</div>
    </section>`;
  main.querySelector('.filters').addEventListener('click', ({ target }) => {
    const button = target.closest('button[data-category]');
    if (!button) return;
    selectedFilter = button.dataset.category;
    catalog();
    [...main.querySelectorAll('[data-category]')].find((entry) => entry.dataset.category === selectedFilter)?.focus();
  });
}

async function exercise(lesson, screen) {
  const directory = './lessons/' + lesson.id + '/';
  const extension = lesson.mode === 'css' ? 'css' : 'js';
  const starterName = 'starter.' + extension;
  const initial = await get(directory + starterName, 'text');
  if (screen !== view) return;
  document.title = lesson.title + ' | Fix Real Bugs';
  main.innerHTML = `
    <article class="lesson">
      <a class="back" href="#exercises">← All exercises</a>
      <div class="lesson-head">
        <p class="meta">${safe(lesson.language)} · ${safe(lesson.difficulty)} · ${lesson.minutes} min</p>
        <h1 tabindex="-1">${safe(lesson.title)}</h1>
        <p class="summary">${safe(lesson.summary)}</p>
      </div>
      <div class="workbench">
        <div class="brief">
          <h2>The bug</h2>
          <p>${safe(lesson.context)}</p>
          <h2>Your task</h2>
          <p>${safe(lesson.task)}</p>
          ${lesson.hints.map((hint, index) => `<details><summary>Hint ${index + 1}</summary><p>${safe(hint)}</p></details>`).join('')}
          <details>
            <summary>Work locally</summary>
            <p>In a checkout of this repository, copy the starter and its regression test to a local workspace.</p>
            <code class="command">npm run lesson -- ${safe(lesson.id)}</code>
            <p><a href="${safe(directory + starterName)}" download>Download just the starter</a> if you want to edit it elsewhere and paste it back here.</p>
            <p>Source project: ${safe(lesson.source.repo)}. ${safe(lesson.source.adaptation)}</p>
          </details>
        </div>
        <div class="editor-stack">
          <div class="editor">
            <div class="editor-top"><h2>Code editor</h2><span class="meta">${safe(starterName)}</span></div>
            <textarea aria-label="Code editor" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
            <div class="actions">
              <button type="button" class="button" data-run>Run checks</button>
              <button type="button" class="button secondary" data-reset>Reset code</button>
            </div>
          </div>
          <section class="result" aria-label="Check results">
            <h2>Check results</h2>
            <p class="status" data-testid="result-summary" role="status">Run the starter to see what fails.</p>
            ${lesson.mode === 'css' ? '<div class="preview-scroll" role="region" aria-label="Layout preview" tabindex="0" hidden></div>' : ''}
            <ul class="check-results"></ul>
          </section>
          <div class="solution" hidden>
            <h2>Review the original fix</h2>
            <p>${safe(lesson.reflection)}</p>
            <p><a href="${safe(lesson.source.url)}">Read the upstream change</a></p>
            <details><summary>See the reference code</summary><pre><code></code></pre></details>
          </div>
        </div>
      </div>
    </article>`;

  const editor = main.querySelector('textarea');
  const status = main.querySelector('.status');
  const results = main.querySelector('.check-results');
  const solution = main.querySelector('.solution');
  const run = main.querySelector('[data-run]');
  const reset = main.querySelector('[data-reset]');
  const preview = main.querySelector('.preview-scroll');
  const saved = bag[lesson.id];
  editor.value = typeof saved?.code === 'string' ? saved.code : initial;
  solution.hidden = !saved?.complete;
  editor.addEventListener('input', () => updateProgress(lesson.id, { code: editor.value }));
  reset.addEventListener('click', () => {
    editor.value = initial;
    updateProgress(lesson.id, { code: initial });
    status.textContent = 'Starter restored. Run the checks to reproduce the bug.';
    delete status.dataset.state;
    results.replaceChildren();
    if (preview) {
      preview.replaceChildren();
      preview.hidden = true;
    }
    editor.focus();
  });
  solution.querySelector('details').addEventListener('toggle', async (event) => {
    const details = event.currentTarget;
    if (!details.open || details.dataset.loaded) return;
    const code = details.querySelector('code');
    try {
      code.textContent = await get(directory + 'reference.' + extension, 'text');
      details.dataset.loaded = 'yes';
    } catch (error) { code.textContent = error.message; }
  });
  run.addEventListener('click', async () => {
    const code = editor.value;
    run.disabled = true;
    reset.disabled = true;
    editor.readOnly = true;
    status.textContent = 'Running checks…';
    delete status.dataset.state;
    results.replaceChildren();
    try {
      sandbox ??= await get('./sandbox.html', 'text');
      if (preview) preview.hidden = false;
      const outcome = await runExercise(lesson, code, { sandbox, preview });
      if (screen !== view) return;
      if (outcome.error) throw new Error(outcome.error);
      if (!Array.isArray(outcome.results) || outcome.results.length !== lesson.checks.length) throw new Error('Some results were missing. Run the checks again.');
      const passed = outcome.results.filter((item) => item.passed).length;
      const allPassed = passed === lesson.checks.length;
      status.dataset.state = allPassed ? 'pass' : 'fail';
      status.textContent = `${passed} of ${lesson.checks.length} checks passed`;
      results.innerHTML = outcome.results.map((item) => `
        <li><span class="pill ${item.passed ? 'pass' : 'fail'}">${item.passed ? 'Pass' : 'Fail'}</span>${safe(item.label)}
          ${item.passed ? '' : `<p>Expected <code>${safe(item.expected)}</code> · Observed <code>${safe(item.actual)}</code></p>`}
        </li>`).join('');
      if (allPassed) {
        updateProgress(lesson.id, { code, complete: true });
        solution.hidden = false;
      }
    } catch (error) {
      status.dataset.state = 'error';
      status.textContent = error.message;
    } finally {
      run.disabled = false;
      reset.disabled = false;
      editor.readOnly = false;
    }
  });
  main.querySelector('h1').focus({ preventScroll: true });
}

async function route() {
  const screen = ++view;
  const fragment = window.location.hash.slice(1);
  const lesson = lessons.find((entry) => entry.id === fragment);
  if (lesson) {
    main.innerHTML = '<p class="notice" role="status">Opening exercise…</p>';
    window.scrollTo({ top: 0, behavior: 'instant' });
    try { await exercise(lesson, screen); }
    catch (error) { if (screen === view) showError(error); }
  } else {
    catalog();
    if (fragment === 'exercises') {
      document.querySelector('#exercises').scrollIntoView();
      document.querySelector('#catalog-title').focus({ preventScroll: true });
    }
    else if (fragment === 'main-content') document.querySelector('main').scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function showError(error) {
  main.innerHTML = `<p class="notice" role="alert">${safe(error.message)}</p><a href="./">Return to exercises</a>`;
}

try {
  const ids = await get('./lessons/catalog.json');
  lessons = await Promise.all(ids.map((id) => get('./lessons/' + id + '/lesson.json')));
  if (!lessons.length) throw new Error('No exercises have been published yet.');
  window.addEventListener('hashchange', route);
  await route();
} catch (error) { showError(error); }
