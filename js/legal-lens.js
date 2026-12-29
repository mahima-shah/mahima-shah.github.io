(() => {
  const root = document.querySelector('.legal-lens');
  const screens = {
    home: ['Discover', 'Scan the latest updates', 'The feed pairs a headline with its category and date. Readers can bookmark a story from the card without interrupting their scan.', 'News feed with filters, headlines and bookmark controls'],
    category: ['Filter', 'Narrow the feed', 'I kept topics and courts on separate rows. Here, selecting Corporate brings board meetings and voting rules into view.', 'Corporate filter selected above two company stories'],
    search: ['Search', 'See why a result matched', 'A highlight shows where Willowmere appears in each headline or snippet. This makes it easier to distinguish articles about the same place.', 'Search results highlighting Willowmere in yellow'],
    reader: ['Read', 'Focus on one story', 'The full-height reader gives the headline and summary space. The bookmark action stays within reach at the top.', 'Full-height article about a fictional notice rule'],
    sources: ['Sources', 'Check the reporting', 'Scrolling past the summary reveals the named source. The original app links to the publisher. External navigation was disabled in recovery.', 'Source attribution below the fictional notice summary'],
    saved: ['Saved', 'Return to a story', 'The Saved screen uses the same card layout and category filters as Home. The filled bookmarks identify the two articles saved during recovery.', 'Two bookmarked articles in the Saved screen'],
    'reader-mode': ['Reader mode', 'Start in the reader', 'Reader mode puts the full article beneath the feed filters. Readers can move directly between articles instead of opening each card.', 'Reader mode with the feed filters above an article'],
    preferences: ['Topics', 'Choosing topics and sources', 'The controls respond to selections, but these choices live only in the profile screen. They don’t change feed ranking or persist when the screen closes.', 'Expanded topic, court and source preferences in a synthetic account'],
    dark: ['Dark mode', 'Reading in a dark theme', 'The switch changes the interface palette, including the header and navigation. It resets when the app reloads.', 'Dark feed with selected bookmarks']
  };

  function select(container, change) {
    const options = [...container.querySelectorAll('button')];
    options.forEach((button, i) => {
      button.onclick = () => {
        options.forEach(option => option.setAttribute('aria-pressed', option === button));
        change(i);
      };
      button.onkeydown = event => {
        const delta = {ArrowLeft: -1, ArrowRight: 1}[event.key];
        if (!delta) return;
        event.preventDefault();
        const next = options[(i + delta + options.length) % options.length];
        next.focus({preventScroll:true});
        next.click();
      };
    });
    options[0].click();
  }

  for (const explorer of root.querySelectorAll('.explorer')) {
    const names = explorer.dataset.screens.split(' ');
    explorer.innerHTML = `
      <div class="choices" role="group" aria-label="Choose a recovered screen">
        ${names.map(name => '<button>' + screens[name][0] + '</button>').join('')}
      </div>
      <button class="zoom"><img width="780" height="1688" alt=""></button>
      <div class="explain" aria-live="polite"><h3></h3><p></p><small>Recovered interface · Fictional data</small></div>`;
    select(explorer.querySelector('.choices'), i => {
      const name = names[i];
      const [,heading,description,alt] = screens[name];
      const image = explorer.querySelector('img');
      image.src = 'assets/projects/legal-lens/' + name + '.webp';
      image.alt = alt;
      explorer.querySelector('.zoom').setAttribute('aria-label', 'Expand ' + alt);
      explorer.querySelector('h3').textContent = heading;
      explorer.querySelector('p').textContent = description;
    });
  }

  const source = 'Willowmere’s town office used to send paper notices to every household affected by a public hearing. In March, the council began posting notices on a community website instead. Residents who requested a printed copy could still pick one up at the town office. The website listed the date, place and subject of each hearing.\n\nThe Willowmere High Court heard a request from a neighborhood association to examine the new practice. The association said residents without home internet could miss a notice unless they already knew to ask for it. The council said it had posted the notices on time and made paper copies available.\n\nThe panel asked the council for the dates of its postings and the steps taken to reach households without internet access. The association may submit examples of missed notices. The panel left the existing procedure in place while it reviews those records. It did not decide whether online publication alone was sufficient.';
  const summary = 'The Willowmere High Court asked the town council to explain how it notified residents without internet access about public hearings. A neighborhood association challenged the switch from mailed notices to online publication. The panel has yet to decide whether posting a notice online is sufficient. The council said it posted notices on time and offered printed copies at the town office. The association said residents might only learn of a hearing if they already knew to request a copy. The court requested posting dates and details of outreach to households without internet access. The existing procedure remains in place during the review.';
  function shorten(text) {
    const words = text.trim().split(/\s+/);
    if (words.length <= 60) return text;
    const excerpt = words.slice(0, 60).join(' ');
    const end = excerpt.search(/[.!?][^.!?]*$/);
    return end === -1 ? excerpt + '…' : excerpt.slice(0, end + 1);
  }
  const example = root.querySelector('.example');
  const passage = example.querySelector('.passage');
  const variants = [source, summary, shorten(summary)];
  // Layer the three versions to reserve the same space across selections.
  const versions = variants.map(text => {
    const panel = document.createElement('div');
    panel.textContent = text;
    const count = document.createElement('small');
    count.textContent = text.split(/\s+/).length + ' words';
    const observer = new ResizeObserver(() => {
      if (!panel.clientHeight) return;
      const scrollable = panel.scrollHeight > panel.clientHeight;
      panel.tabIndex = scrollable ? 0 : -1;
      count.textContent = text.split(/\s+/).length + ' words' + (scrollable ? ' · Scroll to read more' : '');
    });
    observer.observe(panel);
    panel.prepend(count);
    passage.append(panel);
    return panel;
  });
  select(example.querySelector('.choices'), i => {
    versions.forEach((panel, j) => {
      panel.style.visibility = i === j ? "visible" : "hidden";
      panel.scrollTop = 0;
    });
  });

  const batch = root.querySelector('.batch');
  const shelves = [...batch.querySelectorAll('.shelf div')];
  const advance = batch.querySelector('.advance');
  const recent = 15, older = 3, pending = 3;
  let loaded = 3;
  function draw(message) {
    const total = recent + older;
    batch.querySelector('.progress b').textContent = loaded + ' / ' + total;
    [recent, older, pending].forEach((count, i) => {
      const visible = [loaded, loaded - recent, 0][i];
      shelves[i].innerHTML = Array.from({length:count}, (_, j) =>
        '<i class="' + (j < visible ? 'loaded' : '') + '"></i>').join('');
    });
    advance.disabled = loaded === total;
    advance.textContent = loaded < recent ? 'Load next batch' : loaded === recent ? 'View older posts' : 'All loaded';
    batch.querySelector('.message').textContent = message;
  }
  advance.onclick = () => {
    const count = Math.min(10, loaded < recent ? recent - loaded : recent + older - loaded);
    loaded += count;
    draw(loaded > recent ? 'Added three older stories. All 18 approved articles are visible.' :
      'Added ' + count + ' recent stories. ' + (recent - loaded) + ' recent stories remain.');
  };
  function reset() {
    loaded = 3;
    draw('The first request loads three recent stories. Twelve more are available.');
  }
  batch.querySelector('.reset').onclick = reset;
  reset();

  const dialog = root.querySelector('dialog');
  const large = dialog.querySelector('img');
  for (const button of root.querySelectorAll('.zoom')) {
    button.onclick = () => {
      const image = button.querySelector('img');
      large.src = image.src;
      large.alt = image.alt;
      large.classList.remove('actual');
      dialog.showModal();
      dialog.querySelector('div').scrollTo(0,0);
    };
  }
  dialog.querySelector('.enlarge').onclick = () => large.classList.toggle('actual');
  dialog.onclick = event => {
    if (event.target === dialog || event.target.matches('.close')) dialog.close();
  };
})();
