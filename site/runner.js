export async function runExercise(lesson, code, { sandbox, preview } = {}) {
  if (!sandbox) throw new Error('The exercise runner could not load.');
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    frame.setAttribute('sandbox', 'allow-scripts');
    if (preview) {
      frame.title = 'Layout preview of your CSS';
      frame.className = 'layout-preview';
    } else {
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      frame.title = 'Exercise runner';
      frame.className = 'exercise-runner';
    }
    frame.style.width = (lesson.fixture?.width ?? 390) + 'px';
    frame.srcdoc = sandbox;

    const timer = window.setTimeout(() => finish(reject, new Error('The browser could not finish the check.')), 4000);
    function finish(callback, value) {
      window.clearTimeout(timer);
      window.removeEventListener('message', receive);
      if (!preview || callback === reject) frame.remove();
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
    if (preview) preview.replaceChildren(frame);
    else document.body.append(frame);
  });
}
