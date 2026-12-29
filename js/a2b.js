(() => {
  const root = document.querySelector('.case-study.a2b');
  const get = selector => root.querySelector(selector);
  const assets = 'assets/projects/a2b/';
  const stages = {
    Open: ['Starting a trip'],
    Plan: ['Selecting a starting location', 'Handling location issues'],
    Review: ['Comparing routes', 'Preferences and accessibility', 'Walk or bus · concept'],
    Navigate: ['Following directions', 'Fixing your location', 'Blocked path and rerouting', 'Indoor position and ending a trip'],
    Arrive: ['Completing the trip']
  };
  const titles = Object.values(stages).flat();
  function options(group, labels, select) {
    group.replaceChildren();
    labels.forEach((label, i) => {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = () => {
        for (const item of group.children) item.setAttribute('aria-pressed', item === button);
        select(i);
      };
      group.append(button);
    });
    group.firstChild.click();
  }

  const notes = [
    'Students can start outdoors using GPS or choose a room indoors. If GPS is unreliable, the app offers room search.',
    'A room search lets someone already inside start from a known doorway.',
    'Students can correct a location estimate by choosing a starting point themselves.',
    'Keeping the map visible lets students compare the shape of each walk.',
    'A step-free requirement limits which routes qualify. Preferences change their order.',
    'Concept only · We explored comparing walking with a bus trip before committing to either.',
    'The next turn stays in view. The full list is available when a student needs to look ahead.',
    'Starting again from a familiar doorway helps someone recover from a wrong turn.',
    'When a student reports a blocked path, the app excludes that section from the next search.',
    'Automatic indoor positioning stayed in Figma. In the MVP students advance manually and can end the trip themselves.',
    'Outdoor arrival uses GPS. Indoors, the MVP requires confirmation. Automatic indoor arrival was a design exploration.'
  ];
  options(get('.stages'), Object.keys(stages), i => {
    const flows = get('.flows');
    const items = Object.values(stages)[i];
    flows.hidden = items.length === 1;
    options(flows, items, j => {
      const n = titles.indexOf(items[j]);
      const file = 'ux-flows/flow-' + String(n + 1).padStart(2, '0') + '.png';
      get('.story').textContent = notes[n];
      get('#opening').hidden = n !== 0;
      get('.board-wrap').hidden = n === 0;
      get('.board-wrap').scrollLeft = 0;
      get('.board img').src = assets + file;
      get('.board img').alt = items[j] + ', expand Figma storyboard';
      get('#original').dataset.full = file;
    });
  });

  const revisions = [
    [2, 'Preferences', 'Setting a preference took seven clicks on average against three expected. Students had to work through a separate editing step.', 'A button separates typing from setting the preference.', 'Type directly in the field and apply the change alongside other settings.'],
    [2, 'Accessibility', 'Only two of four participants completed the accessibility task. The label asked them to infer which setting applied to wheelchair access.', '“Step-free route” describes the path.', '“Wheelchair accessible” names the need and explains what the switch excludes.'],
    [3, 'Navigation help', 'Three of four participants reported a blockage. Successful attempts averaged eight clicks against four expected.', 'Help sits behind the generic More action.', '“Something wrong?” puts recovery beside the active trip.'],
    [5, 'Directions', 'Only two participants found the remaining directions. Looking ahead took them away from the route.', 'The step list takes over the screen.', 'Expand the current instruction to see upcoming turns over the map.']
  ];
  options(get('.revisions'), revisions.map(r => r[1]), index => {
    const [number, name, evidence, ...captions] = revisions[index];
    get('#changes p').textContent = evidence;
    // Vertical position of the changed control on each original screen.
    const locations = [[65,63],[46,82],[81,91],[34,29]][index];
    root.querySelectorAll('#changes img').forEach((img, i) => {
      const side = i ? 'after' : 'before';
      const file = 'iterations/change-' + number + '-' + side + '.png';
      img.parentElement.dataset.full = file;
      img.parentElement.style.setProperty('--point', locations[i] + '%');
      img.src = assets + (i ? 'processed/' + number + '.png' : file);
      img.alt = name + ' ' + side + ' revision, expand original';
      img.parentElement.nextElementSibling.textContent = captions[i];
    });
  });

  // Columns and rows define the reading order on wide and narrow canvases.
  const nodes = [
    ['QGIS',11,11,'Our team traced corridors, outdoor paths and connections in a shared coordinate system.'],
    ['Python conversion',21,21,'Conversion builds the graph. I generated room aliases and normalized floor information for the directory.'],
    ['SQLite package',31,22,'The bundled file carries the graph, directory and a versioned manifest. I strengthened versioning and validation.'],
    ['MapStore',32,12,'Swift checks compatibility, integrity and counts before exposing a graph and directory to the app.'],
    ['Endpoint resolution',22,13,'I mapped room choices to nodes and building requests to reachable entrances using walking distance.'],
    ['A* route search',12,23,'On-device search follows eligible edges. Exclusions and step-free constraints limit which paths can qualify.'],
    ['Valid candidates',13,24,'The engine can search with different cost profiles to find alternatives. Every candidate follows the mapped network.'],
    ['Route ranking',23,14,'The ranking engine compares valid paths using route metrics and preferences. Local presets still work offline.'],
    ['Weather + LLM',33,15,'Weather supplies context. A language model interprets typed preferences. Neither service supplies route geometry.'],
    ['Navigation session',24,25,'The chosen route becomes an active trip. I added deviation and destination-specific arrival rules to the session.'],
    ['Core Location',14,26,'I connected outdoor fixes to the trip model. If the student stays off route, the app can search again from the measured position.'],
    ['SwiftUI',34,27,'The app presents the route and active instruction. Manual progress and arrival confirmations feed back into trip state.'],
    ['Reroute',15,16,'A blocked path or confirmed deviation can trigger another local search with the current constraints.'],
    ['Arrival',25,17,'I made arrival depend on the endpoint type and guarded the session against completing twice.']
  ];
  const system = get('#system');
  const drawing = get('#system svg');
  const connections = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[8,7],[7,9],[10,9],[9,11],[9,12],[12,5],[9,13]];
  const controls = nodes.map(([label, wide, narrow], i) => {
    const item = document.createElement('button');
    item.textContent = label;
    item.classList.toggle('mine', [1,2,3,4,10,13].includes(i));
    item.classList.toggle('build', i < 3);
    if (i === 8) item.className = 'optional';
    item.onclick = () => highlight(i);
    system.append(item);
    return item;
  });
  let selected = 7;
  function highlight(i) {
    selected = i;
    controls.forEach((item, j) => item.setAttribute('aria-pressed', i === j));
    connections.forEach((pair, j) => {
      const line = drawing.children[j + 1];
      line.classList.toggle('related', pair.includes(i));
      line.setAttribute('marker-end', pair.includes(i) ? 'url(#hot)' : 'url(#tip)');
    });
    const detail = get('#explain');
    if (detail.textContent !== nodes[i][3]) detail.textContent = nodes[i][3];
  }
  function connect() {
    const small = system.clientWidth < 570;
    system.classList.toggle('narrow', small);
    controls.forEach((item, i) => {
      const pos = nodes[i][small ? 2 : 1];
      item.style.gridArea = (pos % 10) + ' / ' + Math.floor(pos / 10);
    });
    drawing.innerHTML = '<defs>' + ['tip','hot'].map(id => '<marker id="'+id+'" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z"/></marker>').join('') + '</defs>';
    const boxes = controls.map(item => ({x:item.offsetLeft, y:item.offsetTop, w:item.offsetWidth, h:item.offsetHeight}));
    for (const [from,to] of connections) {
      const a = boxes[from], b = boxes[to];
      const ax = a.x+a.w/2, ay = a.y+a.h/2, bx = b.x+b.w/2, by = b.y+b.h/2;
      let d;
      if (from === 12) {
        d = small ? 'M'+a.x+' '+ay+'H5V'+(b.y+b.h+13)+'H'+(bx-15)+'V'+(b.y+b.h+2)
          : 'M'+a.x+' '+ay+'H5V'+by+'H'+(b.x-2);
      } else if (small && from === 9 && to === 11) {
        d = 'M'+(a.x+a.w)+' '+ay+'H'+(system.clientWidth-5)+'V'+by+'H'+(b.x+b.w+2);
      } else if (small && from === 9 && to === 13) {
        d = 'M'+(ax+14)+' '+(a.y+a.h)+'v19H'+(a.x-14)+'V'+(b.y-14)+'H'+bx+'V'+(b.y-2);
      } else if (from === 9 && to === 12) {
        d = 'M'+(ax-18)+' '+(a.y+a.h)+'v14H'+bx+'V'+(b.y-2);
      } else if (small && from === 7) {
        d = 'M'+(ax+15)+' '+(a.y+a.h)+'v14H'+bx+'V'+(b.y-2);
      } else if (a.y === b.y) {
        d = ax < bx ? 'M'+(a.x+a.w)+' '+ay+'H'+(b.x-2) : 'M'+a.x+' '+ay+'H'+(b.x+b.w+2);
      } else if (ax === bx) {
        d = ay < by ? 'M'+ax+' '+(a.y+a.h)+'V'+(b.y-2) : 'M'+ax+' '+a.y+'V'+(b.y+b.h+2);
      } else {
        d = 'M'+ax+' '+(a.y+a.h)+'v14H'+bx+'V'+(b.y-2);
      }
      const path = document.createElementNS(drawing.namespaceURI,'path');
      path.setAttribute('d',d);
      if (from === 8) path.setAttribute('stroke-dasharray','4 3');
      drawing.append(path);
    }
    highlight(selected);
  }
  new ResizeObserver(connect).observe(system);

  const room = get('#room');
  const match = get('#match');
  room.oninput = () => {
    const key = room.value.normalize('NFKC').toLowerCase().replace(/\b(room|rm)\b/g, '').replace(/[\s.\-]/g, '');
    const {aliases, nodes} = a2bDirectory;
    const rooms = Object.hasOwn(aliases, key) ? aliases[key] : [];
    match.innerHTML = '<div>Normalized alias<strong></strong></div><div>Directory match<strong></strong></div><div>Graph endpoint<strong></strong></div>';
    const [alias, result, endpoint] = match.querySelectorAll('strong');
    alias.textContent = key || '—';
    function resolve(id) {
      result.textContent = id;
      endpoint.textContent = 'Node ' + nodes[id];
    }
    if (!rooms.length) {
      result.textContent = key ? 'No exact match' : '—';
      endpoint.textContent = key ? 'Try a building and room number' : '—';
    } else if (rooms.length === 1) resolve(rooms[0]);
    else {
      endpoint.textContent = 'Choose a room';
      for (const id of rooms) {
        const option = document.createElement('button');
        option.textContent = id;
        option.onclick = () => {
          endpoint.textContent = 'Node ' + nodes[id];
          for (const item of result.children) item.setAttribute('aria-pressed', item === option);
        };
        result.append(option);
      }
    }
  };
  for (const example of root.querySelectorAll('#directory button')) {
    example.onclick = () => {
      room.value = example.textContent;
      room.oninput();
    };
  }
  room.oninput();

  const sliders = [...root.querySelectorAll('#gps input')];
  const scenarios = [[9,12,10],[24,32,12],[24,12,7],[24,12,12]];
  function simulate() {
    const [distance, accuracy, duration] = sliders.map((input, i) => {
      input.previousElementSibling.value = input.value + (i === 2 ? ' s' : ' m');
      return input.valueAsNumber;
    });
    const threshold = Math.max(15, accuracy);
    const position = 100 + distance * 2.3;
    const limit = 100 + threshold * 2.3;
    const state = distance <= threshold ? 'Continue route' : duration < 10 ? 'Monitor deviation' : 'Trigger reroute';
    get('#state').textContent = state + ' · Threshold ' + threshold + ' m';
    get('#limitText').setAttribute('x', limit - 4);
    get('#limitText').textContent = threshold + ' m limit';
    get('#fix text').setAttribute('x', Math.max(limit + 52, position) - position);
    get('#fix text').textContent = distance + ' m off route';
    get('#accuracyText').textContent = 'Accuracy radius ' + accuracy + ' m';
    get('#offset').setAttribute('d', 'M100 135h' + distance * 2.3);
    [...get('.scenarios').children].forEach((button, i) => {
      button.setAttribute('aria-pressed', scenarios[i].every((v,j) => sliders[j].valueAsNumber === v));
    });
    get('#limit').setAttribute('transform', 'translate(' + limit + ' 0)');
    get('#fix').setAttribute('transform', 'translate(' + position + ' 135)');
    get('#fix circle').setAttribute('r', accuracy * 2.3);
  }
  sliders.forEach(input => input.oninput = simulate);
  options(get('.scenarios'), ['Normal drift', 'Poor accuracy', 'Brief deviation', 'Sustained deviation'], i => {
    sliders.forEach((input,j) => input.value = scenarios[i][j]);
    simulate();
  });

  const dialog = get('dialog');
  const viewport = get('.viewport');
  const image = viewport.firstElementChild;
  let scale = 1;
  function zoom(factor) {
    const old = scale;
    scale = factor ? Math.min(32, Math.max(1, scale * factor)) : 1;
    const ratio = scale / old;
    const {clientWidth: w, clientHeight: h, scrollLeft: x, scrollTop: y} = viewport;
    image.style.width = image.style.height = scale * 100 + '%';
    viewport.scrollTo((x + w / 2) * ratio - w / 2, (y + h / 2) * ratio - h / 2);
  }
  for (const button of root.querySelectorAll('.zoom,[data-full]')) {
    button.onclick = () => {
      const source = button.querySelector('img');
      image.src = button.dataset.full ? assets + button.dataset.full : source.src;
      image.alt = source?.alt || (button.id === 'original' ? get('.board img').alt : 'Complete A2B UX flow');
      dialog.showModal();
      zoom(0);
      viewport.focus({preventScroll: true});
    };
  }
  const [minus, fit, plus, close] = dialog.querySelectorAll('button');
  minus.onclick = () => zoom(1 / 1.5);
  fit.onclick = () => zoom(0);
  plus.onclick = () => zoom(1.5);
  close.onclick = () => dialog.close();
  dialog.onkeydown = event => {
    if (event.key === '+' || event.key === '=') plus.click();
    if (event.key === '-') minus.click();
    if (event.key === '0') fit.click();
  };
  image.draggable = false;
  viewport.onpointerdown = event => {
    if (event.pointerType !== 'mouse') return;
    viewport.setPointerCapture(event.pointerId);
    viewport.onpointermove = e => viewport.scrollBy(-e.movementX, -e.movementY);
  };
  viewport.onlostpointercapture = () => viewport.onpointermove = null;
})();
