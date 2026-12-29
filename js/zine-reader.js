(() => {
  const dialog = document.querySelector('dialog');
  const close = dialog.querySelector('.close');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  close.onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  };

  for (const zine of publications) {
    const article = document.createElement('article');
    article.id = 'sec-' + zine.id;
    document.querySelector('.covers').insertAdjacentHTML('beforeend',
      `<a href="#${article.id}" aria-label="Read ${zine.title}"><img alt="" src="${zine.cover}"></a>`);
    article.innerHTML = `
      <div class="copy">
        <h2>${zine.title}</h2>
        <small>${zine.form} · ${zine.pages.length} pages</small>
        <small>${zine.materials}</small>
        <p class="subtitle">${zine.subtitle}</p>
        ${zine.description.map(text => '<p>' + text + '</p>').join('')}
      </div>
      <div class="slot"></div>`;
    document.querySelector('#publications').append(article);
    mount(zine, article.querySelector('.slot'));
  }

  const legacy = new URLSearchParams(location.search).get('read');
  if (!location.hash && publications.some(item => item.id === legacy)) {
    location.replace('#sec-' + legacy);
  }

  function mount(zine, slot) {
    const reader = document.querySelector('#reader-template').content.firstElementChild.cloneNode(true);
    slot.append(reader);
    reader.setAttribute('aria-label', zine.title);
    const stage = reader.querySelector('.stage');
    stage.setAttribute('aria-label', zine.pages[0].alt || zine.title);
    const book = reader.querySelector('.book');
    const counter = reader.querySelector('output');
    const expand = reader.querySelector('.expand');
    const last = zine.pages.length - 1;
    expand.disabled = true;
    expand.setAttribute('aria-label', 'Expand ' + zine.title);
    slot.classList.toggle('landscape', zine.ratio > 1);
    const sheets = zine.pages.map(page => {
      const sheet = document.createElement('div');
      sheet.className = 'sheet';
      const img = new Image();
      img.src = page.src;
      img.alt = page.alt;
      img.draggable = false;
      sheet.append(img);
      return sheet;
    });
    const buttons = ['prev','next','minus','plus'].map(id => reader.querySelector('.' + id));
    buttons.forEach(button => button.disabled = true);
    Promise.all(sheets.map(sheet => sheet.firstChild.decode()))
      .then(start).catch(error => {
        console.error(error);
        counter.textContent = 'Unable to load this zine. Please reload.';
      });

    function start() {
      let width, height, spread, flip, drag;
      let page = 0, anchor = 0, zoom = 1;
      const [prev,next,minus,plus] = buttons;
      function update(index) {
        const focused = document.activeElement;
        page = index;
        const end = spread && index > 0 && index < last ? index + 1 : index;
        const range = index === end ? index + 1 : (index + 1) + '–' + (end + 1);
        counter.textContent = range + ' / ' + (last + 1);
        const description = zine.pages.slice(index,end+1).map(p => p.alt).join('. ');
        stage.setAttribute('aria-label', description);
        counter.setAttribute('aria-label', counter.textContent + '. ' + description);
        prev.disabled = !index || zoom > 1;
        next.disabled = index === last || zoom > 1;
        minus.disabled = zoom === 1;
        plus.disabled = zoom === 3;
        if (buttons.includes(focused) && focused.disabled) stage.focus({preventScroll: true});
      }

      function fit() {
        if (drag) finish(true);
        flip?.getRender().finishAnimation();
        const available = stage.clientWidth;
        spread = available >= (zine.ratio > 1 ? 1360 : 760);
        const count = spread ? 2 : 1;
        const fitWidth = Math.min(available / count, stage.clientHeight * zine.ratio);
        width = Math.floor(fitWidth * zoom);
        height = Math.round(width / zine.ratio);
        book.classList.toggle('spread', spread);
        stage.classList.toggle('zoom', zoom > 1);
        Object.assign(book.style, {
          minWidth: '0', minHeight: '0', width: width * count + 'px', height: height + 'px'
        });
        if (!flip) return;
        const position = anchor;
        Object.assign(flip.getSettings(), { width, height });
        flip.update();
        flip.turnToPage(position);
        anchor = position;
        stage.scrollLeft = (width * count - available) * (page === 0 ? 1 : page === last ? 0 : .5);
        stage.scrollTop = (height - stage.clientHeight) / 2;
      }

      fit();
      flip = new St.PageFlip(book, {
        width, height, showCover: true, autoSize: false, usePortrait: true,
        useMouseEvents: false, showPageCorners: false, maxShadowOpacity: .28, flippingTime: 720
      });
      flip.on('flip', event => {
        anchor = event.data;
        update(anchor);
      });
      flip.loadFromHTML(sheets);
      const collection = flip.getPageCollection();
      const pages = collection.getPages();
      // A closed spread has only one face. StPageFlip returns that same face
      // for both the turning sheet and the surface beneath it. Give the latter
      // its own clip polygon so the desk is gradually revealed as the book shuts.
      const desk = document.createElement('div');
      desk.className = 'desk';
      sheets[0].parentNode.append(desk);
      const background = new pages[0].constructor(flip.getRender(), desk, 'soft');
      const underneath = collection.getBottomPage.bind(collection);
      collection.getBottomPage = direction => {
        const face = underneath(direction);
        return spread && (face === pages[0] || face === pages[last]) ? background : face;
      };
      flip.on('changeState', event => {
        if (event.data === 'read') desk.style.display = 'none';
      });

      // Keep the cover spread arrangement but allow the thin covers to bend.
      pages.forEach((sheet, index) => {
        sheet.setDensity('soft');
        // In portrait the engine clones the current face for a forward fold.
        // Supply the reverse artwork on the temporary DOM node only.
        const copy = sheet.newTemporaryCopy.bind(sheet);
        sheet.newTemporaryCopy = () => {
          const reverse = copy();
          if (!sheets[index + 1]) return reverse;
          reverse.getElement().replaceChildren(sheets[index + 1].firstChild.cloneNode());
          return reverse;
        };
      });
      new ResizeObserver(fit).observe(stage);

      function ready() { return !drag && flip.getState() === 'read'; }
      function turn(direction, corner = 'bottom') {
        if (!ready() || (direction > 0 ? next : prev).disabled) return;
        if (reduced.matches) {
          if (direction > 0) flip.turnToNextPage();
          else flip.turnToPrevPage();
        } else if (direction > 0) flip.flipNext(corner);
        else flip.flipPrev(corner);
      }
      prev.onclick = () => turn(-1);
      next.onclick = () => turn(1);
      // Move the live instance, keeping its exact page anchor across layout changes.
      expand.disabled = false;
      expand.onclick = () => {
        if (!ready()) return;
        const scroll = window.scrollY;
        slot.style.height = slot.getBoundingClientRect().height + 'px';
        dialog.querySelector('h2').textContent = zine.title;
        dialog.classList.toggle('landscape', zine.ratio > 1);
        dialog.append(reader);
        dialog.onkeydown = handleKey;
        dialog.onclose = () => {
          dialog.onkeydown = null;
          slot.append(reader);
          slot.style.height = '';
          zoom = 1;
          fit();
          expand.focus({preventScroll: true});
          window.scrollTo({top: scroll, behavior: 'instant'});
        };
        zoom = 1;
        dialog.showModal();
        fit();
      };
      // Only the focused inline reader or the active dialog owns arrow keys.
      slot.onkeydown = handleKey;
      function handleKey(event) {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (zoom > 1) {
          const pan = { ArrowLeft: [-64,0], ArrowRight: [64,0], ArrowUp: [0,-64], ArrowDown: [0,64] };
          if (pan[event.key]) {
            event.preventDefault();
            stage.scrollBy(...pan[event.key]);
          }
          return;
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          if (!event.repeat) turn(event.key === 'ArrowRight' ? 1 : -1);
        }
      }
      function scale(delta) {
        if (!ready()) return;
        zoom += delta;
        fit();
      }
      plus.onclick = () => scale(.5);
      minus.onclick = () => scale(-.5);

      // Pointer capture keeps the same corner attached outside the book.
      const controller = flip.getFlipController();
      book.onpointerdown = event => {
        if (!ready() || !event.isPrimary || event.button !== 0) return;
        stage.focus({preventScroll: true});
        const rect = book.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        drag = {
          id: event.pointerId, x, y,
          corner: y < height / 2 ? 'top' : 'bottom',
          direction: x < rect.width / 2 ? -1 : 1,
          time: performance.now(), distance: 0
        };
        book.setPointerCapture(event.pointerId);
      };
      book.onpointermove = event => {
        if (drag?.id !== event.pointerId) return;
        const rect = book.getBoundingClientRect();
        const dx = event.clientX - rect.left - drag.x;
        const dy = event.clientY - rect.top - drag.y;
        if (zoom > 1) {
          if (event.pointerType === 'mouse') {
            stage.scrollLeft -= dx;
            stage.scrollTop -= dy;
          }
          return;
        }
        if (!drag.moved) {
          if (Math.abs(dx) < 6) return;
          drag.moved = true;
          if (!spread) drag.direction = dx < 0 ? 1 : -1;
        }
        const dir = drag.direction;
        if ((dir > 0 ? next : prev).disabled || reduced.matches) return;
        const edge = dir > 0 ? rect.width : 0;
        const bottom = drag.corner === 'bottom';
        if (!drag.folding) {
          drag.folding = controller.start({x: edge - dir, y: bottom ? height - 1 : 1});
          if (!drag.folding) return;
        }
        drag.distance = Math.max(2, Math.min(width * (spread ? 2 : 1) - 2, -dx * dir));
        const bend = Math.min(height * .45, Math.max(2, (bottom ? -dy : dy) + drag.distance * .09));
        controller.fold({x: edge - dir * drag.distance, y: bottom ? height - bend : bend});
      };
      function finish(cancel, event) {
        const gesture = drag;
        drag = null;
        if (zoom > 1) return;
        const {direction,corner,folding,moved,time} = gesture;
        const travel = event ? event.clientX - book.getBoundingClientRect().left - gesture.x : 0;
        if (!moved && !cancel) return turn(direction,corner);
        const complete = !cancel && -travel * direction > (performance.now() - time < 300 ? 32 : width * (spread ? 1 : .45));
        if (!folding) {
          if (complete) turn(direction,corner);
          return;
        }
        // StPageFlip 2.0.7's stopMove only commits beyond the spine, which
        // is offscreen in portrait. Settle from the live fold to either edge.
        const pos = controller.getCalculation().getPosition();
        controller.animateFlippingTo(pos, {x: complete ? -width : width, y: corner === 'bottom' ? height : 0}, complete);
      }
      book.onpointerup = event => { if (drag?.id === event.pointerId) finish(false,event); };
      book.onlostpointercapture = event => { if (drag?.id === event.pointerId) finish(true); };
    }
  }
})();
