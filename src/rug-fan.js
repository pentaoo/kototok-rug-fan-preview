(() => {
  const section = document.querySelector('.rug-fan');
  const picker = section.querySelector('.rug-fan__picker');
  const title = section.querySelector('.rug-fan__intro :is(h1, h2)');
  const still = section.querySelector('.rug-fan__still');
  const controls = section.querySelector('.rug-fan__controls');
  const skip = section.querySelector('.rug-fan__skip');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const rowTime = (142 - 1) / 24;
  let focusOnArrival = false;

  function showPicker(visible) {
    if (!visible && picker.contains(document.activeElement)) title.focus({ preventScroll: true });
    picker.inert = !visible;
    picker.setAttribute('aria-hidden', String(!visible));
    if (visible && (focusOnArrival || document.activeElement === skip)) {
      focusOnArrival = false;
      const choice = picker.querySelector('input:checked') || picker.querySelector('input');
      choice.focus({ preventScroll: true });
    }
    controls.hidden = visible;
  }

  function showStill() {
    section.classList.add('sv-static');
    still.hidden = false;
    showPicker(true);
  }

  if (!reducedMotion.matches && typeof window.initScrollVideos === 'function') {
    section.addEventListener('sv:error', showStill, { once: true });
    const sync = ({ target }) => {
      if (target.matches('video') && !section.classList.contains('sv-static')) {
        showPicker(target.currentTime >= rowTime);
      }
    };
    section.addEventListener('loadeddata', sync, true);
    section.addEventListener('seeked', sync, true);
    skip.addEventListener('click', () => {
      focusOnArrival = true;
      const rect = section.getBoundingClientRect();
      scrollTo({ top: scrollY + rect.bottom - innerHeight, behavior: 'instant' });
    });
    still.hidden = true;
    showPicker(false);
    section.classList.remove('sv-static');
    delete section.dataset.svInit;
    window.initScrollVideos();
  }

  reducedMotion.addEventListener('change', () => location.reload());
})();
