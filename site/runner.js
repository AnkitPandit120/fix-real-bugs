export async function runExercise(lesson, code) {
  const response = await fetch(new URL('./sandbox.html', import.meta.url));
  if (!response.ok) throw new Error('The exercise runner could not load.');
  const source = await response.text();
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    const token = crypto.randomUUID();
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.title = 'Exercise runner';
    frame.className = 'exercise-runner';
    frame.style.width = (lesson.fixture?.width ?? 390) + 'px';
    frame.srcdoc = source;

    const timer = window.setTimeout(() => finish(reject, new Error('The browser could not finish the check.')), 4000);
    function finish(callback, value) {
      window.clearTimeout(timer);
      window.removeEventListener('message', receive);
      frame.remove();
      callback(value);
    }
    function receive(event) {
      if (event.source === frame.contentWindow && event.data?.type === 'results' && event.data.token === token) {
        finish(resolve, event.data);
      }
    }
    window.addEventListener('message', receive);
    frame.addEventListener('load', () => {
      frame.contentWindow.postMessage({ type: 'exercise', token, code, mode: lesson.mode,
        checks: lesson.checks, fixture: lesson.fixture }, '*');
    }, { once: true });
    document.body.append(frame);
  });
}
