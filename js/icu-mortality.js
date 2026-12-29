// Switch between fixed examples. No patient records or scores are loaded.
function choices(selector, render) {
  const buttons = document.querySelectorAll(selector);
  function select(selected) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === selected));
    render(selected);
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  select([...buttons].findIndex(button => button.getAttribute('aria-pressed') === 'true'));
}

const examples = [
  [[60, 70, null, 80, 90], 'The maximum keeps the last reading. Compare it with the falling series.'],
  [[90, 80, null, 70, 60], 'Reversing the readings changes the trend but leaves the feature unchanged.'],
  [[60, 70, 140, 80, 90], 'One unusually high reading replaces the previous maximum. The feature cannot show whether the spike persisted.'],
  [[null, null, null, null, null], 'With no observed maximum, the column mean supplies the value. The initial model cannot distinguish this from a measured maximum of 80.']
];

choices('#extract button', i => {
  const [values, explanation] = examples[i];
  const observed = values.filter(value => value !== null);
  const maximum = observed.length ? Math.max(...observed) : null;
  const filled = maximum ?? 80;
  const stages = [maximum ?? 'Missing', filled, ((filled - 40) / 100).toFixed(2)];
  document.querySelectorAll('.steps dd').forEach((el, j) => el.textContent = stages[j]);
  document.querySelector('#series').replaceChildren(...values.map(value => {
    const column = document.createElement('div');
    column.textContent = value ?? '—';
    column.setAttribute('aria-label', value === null ? 'Missing' : String(value));
    const bar = document.createElement('span');
    bar.style.height = (value ?? 0) / 140 * 8 + 'rem';
    column.classList.toggle('peak', maximum !== null && value === maximum);
    column.append(bar);
    return column;
  }));
  document.querySelector('#interpret').textContent = explanation;
});

// The table is the source of truth for both the formulas and their highlights.
const counts = [...document.querySelectorAll('#matrix td button')].map(button =>
  Number(button.firstChild.textContent.replaceAll(',', '')));
const [tn, fp, fn, tp] = counts;
const explanations = [
  'These survivors were classified correctly. True negatives contribute to accuracy, but precision, recall and F1 exclude them.',
  'The model predicted death for these survivors. False positives reduce precision and F1.',
  'The model predicted survival for these deaths. False negatives reduce recall and F1.',
  'The model identified these deaths. True positives count toward precision, recall, F1 and accuracy.'
];
choices('#matrix td button', selected => {
  document.querySelector('#detail').textContent = explanations[selected];
  const term = i => {
    const label = counts[i].toLocaleString('en-US');
    return i === selected ? '<mark>' + label + '</mark>' : label;
  };
  const rows = [
    ['Precision', term(3) + ' / (' + term(3) + ' + ' + term(1) + ')', tp / (tp + fp)],
    ['Recall', term(3) + ' / (' + term(3) + ' + ' + term(2) + ')', tp / (tp + fn)],
    ['F1', '2 × ' + term(3) + ' / (2 × ' + term(3) + ' + ' + term(1) + ' + ' + term(2) + ')', 2 * tp / (2 * tp + fp + fn)],
    ['Accuracy', '(' + term(0) + ' + ' + term(3) + ') / 10,000', (tn + tp) / (tn + fp + fn + tp)]
  ];
  document.querySelector('#calculations').innerHTML = rows.map(([name, formula, score]) =>
    '<div><dt>' + name + '</dt><dd>' + formula + ' = <b>' + score.toFixed(4) + '</b></dd></div>'
  ).join('');
});

const chartDialog = document.querySelector('.icu dialog');
const chartView = chartDialog.querySelector('.chart-view');
const chartScale = chartDialog.querySelector('.scale');
function sizeChart(actual) {
  chartView.classList.toggle('actual', actual);
  chartScale.textContent = actual ? 'Fit chart' : 'Actual size';
  chartView.scrollTo(0, 0);
}
chartScale.addEventListener('click', () => {
  sizeChart(!chartView.classList.contains('actual'));
  chartView.focus();
});
for (const button of document.querySelectorAll('.icu .expand')) {
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', 'Expand chart. ' + button.firstElementChild.alt);
  button.addEventListener('click', () => {
    const image = button.firstElementChild;
    chartDialog.querySelector('img').replaceWith(image.cloneNode());
    sizeChart(false);
    chartDialog.showModal();
  });
}
chartDialog.querySelector('.close').addEventListener('click', () => chartDialog.close());
