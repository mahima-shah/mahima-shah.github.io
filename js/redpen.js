(() => {
  const root = document.querySelector('.redpen');
  // Local walkthrough of a single review proposal. No document or network access.
  const demo = root.querySelector('#revision-demo');
  const source = demo.querySelector('#original').textContent;
  const proposed = demo.querySelector('#replacement').textContent;
  const documentText = demo.querySelector('#live-clause');
  const status = demo.querySelector('#diff-status');
  const feedback = demo.querySelector('.feedback');
  const history = demo.querySelector('.history span');
  const initial = feedback.textContent;
  const accept = demo.querySelector('#accept');
  const reject = demo.querySelector('#reject');
  const reset = demo.querySelector('[data-reset]');

  function resolve(outcome) {
    const pending = outcome === 'Pending';
    status.textContent = outcome;
    for (const control of demo.querySelectorAll('.actions button')) control.disabled = !pending;
    history.textContent = pending ? 'No decisions yet.' :
      outcome + ' · Payment deadline · ' + new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    if (!pending) reset.focus({preventScroll:true});
  }
  demo.querySelector('#edit-source').onclick = () => {
    documentText.textContent = 'The client will pay each invoice within 14 days.';
    feedback.textContent = 'The document now has a different deadline. Try accepting the earlier proposal.';
  };
  demo.querySelector('#delete-source').onclick = () => {
    documentText.textContent = '[Payment clause deleted]';
    feedback.textContent = 'The clause is missing. Try accepting the pending proposal.';
  };
  accept.onclick = () => {
    if (documentText.textContent !== source) {
      feedback.textContent = 'Original passage not found. Nothing was replaced. The suggestion remains pending.';
      return;
    }
    documentText.textContent = proposed;
    resolve('Accepted');
    feedback.textContent = 'Accepted. The document now specifies 30 days from receipt.';
  };
  reject.onclick = () => {
    resolve('Rejected');
    feedback.textContent = 'Rejected. The document was left unchanged.';
  };
  reset.onclick = () => {
    documentText.textContent = source;
    feedback.textContent = initial;
    resolve('Pending');
  };

  const fill = root.querySelector('#fill-demo');
  const form = fill.querySelector('form');
  const fields = [...form.querySelectorAll('input')];
  const result = fill.querySelector('.feedback');
  const start = result.textContent;
  const updates = fill.querySelector('#updates');
  const examples = {client:'Orchard Press', project:'a book cover', date:'May 14, 2027'};
  const token = key => '{{' + key.toUpperCase() + '}}';
  const previous = new Map(fields.map(field => [field.name, token(field.name)]));

  fill.querySelector('#autofill').onclick = () => {
    let added = 0;
    for (const field of fields) {
      if (field.value.trim()) continue;
      field.value = examples[field.name];
      added++;
    }
    result.textContent = added ? 'Filled ' + added + ' blank ' + (added === 1 ? 'field' : 'fields') +
      '. Existing entries were kept. Apply to update the document.' : 'No empty fields. All entries were kept.';
  };
  function render(key, value) {
    for (const mark of fill.querySelectorAll('[data-field="' + key + '"]')) mark.textContent = value;
    previous.set(key, value);
  }
  form.onsubmit = event => {
    event.preventDefault();
    updates.replaceChildren();
    for (const field of fields) {
      const key = field.name;
      const before = previous.get(key);
      const after = field.value.trim() || token(key);
      if (after === before) continue;
      render(key, after);
      const line = document.createElement('div');
      line.textContent = before + ' → ' + after;
      updates.append(line);
    }
    const count = updates.childElementCount;
    result.textContent = count ? 'Updated ' + count + ' of 3 fields. ' + (3-count) + ' unchanged.' :
      'No changes to apply. Enter a new value or autofill the blanks.';
  };
  fill.querySelector('[data-reset]').onclick = () => {
    form.reset();
    for (const field of fields) render(field.name, token(field.name));
    updates.replaceChildren();
    result.textContent = start;
  };
})();
