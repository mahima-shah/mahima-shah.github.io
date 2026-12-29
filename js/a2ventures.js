for (const exhibit of document.querySelectorAll('.exhibit')) {
  const choices = exhibit.querySelectorAll('.choices button');
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      for (const button of choices) {
        button.setAttribute('aria-pressed', button === choice);
        document.getElementById(button.getAttribute('aria-controls')).hidden = button !== choice;
      }
    });
  }
}

const viewer = document.querySelector('dialog');
const viewport = viewer.querySelector('.viewport');
const expanded = viewer.querySelector('img');
const scale = viewer.querySelector('.scale');
const zoomIn = viewer.querySelector('.zoom-in');
function resizeImage(actual, width) {
  expanded.style.width = width ? width + 'px' : '';
  zoomIn.hidden = !expanded.src.endsWith('/affinity.webp') || (actual && !width);
  viewport.classList.toggle('actual', actual);
  scale.textContent = actual ? 'Fit image' : 'Actual size';
  viewport.scrollTo(0, 0);
}

for (const button of document.querySelectorAll('.expand')) {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    expanded.alt = image.alt;
    expanded.src = image.src.replace('/map.webp', '/affinity.webp');
    viewer.showModal();
    resizeImage(false);
  });
}
scale.addEventListener('click', () => {
  resizeImage(!viewport.classList.contains('actual'));
  viewport.focus();
});
zoomIn.addEventListener('click', () => {
  const width = expanded.clientWidth * 2;
  resizeImage(true, width < expanded.naturalWidth ? width : null);
  viewport.focus();
});
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => expanded.removeAttribute('src'));
