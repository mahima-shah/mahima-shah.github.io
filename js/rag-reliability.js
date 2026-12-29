// Empirical cluster frequencies, as in the prototype's entropy.py.
function clusterEntropy(sizes) {
  const n = sizes.reduce((a, b) => a + b, 0);
  const shares = sizes.map(size => size / n);
  const raw = shares.reduce((h, p) => h - p * Math.log(p), 0);
  return { n, shares, raw, normalized: n <= 1 ? 0 : Math.min(1, Math.max(0, raw / Math.log(n))) };
}

function responseRoute(score, audit = {}) {
  if (audit.material_contradiction || audit.jurisdiction_variance ||
      audit.unsupported_claim_risk || score > .50) return 'Recover';
  return score > .20 ? 'Qualify' : 'Proceed';
}

(() => {
  const root = document.querySelector('.rag');
  const presets = [
    ['Complete agreement', [5]],
    ['Minor disagreement', [4, 1]],
    ['Competing conclusions', [3, 2]],
    ['Fragmented conclusions', [2, 2, 1]],
    ['Complete disagreement', [1, 1, 1, 1, 1]]
  ];
  const groups = [
    ['10 a.m.', 'The library opens at 10 a.m.', 'Opening time is ten in the morning.',
      'Visitors can enter from 10 a.m.', 'Doors open at ten in the morning.', 'Saturday hours begin at 10 a.m.'],
    ['Noon', 'The library opens at noon.', 'Doors open at 12 p.m.'],
    ['9 a.m.', 'Visitors can enter at 9 a.m.'],
    ['11 a.m.', 'The library opens at 11 a.m.'],
    ['1 p.m.', 'Saturday hours begin at 1 p.m.']
  ];
  const demos = root.querySelectorAll('.experiment');
  const initial = 2;
  let selected = initial;
  let flagged = true;
  root.querySelector('#hero-score').textContent = clusterEntropy(presets[initial][1]).normalized.toFixed(4);

  function bindChoices(container, choose) {
    const options = [...container.querySelectorAll('button')];
    options.forEach((button, i) => {
      button.onclick = () => choose(i);
      button.onkeydown = event => {
        const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!delta) return;
        event.preventDefault();
        const next = options[(i + delta + options.length) % options.length];
        next.focus({ preventScroll: true });
        next.click();
      };
    });
  }
  function mark(container, current) {
    container.querySelectorAll('button').forEach((button, i) =>
      button.setAttribute('aria-pressed', i === current));
  }
  function choose(i) {
    selected = i;
    flagged = i !== 0;
    render();
  }
  function render() {
    const [name, sizes] = presets[selected];
    const { n, shares, raw, normalized } = clusterEntropy(sizes);
    const scoreOnly = responseRoute(normalized);
    const route = responseRoute(normalized, {
      material_contradiction: flagged && sizes.length > 1,
      unsupported_claim_risk: flagged && sizes.length === 1
    });
    const rows = sizes.map((size, i) => {
      const [meaning, ...sentences] = groups[i];
      const lines = sentences.slice(0, size).map(line => '<li>' + line + '</li>').join('');
      return `<div class="tone${i}"><ul>${lines}</ul>
        <div><b>${meaning}</b><span>${size}/${n} = ${shares[i].toFixed(1)}</span></div></div>`;
    }).join('');
    const reason = flagged ? (sizes.length > 1 ? 'Conflicting opening times trigger recovery.' :
      'An unsupported claim overrides agreement.') : 'No audit flags applied. Only the score sets the route.';
    for (const demo of demos) {
      mark(demo.querySelector('.choices'), selected);
      demo.querySelector('.groups').innerHTML = rows;
      demo.querySelector('.distribution').innerHTML = sizes.map((size, i) =>
        '<span class="tone' + i + '" style="flex:' + size + '">' + (shares[i] * 100) + '%</span>').join('');
      demo.querySelector('.calculation').innerHTML = `
        <div><small>Raw entropy</small><b>${raw.toFixed(4)}</b></div>
        <div><small>Normalized · H / ln(${n})</small><b>${normalized.toFixed(4)}</b></div>
        <div><small>Score alone</small><b>${scoreOnly}</b></div>`;
      demo.querySelector('input').checked = flagged;
      demo.querySelector('label span').textContent = sizes.length > 1 ?
        'Flag material contradiction' : 'Simulate an unsupported claim';
      demo.querySelector('.decision').innerHTML = '<b>' + route + '</b> ' + reason;
      demo.querySelector('[role=status]').textContent =
        name + ', cluster sizes ' + sizes.join(', ') + '. Normalized entropy ' + normalized.toFixed(4) +
        '. Score alone: ' + scoreOnly + '. Final route: ' + route + '.';
    }
    for (const branch of root.querySelectorAll('.routing h3')) {
      branch.parentElement.classList.toggle('current', branch.textContent === route);
    }
  }

  for (const demo of demos) {
    demo.innerHTML = `
      <small>Portfolio demonstration · fictional Saturday opening times</small>
      <div class="choices" role="group" aria-label="Answer distribution">
        ${presets.map(([name, sizes]) => '<button>' + name + '<span>' + sizes.join(' · ') + '</span></button>').join('')}
      </div>
      <div class="legend"><span>Five sampled answers</span><span>Meaning · pᵢ</span></div>
      <div class="groups"></div>
      <div class="distribution"></div>
      <div class="calculation"></div>
      <div class="audit"><label><input type="checkbox"><span></span></label><button>Reset</button></div>
      <div class="decision"></div>
      <span class="sr" role="status"></span>`;
    bindChoices(demo.querySelector('.choices'), choose);
    demo.querySelector('input').onchange = event => { flagged = event.target.checked; render(); };
    demo.querySelector('.audit button').onclick = () => choose(initial);
  }
  render();

  const temp = root.querySelector('.temperature');
  function setup(sweep) {
    mark(temp.querySelector('.choices'), sweep);
    const values = sweep ? [0, .3, .6, .9] : Array(5).fill(.7);
    temp.querySelector('.samples').innerHTML = values.map(t =>
      '<span>' + t.toFixed(1) + '</span>').join('');
    temp.querySelector('.purpose').textContent = sweep ?
      'One answer per setting. Compare conclusions across temperatures and flag material changes.' :
      'Five answers at 0.7. Group repeated meanings and use their frequencies to calculate entropy.';
  }
  bindChoices(temp.querySelector('.choices'), setup);
  setup(0);

  const dialog = root.querySelector('dialog');
  const image = dialog.querySelector('img');
  root.querySelector('.zoom').onclick = () => {
    image.src = root.querySelector('.zoom img').src;
    image.classList.remove('actual');
    dialog.showModal();
    dialog.querySelector('div').scrollTo(0, 0);
  };
  dialog.querySelector('.enlarge').onclick = () => image.classList.toggle('actual');
  dialog.onclick = event => {
    if (event.target === dialog || event.target.matches('.close')) dialog.close();
  };
})();
