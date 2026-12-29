// Coordinates are percentages of the original circular Figma frame.
// Only the observed note path and the fire reaction are interactive.
(() => {
  const screens = {
    now: ['Now Playing', 'Tap + Note to share the song, or tap the fire emoji to leave a sticker.'],
    reaction: ['Sticker added', 'Look at the top corner of the album cover. Tap + Note to share the song.'],
    notes: ['Choose a note', 'Tap “I think you would like this” to see the contact list.'],
    contacts: ['Choose a contact', 'Tap Shrek to send the note in the prototype, or go back to the presets.'],
    sent: ['Note sent!', 'The watch confirms the note and returns to the song.'],
    return: ['Back to the song', 'Your simulated note was sent. Try the fire emoji, or choose + Note again.']
  };
  const base = 'assets/projects/vibenote/';
  const note = ['+ Note', 'notes', 67, 53.8, 27, 7.4];
  const fire = ['Fire reaction', 'reaction', 40.8, 71.1, 12.6, 12.6];
  const back = target => ['Back', target, 50, 86.4, 38, 10.6];
  const actions = {
    now: [note, fire],
    reaction: [note],
    notes: [['I think you would like this', 'contacts', 50, 57, 67, 10], back('now')],
    contacts: [['Shrek', 'sent', 59.3, 62, 12.7, 12.7], back('notes')],
    sent: [],
    return: [note, fire]
  };
  for (const slot of document.querySelectorAll('.watch-slot')) {
    slot.innerHTML = `
      <div class="dial" role="group" aria-label="VibeNote watch controls">
        <img alt="" width="1200" height="1200">
        <div class="targets"></div>
      </div>
      <div class="guide">
        <span class="section-label">Interactive demo</span>
        <div class="instruction" role="status" aria-atomic="true">
          <h3></h3><p></p>
        </div>
        <button class="reset" type="button">Start over</button>
      </div>
      <p class="scope">This demo uses original Figma screens. Only outlined controls work. No music plays or messages are sent.</p>`;
    const image = slot.querySelector('img');
    const targets = slot.querySelector('.targets');
    const reset = slot.querySelector('.reset');
    let timer;

    function show(state, transferFocus = false) {
      clearTimeout(timer);
      const [title, hint] = screens[state];
      slot.dataset.screen = state;
      image.src = base + state + '.webp';
      image.alt = title + ' on the original VibeNote watch screen';
      slot.querySelector('h3').textContent = title;
      slot.querySelector('.instruction p').textContent = hint;
      targets.replaceChildren();
      for (const [label, next, x, y, width, height] of actions[state]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', label);
        button.style.cssText = 'left:' + x + '%;top:' + y + '%;width:' + width + '%;height:' + height + '%';
        button.onclick = () => show(next, button.matches(':focus-visible'));
        targets.append(button);
      }
      if (transferFocus) (targets.firstElementChild || reset).focus({ preventScroll: true });
      if (state === 'sent') {
        timer = setTimeout(() => show('return', document.activeElement === reset), 2300);
      }
    }
    reset.onclick = () => show('now', reset.matches(':focus-visible'));
    show('now');
  }
})();
