const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const identity = document.getElementById('identity');
const flip = document.getElementById('flip');
const layers = document.getElementById('layers');
const note = identity.querySelector('.identity-back');
const printLayers = identity.querySelectorAll('.photo-sheet, .imprint');

// Fit the projected six-plane stack inside the available horizontal space.
new ResizeObserver(() => {
  const fit = identity.parentElement.clientWidth / (identity.offsetWidth * 2.32);
  identity.style.setProperty('--fit', Math.min(.86, fit));
}).observe(identity.parentElement);

function setView(view) {
  const back = view === 'back';
  const split = view === 'split';
  resetTilt();
  identity.classList.toggle('is-back', back);
  identity.classList.toggle('is-split', split);
  flip.setAttribute('aria-pressed', back);
  layers.setAttribute('aria-pressed', split);
  note.inert = !back;
  note.setAttribute('aria-hidden', !back);
  printLayers.forEach(layer => layer.setAttribute('aria-hidden', back));
}
flip.addEventListener('click', () => setView(identity.classList.contains('is-back') ? 'front' : 'back'));
layers.addEventListener('click', () => setView(identity.classList.contains('is-split') ? 'front' : 'split'));
for (const button of [flip, layers]) {
  button.addEventListener('keydown', event => {
    if (event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) button.click();
  });
}
identity.addEventListener('pointermove', event => {
  if (identity.classList.contains('is-split') || reducedMotion.matches || event.pointerType !== 'mouse') return;
  const rect = identity.getBoundingClientRect();
  identity.style.setProperty('--pitch', (0.5 - (event.clientY - rect.top) / rect.height) * 8 + 'deg');
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  identity.style.setProperty('--yaw', x * 8 + 'deg');
  identity.style.setProperty('--shine', (64 - x * 55) + '%');
});
function resetTilt() {
  identity.style.removeProperty('--pitch');
  identity.style.removeProperty('--yaw');
  identity.style.removeProperty('--shine');
}
identity.addEventListener('pointerleave', resetTilt);
reducedMotion.addEventListener('change', resetTilt);
