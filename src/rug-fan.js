(() => {
  const section = document.querySelector('.rug-fan');
  const picker = section.querySelector('.rug-fan__picker');
  const still = section.querySelector('.rug-fan__still');
  const controls = section.querySelector('.rug-fan__controls');
  const skip = section.querySelector('.rug-fan__skip');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const centerStart = (31 - 1) / 24;
  const rowTime = (142 - 1) / 24;
  let focusOnArrival = false;

  function showPicker(visible) {
    if (!visible) {
      controls.hidden = false;
      if (picker.contains(document.activeElement)) skip.focus({ preventScroll: true });
    }
    picker.inert = !visible;
    picker.setAttribute('aria-hidden', String(!visible));
    if (visible && (focusOnArrival || document.activeElement === skip)) {
      focusOnArrival = false;
      const choice = picker.querySelector('input:checked') || picker.querySelector('input');
      choice.focus({ preventScroll: true });
    }
    controls.hidden = visible;
  }

  function ease(t) {
    const value = Math.max(0, Math.min(1, t));
    return value * value * (3 - 2 * value);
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
        const time = target.currentTime;
        // Hold both the poster and video against the viewport edge until the
        // lower edge of the rug is inside the source frame.
        const center = ease((time - centerStart) / 1.04);
        section.style.setProperty('--fan-media-y', `${100 - 50 * center}%`);
        section.style.setProperty('--fan-intro-opacity', String(1 - ease((time - 0.43) / 0.8)));
        showPicker(time >= rowTime);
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
