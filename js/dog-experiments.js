(() => {
  const get = selector => document.querySelector(selector);
  function choices(id, show) {
    const buttons = [...document.querySelectorAll('#' + id + ' .options button')];
    function select(index) {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
      show(index, buttons[index]);
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
    select(buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true'));
  }

  choices('normalize', (i, button) => {
    const [value, mean, deviation] = [[190, 130, 40], [145, 120, 50], [80, 110, 40]][i];
    get('.pixel div').innerHTML = '<strong>' + button.textContent + ' channel</strong>(' +
      value + ' − ' + mean + ') ÷ ' + deviation + ' = ' + ((value - mean) / deviation).toFixed(2);
  });

  const stages = [
    ['3 × 64 × 64', 3, 64, 'The input has three color channels and no learned weights.'],
    ['16 × 32 × 32', 16, 32, '16 filters read all three channels. Including biases, this layer learns 1,216 parameters.'],
    ['16 × 16 × 16', 16, 16, 'Pooling halves each spatial dimension without changing the channel count or learning weights.'],
    ['64 × 8 × 8', 64, 8, 'Each filter now combines 16 channels. This layer learns 25,664 parameters.'],
    ['64 × 4 × 4', 64, 4, 'The second pooling step reduces each feature map to 16 positions.'],
    ['8 × 2 × 2', 8, 2, 'Eight filters combine the 64 channels into compact maps using 12,808 parameters.'],
    ['32 features', 1, 32, 'Flattening rearranges eight maps of four values each into one vector.'],
    ['2 outputs', 1, 2, 'Each class gets 32 weights and one bias. These 66 parameters form the classification head.']
  ];
  choices('architecture', i => {
    const [shape, channels, size, note] = stages[i];
    const planes = get('.planes');
    planes.style.setProperty('--size', (36 + Math.sqrt(size) * 11) + 'px');
    planes.classList.toggle('vector', i >= 6);
    planes.style.setProperty('--cells', size);
    // Compress depth for visibility. Labels give the exact channel count.
    planes.replaceChildren(...Array.from({length: Math.min(channels, 10)}, (_, j) => {
      const layer = document.createElement('i');
      layer.style.transform = 'translate(' + j * 5 + 'px,' + -j * 3 + 'px)';
      return layer;
    }));
    get('.tensor [aria-live]').innerHTML = '<strong>' + shape + '</strong>' + note;
  });
  choices('curves', i => {
    const patience = i ? 10 : 5;
    const image = get('#curves img');
    image.src = 'assets/projects/dog-breed-classification/cnn_training_plot_patience=' + patience + '.png';
    image.alt = 'Baseline accuracy, loss and AUROC with patience ' + patience;
    get('#curves p').textContent = i
      ? 'Training stopped at epoch 22. The extra five epochs left the minimum validation loss near 0.0740 at epoch 12. I saw little benefit from waiting longer.'
      : 'Training stopped at epoch 17. The minimum validation loss was about 0.0740 near epoch 12, five epochs before stopping.';
  });

  // Rows are true labels and columns are predictions, in the archived matrix order.
  const matrix = [
    [78,6,8,6,14,15,9,14], [5,28,8,20,23,14,15,37],
    [31,12,31,8,14,12,15,27], [13,19,2,73,16,6,7,14],
    [19,20,6,10,72,6,9,8], [47,19,10,14,21,14,10,15],
    [19,18,8,22,25,6,39,13], [6,20,10,8,8,4,6,88]
  ];
  const breeds = [...document.querySelectorAll('#breeds button')];
  const names = breeds.map(button => button.textContent);
  matrix.forEach((row, i) => {
    const rate = row[i] / row.reduce((a,b) => a + b);
    breeds[i].style.setProperty('--rate', rate * 100 + '%');
    breeds[i].innerHTML += '<span>' + (rate * 100).toFixed(1) + '%</span>';
  });
  choices('breeds', i => {
    const row = matrix[i];
    const top = Math.max(...row.filter((_, j) => j !== i));
    get('#breeds p').textContent = names[i] + ' · ' + row[i] + ' of 150 correct. Most often mistaken for ' + names[row.indexOf(top)] + ' (' + top + ').';
  });

  // Historical AUROC at minimum validation loss, in train / validation / test order.
  const runs = [
    ['All frozen', .9018, .9332, .8264, 'Only the 66 head parameters changed. This run had the lowest validation score and highest test score in the transfer comparison.'],
    ['First two frozen', 1, .9918, .7512, 'Updating the final convolution raised validation AUROC but gave the lowest test AUROC among these five runs.'],
    ['First frozen', 1, .9979, .7680, 'Two convolutional layers adapted. Validation AUROC nearly matched training, while test AUROC remained below fully frozen transfer.'],
    ['None frozen', .9999, .9973, .7628, 'All layers adapted from the pretrained starting point. Test AUROC ended just 0.0004 below the baseline.'],
    ['Baseline CNN', 1, .9980, .7632, 'All weights started from scratch. Validation AUROC was highest here, but its advantage disappeared on test images.'],
    ['Vision Transformer', .9922, .9826, .6888]
  ];
  const bar = (value, type, prefix = '') => '<span class="bar ' + type + '" style="--rate:' + value * 100 + '%">' + prefix + value.toFixed(4) + '</span>';
  choices('freeze', i => {
    get('.layers').innerHTML = ['Conv 1','Conv 2','Conv 3','Head'].map((label,j) => {
      const frozen = j < 3 - i;
      return '<div class="' + (frozen ? 'fixed' : '') + '">' + label + '<strong>' + (frozen ? 'Frozen' : 'Trainable') + '</strong></div>';
    }).join('');
    const run = runs[i];
    get('#freeze .scores').innerHTML = ['Train','Validation','Test'].map((label,j) =>
      '<div>' + label + bar(run[j+1], 's' + j) + '</div>').join('') + '<p>' + run[4] + '</p>';
  });
  for (const chart of document.querySelectorAll('.results')) {
    const short = chart.closest('#summary');
    chart.innerHTML = '<table><caption>Binary AUROC · Minimum validation loss unless marked</caption>' +
      '<thead><tr><th>Model</th><th>Train</th><th>Validation</th><th>Test</th></tr></thead><tbody>' +
      (short ? [4,0,5] : [4,3,2,1,0,5]).map(i => {
        const [name,train,val,test] = runs[i];
        return '<tr><th scope="row">' + name + '</th><td>' + train.toFixed(4) + '</td><td>' +
          bar(val,'s1') + '</td><td>' + bar(test,'s2') + '</td></tr>';
      }).join('') + (short ? '' :
        '<tr><th scope="row">Challenge CNN · Epoch 36</th><td>—</td><td>' + bar(.9893,'s1') + '</td><td>—</td></tr>' +
        '<tr><th scope="row">Challenge CNN · Around epoch 45</th><td>—</td><td>—</td><td>' +
        bar(.8824,'s2','≈') + '</td></tr>') +
      '</tbody></table>' + (short ? '' : '<small>Test refers to the labeled split. Dashes indicate unavailable values. Epoch 45 was a later observation.</small>');
  }

  const slider = get('#position');
  function locate() {
    const index = slider.valueAsNumber - 1;
    const row = Math.floor(index / 16);
    const column = index % 16;
    get('#patch i').style.transform = 'translate(' + column * 100 + '%, ' + row * 100 + '%)';
    get('#patch output').value = index + 1;
    get('.sequence span').textContent = index > 1 ? '…' : 'CLS';
    get('#coords').textContent = 'Row ' + (row+1) + ', column ' + (column+1) + ' · Token ' + (index+2) + ' including CLS';
    const start = Math.min(253, Math.max(0, index - 1));
    document.querySelectorAll('.sequence b').forEach((el,j) => {
      el.textContent = start+j+1;
      el.classList.toggle('current', start+j === index);
    });
  }
  slider.addEventListener('input', locate);
  locate();
  choices('augment', i => {
    get('.pair > div:last-child .frame').dataset.effect = ['flip','crop','light','erase'][i];
    get('#augment p').textContent = [
      'I flipped images horizontally half the time so the direction a dog faced was less useful as a shortcut.',
      'I resized a random crop back to 64 × 64 to vary framing and position.',
      'I varied brightness and contrast to expose the network to small differences in lighting.',
      'With a 15% probability I masked a small region so the model sometimes had to rely on other visual cues.'
    ][i];
  });
  const chartDialog = document.querySelector('.dogs dialog');
  const chartView = chartDialog.querySelector('.chart-view');
  const chartScale = chartDialog.querySelector('.scale');
  function sizeChart(actual) {
    chartView.classList.toggle('actual', actual);
    chartScale.textContent = actual ? 'Fit figure' : 'Actual size';
    chartView.scrollTo(0, 0);
  }
  chartScale.addEventListener('click', () => {
    sizeChart(!chartView.classList.contains('actual'));
    chartView.focus();
  });
  for (const button of document.querySelectorAll('.dogs .expand')) {
    button.setAttribute('aria-haspopup', 'dialog');
    button.title = 'Expand figure';
    button.addEventListener('click', () => {
      const image = button.firstElementChild;
      chartDialog.querySelector('img').replaceWith(image.cloneNode());
      sizeChart(false);
      chartDialog.showModal();
    });
  }
  chartDialog.querySelector('.close').addEventListener('click', () => chartDialog.close());
})();
