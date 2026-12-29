// Filenames are relative to assets/creative/<slug>/.
// Episodes use title, description, audio and optional cover and transcript.
// Prints use title, image and descriptive alt text, plus an optional caption.
const page = document.querySelector('[data-collection]');
const project = projects.find(item => item.slug === page.dataset.collection);

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

if (project) {
  const folder = 'assets/creative/' + project.slug + '/';
  const items = project.episodes || project.prints;
  page.querySelector('header').append(element('p', project.summary));
  const meta = element('dl', '');
  meta.className = 'case-meta';
  const disciplines = element('div', '');
  disciplines.append(element('dt', 'Disciplines'), element('dd', project.tags.join(' · ')));
  meta.append(disciplines);
  page.append(meta);
  if (!items.length) {
    const cover = element('div', project.title);
    cover.className = 'case-hero type-cover';
    cover.setAttribute('aria-hidden', 'true');
    page.append(cover);
  }
  if (project.inProgress && !items.length) {
    page.append(element('small', project.episodes
      ? 'In progress — episodes will appear here.'
      : 'In progress — posters will appear here.'));
  }

  const gallery = document.createElement('div');
  gallery.className = project.episodes ? 'episodes' : 'prints';
  for (const item of items) {
    if (project.episodes) {
      const episode = document.createElement('article');
      if (item.cover) {
        const cover = new Image();
        cover.src = folder + item.cover;
        cover.alt = '';
        episode.append(cover);
      }
      const details = document.createElement('div');
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.src = folder + item.audio;
      audio.setAttribute('aria-label', item.title);
      details.append(element('h2', item.title), element('p', item.description), audio);
      if (item.transcript) {
        const transcript = element('a', 'Transcript');
        transcript.href = folder + item.transcript;
        details.append(transcript);
      }
      episode.append(details);
      gallery.append(episode);
    } else {
      const figure = document.createElement('figure');
      const link = document.createElement('a');
      const image = new Image();
      image.loading = 'lazy';
      image.alt = item.alt;
      image.src = folder + item.image;
      link.className = 'artwork';
      link.dataset.caption = [item.title, item.caption].filter(Boolean).join(' — ');
      link.href = image.src;
      link.append(image);
      figure.append(link);
      if (item.title || item.caption) {
        const caption = element('figcaption', item.title || '');
        if (item.caption) caption.append(element('span', item.caption));
        figure.append(caption);
      }
      gallery.append(figure);
    }
  }
  if (items.length) page.append(gallery);
} else {
  page.querySelector('h1').textContent = 'Collection unavailable';
}
