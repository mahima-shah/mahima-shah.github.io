const designPath = 'assets/creative/graphic-design/';
const publications = [{
  id: 'umma', title: 'Exploring UMMA', form: 'Editorial design', materials: 'Adobe InDesign',
  cover: designPath + 'umma0.webp', ratio: 880 / 1360,
  subtitle: 'A magazine about the University of Michigan Museum of Art.',
  description: [
    'I’ve always enjoyed putting information together visually. InDesign introduced me to the more structured side of that process.',
    'I used a grid to line up photographs and columns of type. With the magazine open, I could see how a photograph on one page changed the balance of the page beside it.',
    'I also researched April Greiman and John Maeda. Greiman experimented with digital imagery in print, while Maeda used code to make graphic forms respond to a viewer.'
  ],
  pages: ['Front cover', 'A Rich History of Art and Education', 'A Cultural Hub', 'April Greiman',
    'Artworks by Greiman', 'John Maeda', 'Artworks by Maeda', 'Visitor information, back cover']
    .map((alt, i) => ({alt, src: designPath + 'umma' + i + '.webp'}))
}];

(() => {
  const viewer = document.querySelector('#viewer');
  const pane = viewer.querySelector('div');
  const image = pane.querySelector('img');
  const [minus, plus, close] = viewer.querySelectorAll('button');
  let scale;
  function zoom(level) {
    const factor = level / scale;
    const x = (pane.scrollLeft + pane.clientWidth / 2) * factor;
    const y = (pane.scrollTop + pane.clientHeight / 2) * factor;
    scale = level;
    image.style.width = scale * 100 + '%';
    pane.scrollTo(x - pane.clientWidth / 2, y - pane.clientHeight / 2);
    minus.disabled = scale <= 1;
    plus.disabled = scale >= 4;
  }
  minus.onclick = () => zoom(scale - .5);
  plus.onclick = () => zoom(scale + .5);
  close.onclick = () => viewer.close();
  viewer.onclick = e => {
    const rect = viewer.getBoundingClientRect();
    if (e.target === viewer && (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom)) viewer.close();
  };
  document.querySelectorAll('.inspect,[data-view]').forEach(button => {
    const figure = button.closest('figure');
    const source = figure.querySelector('img');
    const scroll = figure.querySelector('.scroll');
    button.setAttribute('aria-haspopup', 'dialog');
    button.onclick = () => {
      viewer.querySelector('h2').textContent = figure.closest('section').querySelector('h2').textContent;
      image.src = source.src;
      image.alt = source.alt;
      viewer.showModal();
      scale = 1;
      zoom(1);
      pane.scrollTo(0, scroll ? scroll.scrollTop * pane.clientWidth / scroll.clientWidth : 0);
    };
  });

  const choices = document.querySelectorAll('.choices button');
  const poster = document.querySelector('#a-light-home img');
  const notes = [
    document.querySelector('#note').textContent,
    'The doorway fills most of the poster. Its yellow light frames two figures, and the words “Be the Light That Leads Someone Home” sit low on the right, opposite the flashlight.',
    'I moved the request to donate to the top and enlarged the lettering. The beam of the flashlight now forms the house itself. The darker purple background makes its outline easier to follow.',
    'I brought back the original headline and kept the house-shaped beam. The smaller illustration leaves room for a QR code and a row of icons showing what people can give.'
  ];
  choices.forEach((button, i) => {
    button.onclick = () => {
      choices.forEach(item => item.setAttribute('aria-pressed', item === button));
      poster.src = designPath + 'home' + i + '.webp';
      poster.alt = 'A Light Home — ' + button.textContent;
      document.querySelector('#note').textContent = notes[i];
    };
  });

  // The original GIF has zero-delay frames. Use a 100 ms display interval.
  const still = document.querySelector('#still');
  const scrub = document.querySelector('.playback input');
  const play = document.querySelector('#play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = [];
  let visible = false, playing = !reduced.matches, timer;
  function frame(n) {
    if (!frames[n]) {
      frames[n] = new Image();
      frames[n].src = designPath + 'motion/' + n + '.webp';
    }
    return frames[n];
  }
  function show(n) {
    scrub.value = n;
    still.src = frame(n).src;
    frame((n + 1) % 107);
  }
  function update() {
    clearInterval(timer);
    play.textContent = playing ? 'Pause' : 'Play';
    if (playing && visible && !document.hidden) {
      timer = setInterval(() => {
        const next = (+scrub.value + 1) % 107;
        if (frame(next).complete) show(next);
      }, 100);
    }
  }
  let firstView = true;
  play.onclick = () => { playing = !playing; update(); };
  document.querySelector('#replay').onclick = () => { show(0); playing = true; update(); };
  scrub.oninput = () => { playing = false; show(+scrub.value); update(); };
  reduced.onchange = () => { if (reduced.matches) { playing = false; update(); } };
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && firstView) {
      if (playing) show(0);
      firstView = false;
    }
    update();
  }).observe(still);
})();
