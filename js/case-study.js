const study = document.querySelector('.case-study');
const modes = study.querySelector('.reading-modes');
const buttons = modes.querySelectorAll('button');
const index = study.querySelector('.case-index');
const picker = study.querySelector('.case-sidebar select');
let article;
let chapters;

function setMode(selected) {
  if (selected === article) return;
  article = selected;
  for (const button of buttons) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden = panel !== article;
    button.setAttribute('aria-pressed', panel === article);
  }

  // Both navigation variants use the visible article's actual section order.
  chapters = [...article.querySelectorAll(':scope > section')];
  index.replaceChildren();
  const prompt = new Option('On this page', '');
  prompt.disabled = true;
  picker.replaceChildren(prompt);
  for (const section of chapters) {
    const label = section.dataset.label || section.querySelector('h2').textContent;
    const link = document.createElement('a');
    link.href = '#' + section.id;
    link.textContent = label;
    index.append(link);
    picker.add(new Option(label, section.id));
  }
  index.firstElementChild.setAttribute('aria-current', 'location');
  picker.value = chapters[0].id;
}

function indicateChapter() {
  // Match the browser's anchor offset, allowing for fractional scroll positions.
  const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) +
    parseFloat(getComputedStyle(chapters[0]).scrollMarginTop) + 2;
  let current = chapters.findLastIndex(section => section.getBoundingClientRect().top <= line);
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  if (atEnd && current >= 0) {
    // Several short sections can share the same last possible scroll position.
    const requested = chapters.findIndex(section => '#' + section.id === location.hash);
    current = requested >= current && requested >= 0 ? requested : chapters.length - 1;
  }
  const link = index.children[Math.max(current, 0)];
  picker.value = modes.getBoundingClientRect().top > line ? '' : chapters[Math.max(current, 0)].id;
  if (link.hasAttribute('aria-current')) return;
  index.querySelector('[aria-current]')?.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'location');
  const box = link.getBoundingClientRect();
  const frame = index.getBoundingClientRect();
  if (box.top < frame.top || box.bottom > frame.bottom) index.scrollTop += box.top - frame.top;
}

function followFragment() {
  const target = document.getElementById(location.hash.slice(1));
  const reading = target?.closest('.case-study article');
  if (reading) {
    setMode(reading);
    const panel = target.closest('.exp-panel');
    if (panel) selectWorkflow(study.querySelector('[aria-controls="' + panel.id + '"]'));
    const start = target === reading ? modes : target;
    start.scrollIntoView({ behavior: 'instant' });
    if (chapters.includes(target)) target.focus({ preventScroll: true });
  }
  indicateChapter();
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    // Keep native focus and scroll position. Only explicit links navigate.
    setMode(document.getElementById(button.getAttribute('aria-controls')));
  });
}
picker.addEventListener('change', () => {
  const hash = '#' + picker.value;
  if (location.hash === hash) followFragment();
  else location.hash = hash;
});
window.addEventListener('scroll', indicateChapter, { passive: true });
window.addEventListener('resize', indicateChapter);

function selectWorkflow(button) {
  const group = button.closest('.exp-block');
  for (const choice of group.querySelectorAll('.exp-tab')) {
    const selected = choice === button;
    choice.classList.toggle('active', selected);
    choice.setAttribute('aria-pressed', selected);
    document.getElementById(choice.getAttribute('aria-controls')).hidden = !selected;
  }
}
// Each comparison owns its selection, even when another group is changed.
for (const group of study.querySelectorAll('.exp-block')) {
  const choices = group.querySelectorAll('.exp-tab');
  for (const choice of choices) choice.addEventListener('click', () => selectWorkflow(choice));
  selectWorkflow(group.querySelector('.exp-tab.active') || choices[0]);
}
setMode(study.querySelector('#summary'));
window.addEventListener('hashchange', followFragment);
followFragment();
