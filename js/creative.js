(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const base = 'assets/creative/computing-for-arts/';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = $('dialog');
  const random = (a,b) => a + Math.random() * (b-a);
  function select(group, callback) {
    const buttons = [...group.querySelectorAll('button')];
    buttons.forEach((button, i) => button.onclick = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      callback(i);
    });
  }

  // The same canvas moves into the dialog, so mode and animation state survive.
  document.querySelectorAll('.expand').forEach(button => {
    button.onclick = () => {
      const art = button.closest('figure');
      const slot = document.createElement('div');
      slot.style.height = art.offsetHeight + 'px';
      const y = scrollY;
      art.replaceWith(slot);
      dialog.append(art);
      dialog.onclose = () => {
        slot.replaceWith(art);
        resumeVisible();
        button.focus({preventScroll:true});
        window.scrollTo({top:y,behavior:'instant'});
      };
      if (active && active.art !== art) stop();
      dialog.showModal();
      resumeVisible();
    };
  });
  $('.close').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  };

  $('#gameplay button').onclick = () => {
    const player = document.createElement('iframe');
    player.title = 'Late for Class at Michigan gameplay';
    player.allow = 'autoplay; fullscreen; picture-in-picture';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = 'https://www.youtube-nocookie.com/embed/iH3yURaWsuY?autoplay=1&playsinline=1';
    $('#gameplay').replaceChildren(player);
    player.focus();
  };

  const caption = $('#compare figcaption');
  const filters = [
    ['photo-10.png','channels.png',caption.textContent],
    ['photo-9.png','tones.png','I averaged red, green and blue and split the result at 90 and 170. The three brightness levels simplify the reflections in the glass.']
  ];
  select($('#compare .modes'), i => {
    const [before,after] = document.querySelectorAll('.pair img');
    before.src = base + filters[i][0];
    after.src = base + filters[i][1];
    before.alt = i===1 ? 'Original glass photograph' : 'Original mirror photograph';
    after.alt = ['Channel swap','Three brightness levels'][i];
    caption.textContent = filters[i][2];
  });

  // X positions in the saved 480px plot follow countriesTable order, including its header.
  // First matching records only. No raw table or owner details shipped.
  const samples = [
    ['United States',80,86.25,8.25,8.42,8.08,7.75],
    ['Brazil',120,86.17,8.17,7.92,7.92,7.75],
    ['Ethiopia',160,85.08,7.67,8,7.83,8],
    ['Colombia',320,83,7.67,7.67,7.58,7.5],
    ['Mexico',400,87.17,8.17,8.25,8.17,8]
  ];
  const chart = $('.chart'), names = $('#coffee .modes');
  samples.forEach(([country,x]) => {
    const point = document.createElement('button');
    point.style.left = x / 480 * 100 + '%';
    point.setAttribute('aria-label',country);
    chart.append(point);
    const name = document.createElement('button');
    name.textContent = country;
    names.append(name);
  });
  function inspect(index) {
    for (const group of [names,chart]) {
      [...group.querySelectorAll('button')].forEach((b,i) => b.setAttribute('aria-pressed',i===index));
    }
    const [country,,total,aroma,flavor,aftertaste,acidity] = samples[index];
    const [a,f,t,c] = maxima[index];
    // drawCoffeeSystem scales each measure by the maximum of the current country table.
    const size = (total-70)*1.2+5;
    const ray = (direction,length,color,dashed,scale) => {
      const angle = 2*Math.PI*direction;
      const distance = 6+14*length;
      const x = Math.sin(angle)*distance, y = -Math.cos(angle)*distance;
      return `<line x2="${x}" y2="${y}" stroke="${color}" stroke-width="${dashed ? .3 : .15}" stroke-dasharray="${dashed?'1 .65':'none'}"/>
        <circle cx="${x}" cy="${y}" r="${17*scale}" fill="${color}"/>`;
    };
    const fmt = n => n.toFixed(2);
    $('.sample').innerHTML = `
      <svg viewBox="-23 -24 46 32" role="img" aria-label="${country} sample with two rays. Aroma sets the solid line’s angle and aftertaste sets the dashed line’s angle.">
        <path d="M-20 0 A20 20 0 0 1 20 0" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width=".15" stroke-dasharray=".7 .7"/>
        ${ray(aroma/a,flavor/f,'var(--accent)',false,.08)}
        ${ray(aftertaste/t,acidity/c,'currentColor',true,.06)}
        <circle r="${17*size/100}" fill="var(--accent)"/>
      </svg>
      <div><h3>${country}</h3>
        <p class="score">Total ${fmt(total)} · ${fmt(size)}% star scale</p>
        <p><span class="key"></span>Aroma ${fmt(aroma)} sets the angle (${Math.round(360*aroma/a)}°). Flavor ${fmt(flavor)} sets the length (${fmt(6+14*flavor/f)} steps).</p>
        <p><span class="key second"></span>Aftertaste ${fmt(aftertaste)} sets the angle (${Math.round(360*aftertaste/t)}°). Acidity ${fmt(acidity)} sets the length (${fmt(6+14*acidity/c)} steps).</p>
        <p>Angles and lengths use each trait’s maximum in this country.${aroma/a===aftertaste/t?' Both rays point straight up, so they overlap.':''}</p></div>`;
  }
  const maxima = [
    [8.25,8.67,8.58,8.5], [8.58,8.5,8.42,8.5], [8.75,8.83,8.67,8.75],
    [8.17,8,8,8.17], [8.17,8.25,8.17,8.08]
  ];
  select(names,inspect);
  select(chart,inspect);
  inspect(2);

  // Translate the original pen commands into segments in Snap! stage coordinates.
  function paths() {
    let x,y,angle,hue,weight;
    const lines = [];
    function move(n,draw=true) {
      const a = angle * Math.PI/180;
      const endX = x + n*Math.sin(a), endY = y - n*Math.cos(a);
      if (draw) lines.push([x,y,endX,endY,hue,weight]);
      x=endX; y=endY;
    }
    for (let row=1;row<=3;row++) for (let col=0;col<2;col++) {
      x=240+row*150-300; y=180-col*150+80;
      angle=90; hue=row*30+col*50; weight=1;
      for(let n=0;n<45;n++){move(n);angle+=91;hue++;}
      move(43); angle=272; weight=2;
      for(let n=0;n<72;n++){move(2*3.14*31/72);angle+=5;}
      angle=270; move(31);
      for(angle=0;angle<270;angle+=90) move(62);
      move(31); move(74.84,false); angle=0;
      for(let n=0;n<8;n++){move(62);angle+=45;}
      angle+=90;
      for(let n=0;n<8;n++){
        for(let j=0;j<180;j++){move(3.14*31/180);angle--;}
        angle-=135;
      }
      angle=90;move(149.68);angle=0;move(62,false);angle=-90;move(149.68);
      angle=45;move(62,false);angle=180;move(149.68);angle=90;move(62,false);angle=0;move(149.68);
    }
    return lines;
  }
  const drawing = $('#drawing'), pen = $('canvas',drawing).getContext('2d');
  const paused = new Set(), inView = new Set(), starters = new Map();
  let replayFrame, active, elapsed=0;
  const lines=paths();
  const drawingPlay=$('.play',drawing);
  function playback(button,running) {
    button.toggleAttribute('data-running',running);
    button.textContent=running?'Pause':'Play';
  }
  function finishDrawing() {
    cancelAnimationFrame(replayFrame);
    replayFrame=null;
    playback(drawingPlay,false);
  }
  function draw(restart=false) {
    if (reduced.matches) return;
    finishDrawing();
    if(restart || elapsed>=6400)elapsed=0;
    const start=performance.now()-elapsed;
    let index=Math.floor(elapsed*lines.length/6400);
    if(!elapsed) {
      pen.fillStyle='white';
      pen.fillRect(0,0,1440,1080);
      pen.lineCap='round';
    }
    playback(drawingPlay,true);
    function trace(now) {
      elapsed=Math.min(6400,now-start);
      const count=Math.floor(elapsed*lines.length/6400);
      while(index<count) {
        const [x,y,u,v,h,w]=lines[index++];
        pen.beginPath();pen.moveTo(x*3,y*3);pen.lineTo(u*3,v*3);
        pen.strokeStyle='hsl('+h*3.6+' 100% 43%)';pen.lineWidth=w*3;pen.stroke();
      }
      if(index<lines.length) replayFrame=requestAnimationFrame(trace);
      else finishDrawing();
    }
    trace(performance.now()+16);
  }
  starters.set(drawing,()=>draw());
  drawingPlay.onclick=()=>{
    if(replayFrame){paused.add(drawing);finishDrawing();}
    else {paused.delete(drawing);draw();}
  };
  $('.replay').onclick=()=>{paused.delete(drawing);draw(true);};

  // A single owner for the frame loop, microphone stream and audio context.
  function stop() {
    if (!active) return;
    const {art,frame,stream,audio} = active;
    active=null;
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach(t=>t.stop());
    audio?.close();
    $('.mic',art).textContent='Use microphone';
    $('.mic',art).setAttribute('aria-pressed','false');
    playback($('.play',art),false);
    $('[role=status]',art).textContent='Simulated sound';
  }
  async function listen(run) {
    const msg=$('[role=status]',run.art);
    try {
      msg.textContent='Waiting for microphone permission…';
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(active!==run){stream.getTracks().forEach(t=>t.stop());return;}
      run.stream=stream;
      const audio=run.audio=new AudioContext();
      const analyser=audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(analyser);
      const wave=new Uint8Array(analyser.fftSize);
      const bins=new Uint8Array(analyser.frequencyBinCount);
      run.input=()=>{
        analyser.getByteTimeDomainData(wave);
        analyser.getByteFrequencyData(bins);
        let sum=0, peak=0;
        for(const x of wave) sum+=(x-128)**2;
        for(let i=1;i<bins.length;i++) if(bins[i]>bins[peak]) peak=i;
        return [Math.min(60,Math.sqrt(sum/wave.length)*3),peak*audio.sampleRate/analyser.fftSize];
      };
      stream.getAudioTracks()[0].onended=()=>{if(active===run)stop();};
      msg.textContent='Microphone on · Audio stays on this device.';
      loop(run);
    } catch {
      if(active!==run)return;
      stop();
      msg.textContent='Microphone unavailable. Press Play to simulate sound.';
    }
  }

  function burst(run,volume,hz) {
    const high=hz>=1000, low=hz<500;
    const x=240+random(-1,1)*(high?140:low?220:180);
    const y=180-(high?random(110,140):low?random(-30,20):random(40,90));
    const hue=random(0,360), power=Math.round(4+volume/3);
    for(let i=0;i<Math.round(10+volume/2);i++){
      const a=random(-120,120)*Math.PI/180, speed=random(power-2,power);
      const color=run.mode===1?(Math.random()<.5?'#ffcb05':'#508dff'):
        'hsl('+(run.mode===2?random(0,360):hue)+' 98% 66%)';
      run.items.push({x,y,vx:speed*Math.sin(a),vy:-speed*(Math.cos(a)+.5),color,width:high?3:low?2:1,life:20,trail:[]});
    }
  }
  function fragment(run,volume) {
    const img=run.photos[Math.floor(Math.random()*run.photos.length)];
    const size = volume < 1.5 ? .4 : volume < 2 ? .6 : .8;
    run.items.push({img,x:random(40,440),y:random(40,320),a:random(-.52,.52),size,life:20,warp:random(.15,.5)});
  }
  function photo(ctx,item,mode) {
    const {img,x,y,a,size,warp}=item;
    const scale=size*Math.min(1,355/Math.max(img.width,img.height));
    const w=img.width*scale,h=img.height*scale;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=item.life/20;
    if(mode===2){
      // Approximate Snap!'s whirl with displaced photo strips.
      for(let j=0;j<40;j++){
        const shift=Math.sin(j/40*Math.PI*2)*warp*w*.35;
        ctx.drawImage(img,0,j*img.height/40,img.width,img.height/40,shift-w/2,h*(j/40-.5),w,h/40+.5);
      }
    } else {
      ctx.filter=mode?'hue-rotate(235deg) saturate(1.25)':'sepia(.45) saturate(1.7) hue-rotate(315deg)';
      ctx.drawImage(img,-w/2,-h/2,w,h);
    }
    ctx.restore();
  }
  function loop(run) {
    if(active!==run)return;
    const {ctx,portrait,mode,items}=run;
    const now=performance.now();
    if(now-run.last>=48){
      run.last=now;
      const [volume,hz]=run.input?.() || [run.volume,run.pitch ?? random(100,1150)];
      if(volume>1 && now>=run.next && (!run.once || !run.next)){
        if(portrait)fragment(run,volume);else burst(run,volume,hz);
        run.next=now+(portrait?200:300);
      }
      ctx.globalAlpha=1;
      ctx.fillStyle=portrait?['#ffe0e3','#e7e5ff','#fff4dc'][mode]:'#090b21';
      ctx.fillRect(0,0,480,360);
      if(!portrait){
        // A quiet star field in place of the original stock backdrop.
        ctx.fillStyle='#dad9ff';
        for(let j=1;j<=180;j++){
          ctx.globalAlpha=.16+.38*Math.abs(Math.sin(j));
          ctx.fillRect((j*117.4)%480,(j*j*13.31)%360,.85,.85);
        }
      }
      for(const item of items){
        if(portrait){
          photo(ctx,item,mode);
          item.x+=volume/8*Math.cos(item.a);item.y+=volume/8*Math.sin(item.a);
        } else {
          const points=item.trail;
          points.push([item.x,item.y]);
          if(points.length>8) points.shift();
          item.x+=item.vx;item.y+=item.vy;
          ctx.strokeStyle=item.color;
          ctx.lineCap='round';
          points.forEach(([x,y],i)=>{
            const strength=(i+1)/points.length;
            ctx.globalAlpha=strength*item.life/20;
            ctx.lineWidth=(item.width+.45)*strength;
            ctx.beginPath();ctx.moveTo(x,y);
            ctx.lineTo(...(points[i+1] || [item.x,item.y]));ctx.stroke();
          });
          item.vx*=.97;item.vy=item.vy*.97+.5;
        }
        item.life--;
      }
      run.items=items.filter(i=>i.life>0);
      if(reduced.matches || (run.once && !run.items.length)){
        if(!reduced.matches)ctx.clearRect(0,0,480,360);
        stop();return;
      }
    }
    run.frame=requestAnimationFrame(()=>loop(run));
  }

  function resumeVisible(){
    if(document.hidden || reduced.matches)return;
    for(const art of inView){
      if(paused.has(art) || (dialog.open && !dialog.contains(art)))continue;
      if(art===drawing ? !replayFrame && elapsed<6400 : !active)starters.get(art)();
    }
  }
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const art=entry.target.closest('figure');
      if(entry.isIntersecting && entry.intersectionRatio>=.1)inView.add(art);
      else {
        inView.delete(art);
        if(active?.art===art)stop();
        if(art===drawing)finishDrawing();
      }
    }
    resumeVisible();
  },{threshold:[0,.1]});
  visible.observe($('.frame',drawing));
  document.querySelectorAll('.live').forEach(art=>{
    visible.observe($('.frame',art));
    const canvas=$('canvas',art),ctx=canvas.getContext('2d');
    const portrait=art.id==='self';
    const mic=$('.mic',art),play=$('.play',art),status=$('[role=status]',art);
    ctx.scale(2,2);
    let mode=0, pictures;
    async function begin(kind, pitch, volume=18) {
      stop();
      const run=active={art,portrait,mode,ctx,items:[],kind,pitch,volume,next:0,last:-100,once:kind==='pulse'};
      if(kind==='mic'){mic.textContent='Stop microphone';mic.setAttribute('aria-pressed','true');}
      playback(play,!run.once && !reduced.matches);
      if(portrait){
        status.textContent='Loading photographs…';
        pictures ??= Array.from({length:27},(_,i)=>{
          const image=new Image();
          image.src=base+'self-'+(i+1)+'.webp';
          return image;
        });
        await Promise.allSettled(pictures.map(p=>p.decode()));
        if(active!==run)return;
        run.photos=pictures.filter(p=>p.naturalWidth);
        if(!run.photos.length){stop();status.textContent='Photographs unavailable. Open the original in Snap!';return;}
      }
      status.textContent='Simulated sound';
      if(kind==='mic')return listen(run);
      if(!run.once && !reduced.matches){
        if(portrait)for(let i=0;i<3;i++){fragment(run,volume);run.items[i].life=6+i*4;}
        else {
          burst(run,20,330);
          for(const p of run.items)for(let i=0;i<5;i++){
            p.trail.push([p.x,p.y]);p.x+=p.vx;p.y+=p.vy;
            p.vx*=.97;p.vy=p.vy*.97+.5;
          }
        }
      }
      if(run.once || reduced.matches){
        if(portrait)for(let i=0;i<4;i++)fragment(run,volume);
        else if(reduced.matches)burst(run,volume,pitch||700);
        if(reduced.matches){
          if(!portrait)for(const p of run.items){p.x+=4*p.vx;p.y+=4*p.vy;}
          run.next=Infinity;
        }
      }
      loop(run);
    }
    select($('.modes',art),i=>{
      mode=i;
      if(active?.art===art && !active.once){active.mode=i;return;}
      begin('pulse');
    });
    starters.set(art,()=>begin('simulate'));
    play.onclick=()=>{
      if(active?.art===art && !active.once){paused.add(art);stop();}
      else {paused.delete(art);begin('simulate');}
    };
    mic.onclick=()=>{
      paused.delete(art);
      begin(active?.art===art && active.kind==='mic'?'simulate':'mic');
    };
    function pulse(pitch=650,volume=18){
      if(active?.art!==art || active.once)return begin('pulse',pitch,volume);
      if(portrait){
        if(active.photos && active.items.length<7)fragment(active,volume);
      } else if(active.items.length<240)burst(active,volume,pitch);
    }
    canvas.onclick=e=>{
      const rect=canvas.getBoundingClientRect();
      pulse(1500*(1-(e.clientY-rect.top)/rect.height),5+30*(e.clientX-rect.left)/rect.width);
    };
    canvas.onkeydown=e=>{
      if(e.key===' ' || e.key==='Enter'){
        e.preventDefault();
        if(!e.repeat)pulse();
      }
      if(['1','2','3'].includes(e.key))$('.modes',art).children[+e.key-1].click();
    };
  });
  function motion() {
    finishDrawing();stop();
    if(reduced.matches){pen.clearRect(0,0,1440,1080);elapsed=0;}
    drawingPlay.hidden=reduced.matches;
    $('.replay').hidden=reduced.matches;
    document.querySelectorAll('.mic').forEach(b=>b.hidden=reduced.matches);
    resumeVisible();
  }
  motion();
  reduced.addEventListener('change',motion);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stop();finishDrawing();}else resumeVisible();
  });
  window.addEventListener('pagehide',stop);
})();
