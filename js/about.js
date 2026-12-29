const mosaic = document.querySelector('.mosaic');
const book = document.querySelector('#scrapbook');
const media = book.querySelector('#memory-media');
const links = book.querySelector('.memory-links');
const controls = book.querySelector('.photo-controls');
const previous = book.querySelector('#previous');
const next = book.querySelector('#next');
let active, opener, position, savedScroll;

function sketch({ illustration: name, shape }) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const wide = shape === 'wide';
  const tall = shape === 'tall';
  svg.setAttribute('viewBox', '0 0 ' + (wide ? 240 : 120) + ' ' + (tall ? 240 : 120));
  svg.setAttribute('aria-hidden', 'true');
  for (const suffix of ['', '-detail']) {
    const layer = document.createElementNS(namespace, 'use');
    layer.setAttribute('href', 'assets/personal/illustrations/sketches.svg#' + name + suffix);
    if (suffix) layer.classList.add('detail');
    svg.append(layer);
  }
  return svg;
}

for (const memory of memories.filter(item => item.visible).sort((a, b) => a.order - b.order)) {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'tile';
  tile.dataset.sketch = memory.illustration;
  tile.style.setProperty('--tint', memory.accent);
  tile.style.setProperty('--wash', memory.wash || memory.accent);
  tile.style.setProperty('--width', memory.size[0]);
  tile.style.setProperty('--height', memory.size[1]);
  tile.style.setProperty('--area', memory.illustration);
  tile.setAttribute('aria-haspopup', 'dialog');
  const label = document.createElement('span');
  label.textContent = memory.title;
  tile.append(sketch(memory), label);
  tile.addEventListener('click', () => {
    active = memory;
    opener = tile;
    savedScroll = window.scrollY;
    book.querySelector('h2').textContent = memory.title;
    book.querySelector('.memory-sketch').replaceChildren(sketch(memory));
    book.querySelector('#memory-intro').textContent = memory.intro || '';
    book.classList.toggle('making', memory.id === 'making');
    const story = book.querySelector('#memory-story');
    if (Array.isArray(memory.story)) {
      story.replaceChildren(...memory.story.map(text => {
        const paragraph = document.createElement('span');
        paragraph.textContent = text;
        return paragraph;
      }));
    } else {
      story.textContent = memory.story || '';
    }
    book.style.setProperty('--wash', memory.wash || memory.accent);
    links.replaceChildren();
    for (const { label, url } of memory.links || []) {
      if (!label || !/^https?:\/\//i.test(url)) continue;
      const link = document.createElement('a');
      link.href = url;
      link.textContent = label;
      links.append(link);
    }
    showPage(0);
    book.showModal();
    if (!motion.matches) playClip();
    book.querySelector('.paper').scrollTop = 0;
  });
  mosaic.append(tile);
}

function showPage(index) {
  const photos = active.photos;
  const collage = active.layout === 'collage' && photos.length > 1 && photos.length <= 4;
  book.querySelector('.album').hidden = !photos.length;
  controls.hidden = collage || photos.length < 2;
  media.classList.toggle('collage', collage);
  media.replaceChildren();
  if (!photos.length) return;

  position = index;
  const number = (index + 1) + ' of ' + photos.length;
  book.querySelector('#count').textContent = number;
  for (const photo of collage ? photos : [photos[index]]) {
    const figure = document.createElement('figure');
    if (photo.type === 'video') {
      figure.append(crochetClip(photo));
    } else {
      figure.append(photoContent(photo, number));
    }
    const text = [photo.caption, photo.date, photo.location].filter(Boolean).join(' · ');
    if (text) {
      const caption = document.createElement('figcaption');
      caption.textContent = text;
      figure.append(caption);
    }
    media.append(figure);
  }
}

function photoContent(photo, number) {
  const image = new Image();
  image.alt = photo.alt;
  image.src = 'assets/personal/' + active.id + '/' + photo.file;
  if (!controls.hidden) image.setAttribute('aria-description', number);
  if (active.id !== 'making') return image;

  const enlarge = document.createElement('button');
  enlarge.type = 'button';
  enlarge.className = 'crochet-photo';
  enlarge.setAttribute('aria-haspopup', 'dialog');
  enlarge.setAttribute('aria-label', 'Enlarge ' + photo.caption.toLowerCase() + ' photo');
  enlarge.append(image);
  enlarge.addEventListener('click', () => expandCrochet(image));
  return enlarge;
}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
motion.addEventListener('change', () => {
  if (motion.matches) media.querySelector('video')?.pause();
});

function playClip() {
  const clip = media.querySelector('video');
  if (book.open && clip) clip.play().catch(() => {
    // The play button remains available if automatic playback is blocked.
  });
}

function crochetClip(item) {
  const wrap = document.createElement('div');
  wrap.className = 'crochet-clip';
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.preload = 'none';
  video.poster = 'assets/personal/making/' + item.poster;
  video.src = 'assets/personal/making/' + item.file;
  video.setAttribute('aria-label', item.alt);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  function update() {
    toggle.setAttribute('aria-label', (video.paused ? 'Play ' : 'Pause ') + item.caption + ' video');
    toggle.classList.toggle('paused', video.paused);
  }
  toggle.onclick = () => video.paused ? playClip() : video.pause();
  video.addEventListener('play', update);
  video.addEventListener('pause', update);
  update();
  wrap.append(video, toggle);
  return wrap;
}

function expandCrochet(image) {
  const resume = !media.querySelector('video')?.paused;
  media.querySelector('video')?.pause();
  const viewer = document.createElement('dialog');
  viewer.className = 'crochet-view';
  viewer.setAttribute('aria-label', image.alt);
  const close = book.querySelector('.dismiss').cloneNode(true);
  close.setAttribute('aria-label', 'Close enlarged photograph');
  close.onclick = () => viewer.close();
  viewer.append(close, image.cloneNode());
  viewer.onclick = event => {
    if (event.target === viewer) viewer.close();
  };
  viewer.onclose = () => {
    viewer.remove();
    if (resume && !motion.matches) playClip();
  };
  document.body.append(viewer);
  viewer.showModal();
}

function stepBy(delta) {
  const total = active.photos.length;
  if (!controls.hidden && total > 1) showPage((position + delta + total) % total);
}
previous.addEventListener('click', () => stepBy(-1));
next.addEventListener('click', () => stepBy(1));
book.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') stepBy(-1);
  if (event.key === 'ArrowRight') stepBy(1);
});
book.addEventListener('click', event => {
  if (event.target === book) book.close();
});
book.addEventListener('close', () => {
  media.querySelector('video')?.pause();
  media.replaceChildren();
  opener.focus({ preventScroll: true });
  window.scrollTo({ top: savedScroll, behavior: 'instant' });
});
