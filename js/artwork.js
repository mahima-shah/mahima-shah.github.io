// The original file link still works without the dialog or with a modifier key.
(() => {
  const gallery = document.querySelector('.collection');
  if (!gallery.querySelector('.artwork')) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'art-view';
  viewer.setAttribute('aria-label', 'Expanded artwork');
  viewer.innerHTML = '<button type="button">Close ×</button><img alt=""><p></p>';
  document.body.append(viewer);
  const image = viewer.querySelector('img');
  gallery.addEventListener('click', event => {
    const link = event.target.closest('.artwork');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    viewer.querySelector('p').textContent = link.dataset.caption || image.alt;
    viewer.showModal();
  });
  viewer.querySelector('button').onclick = () => viewer.close();
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (!viewer.open) image.removeAttribute('src');
  });
})();
