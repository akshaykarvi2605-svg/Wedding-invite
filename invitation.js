(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => motion.matches ? 'instant' : 'smooth';
  const clamp = (v, min=0, max=1) => Math.max(min, Math.min(max,v));
  const canonical = 'https://akshaykarvi2605-svg.github.io/Wedding-invite/';
  const endpoint = 'https://akshay-yashada-blessings.justguppy64.chatgpt.site/api/blessings';

  const menu = $('menu'), menuButton = $('menuToggle');
  function showMenu(open) {
    menu.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
  }
  menuButton.onclick = () => showMenu(menu.hidden);
  document.addEventListener('click', e => {
    if (e.target.closest('#menu a') || (!menu.contains(e.target) && !menuButton.contains(e.target))) showMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { showMenu(false); menuButton.focus(); }
  });
  let progressFrame;
  function updateProgress(){
    progressFrame = 0;
    const total = document.documentElement.scrollHeight - innerHeight;
    $('progress').style.transform = 'scaleX(' + clamp(total > 0 ? scrollY / total : 0) + ')';
  }
  function scheduleProgress(){ if(!progressFrame) progressFrame=requestAnimationFrame(updateProgress); }
  window.addEventListener('scroll', scheduleProgress, {passive:true});
  window.addEventListener('resize', scheduleProgress);
  updateProgress();

  const audio = $('score'), music = $('music');
  function soundState() {
    const playing = !audio.paused;
    music.setAttribute('aria-pressed',String(playing));
    music.querySelector('span').textContent = playing ? 'Sound on' : 'Sound off';
  }
  audio.volume=.38;
  audio.addEventListener('play',soundState); audio.addEventListener('pause',soundState);
  music.onclick=async()=>{
    if(!audio.paused){ audio.pause(); soundState(); return; }
    try { await audio.play(); } catch { music.querySelector('span').textContent='Retry sound'; }
  };

  const entrance = $('entrance'), curtains = $('curtains'), sheet = $('coupleSheet');
  let partAmount = 0, curtainDrag = null, revealTimer;
  let entered = false, focusOnReveal = false;

  function drawCurtains(amount) {
    partAmount = clamp(amount);
    for (const curtain of curtains.children) {
      curtain.style.transform = `translateX(-${partAmount * 99}%) scaleX(${1 - .16 * partAmount})`;
    }
    sheet.style.opacity = String(clamp((partAmount - .12) / .85));
  }
  function finishEntrance() {
    clearTimeout(revealTimer);
    entered = true;
    curtains.classList.add('settling');
    drawCurtains(1);
    entrance.classList.add('unveiled');
    sheet.inert = false;
    sheet.removeAttribute('aria-hidden');
    if (focusOnReveal || document.activeElement === curtains) $('coupleTitle').focus({preventScroll:true});
    focusOnReveal = false;
    curtains.inert = true;
    curtains.style.pointerEvents = 'none';
  }
  function scheduleReveal() {
    clearTimeout(revealTimer);
    if (!entered && !curtainDrag) revealTimer = setTimeout(finishEntrance, motion.matches ? 0 : 190);
  }
  curtains.onclick = finishEntrance;
  curtains.onpointerdown = e => {
    if (entered || !e.isPrimary || e.button !== 0) return;
    clearTimeout(revealTimer);
    curtains.classList.remove('settling');
    const middle = curtains.getBoundingClientRect().left + curtains.clientWidth / 2;
    curtainDrag = {id:e.pointerId, x:e.clientX, dir:e.clientX < middle ? -1 : 1, start:partAmount};
    curtains.setPointerCapture(e.pointerId);
  };
  curtains.onpointermove = e => {
    if (curtainDrag?.id === e.pointerId)
      drawCurtains(curtainDrag.start + (e.clientX - curtainDrag.x) * curtainDrag.dir / (curtains.clientWidth * .4));
  };
  curtains.onpointerup = curtains.onpointercancel = e => {
    if (curtainDrag?.id !== e.pointerId) return;
    curtainDrag = null;
    finishEntrance();
  };

  document.documentElement.classList.remove('prelude');
  const cover=$('cover'), union=$('union'), skip=$('skipScene');
  let animationEnd,loadingTimer,cue=0;
  for(let i=0;i<21;i++){
    const flake=document.createElement('i');
    flake.style.cssText='--x:'+((i*43+4)%101)+'%;--size:'+(3+(i*7%9))+'px;--duration:'+(8+i%7)+'s;--offset:-'+(i*1.76%14)+'s';
    $('sky').appendChild(flake);
  }
  function finishScene(){
    ++cue;
    clearTimeout(animationEnd);
    clearTimeout(loadingTimer);
    cover.classList.remove('playing','staging','paused');
    skip.hidden=true;
    union.disabled=motion.matches;
    $('openInvite').removeAttribute('tabindex');
  }
  // Paint the visible parts of the same embrace on separate planes once.
  // The wrist, the palm and the thumb then travel on compositor transforms.
  function prepareGesture(picture){
    if (union.querySelector('.grip')) return;
    const body=document.createElement('span');
    body.className='grip';
    body.setAttribute('aria-hidden','true');
    function plane(name,x,w) {
      const c=document.createElement('canvas');
      c.width=w; c.height=615; c.className=name;
      c.style.left=(100*x/1660)+'%';c.style.width=(100*w/1660)+'%';
      const ctx=c.getContext('2d');
      ctx.translate(-x,0);
      const wrap=document.createElement('span');wrap.className=name+'-plane';wrap.append(c);body.append(wrap);
      return ctx;
    }
    function fill(ctx,curve,style){
      ctx.fillStyle=style;ctx.fill(new Path2D(curve));
    }
    function art(ctx,path){
      ctx.save();ctx.clip(new Path2D(path));ctx.drawImage(picture,0,0,1660,615);ctx.restore();
    }
    function shade(ctx,p,colors){
      const g=ctx.createLinearGradient(...p);
      colors.forEach(([k,v])=>g.addColorStop(k,v));return g;
    }
    // The palms overlap in the illustration. Extend the concealed edges
    // with nearby skin texture, keeping the original contour at the wrist.
    const palm=plane('palm',500,1160);
    const heel='M574 433 C595 395 656 393 713 347 Q762 305 801 263 L914 281 L963 441 L926 487 C867 511 818 572 757 573 Q694 568 614 504 Q568 466 574 433 Z';
    palm.save();
    palm.clip(new Path2D(heel));
    palm.drawImage(picture,826,246,251,152,555,236,449,370);
    const tone=shade(palm,[787,279,820,566],[
      [0,'#9a3e15d9'],[.31,'#dc7844d9'],[.6,'#ed9e60bf'],[.85,'#b25c2ccc'],[1,'#7b2d0ad9']
    ]);
    palm.fillStyle=tone;palm.fillRect(500,205,485,410);
    fill(palm,'M618 395 Q750 351 870 458 Q750 342 618 395', '#9b361c70');
    fill(palm,'M744 309 Q801 352 811 404 Q809 346 744 309', '#99361566');
    const hollow=palm.createRadialGradient(672,453,42,672,453,171);
    hollow.addColorStop(0,'#601b09ba');hollow.addColorStop(.91,'#8a2e1000');
    palm.fillStyle=hollow;palm.fillRect(531,301,370,296);
    palm.restore();
    art(palm,'M856 148 L1166 0 H1660 V615 H966 L917 508 L914 460 Q909 391 869 345 Q845 317 801 289 L797 265 Z');
    const curl=plane('curl',485,360);
    const shadeFinger=shade(curl,[628,401,581,456],[[0,'#df8249'],[.48,'#b45325'],[1,'#7b280e']]);
    fill(curl,'M636 386 C598 396 533 422 560 456 C565 465 577 473 589 474 Q596 495 625 507 Q639 533 672 538 Q693 556 714 558 L762 566 L769 493 L673 443 Z',shadeFinger);
    fill(curl,'M571 464 Q583 435 623 417 Q595 435 589 473Z','#60160577');
    fill(curl,'M597 484 Q604 462 640 452 Q619 464 627 507Z','#59140477');
    art(curl,'M579 421 Q607 395 636 386 C651 379 672 393 665 412 C684 399 715 403 714 439 Q738 429 747 468 C760 463 776 475 773 494 Q765 533 764 574 L717 580 L669 535 Q653 498 609 458 Q586 441 580 421');
    const blue=plane('beneath',0,930);
    const bridge='M590 209 C647 223 720 233 767 261 Q806 287 852 335 L760 357 L584 285 Z';
    blue.save();blue.clip(new Path2D(bridge));
    blue.drawImage(picture,445,202,177,152,570,199,310,174);
    fill(blue,bridge,shade(blue,[666,231,645,296],[[0,'#77738833'],[1,'#2d233ade']]));
    blue.restore();
    const knuckle='M0 0 H602 L611 214 Q581 251 644 276 Q677 288 749 281 Q781 280 793 290 C832 319 856 334 870 356 C899 411 914 447 909 503 L893 518 L873 506 L843 615 H765 L768 563 Q786 479 756 455 C716 410 683 372 639 382 Q612 387 573 421 Q582 440 616 467 Q661 506 664 543 L657 580 H0 Z';
    // The shadow here comes from the inside of the curled fingers.
    const hollowBlue='M558 381 Q669 305 783 420 L773 502 C725 442 662 349 570 424 Z';
    blue.save();
    blue.clip(new Path2D(hollowBlue));
    blue.drawImage(picture,540,308,195,66,550,341,250,185);
    fill(blue,hollowBlue,shade(blue,[666,346,619,424],[[0,'#39324477'],[.68,'#241b31de'],[1,'#190e24']]));
    blue.restore();
    art(blue,knuckle);
    blue.save();
    blue.globalCompositeOperation='source-atop';
    const ridge=blue.createRadialGradient(678,273,2,678,273,103);
    ridge.addColorStop(0,'#88869f');ridge.addColorStop(1,'#89849a00');
    blue.fillStyle=ridge;blue.fillRect(575,198,209,172);
    blue.restore();
    const thumb=plane('caress',603,467);
    art(thumb,'M624 245 Q630 232 672 230 L735 190 L854 202 L915 253 L876 338 Q870 342 861 337 L796 287 Q776 278 748 277 Q659 289 636 257 Q624 252 624 245');
    union.append(body);
  }

  const paint=union.querySelector('img');
  function prepare(){
    const parts=[paint,document.querySelector('.witnesses img')];
    return Promise.all(parts.map(img=>img.decode ? img.decode() : new Promise((resolve,reject)=>{
      if(img.complete)return img.naturalWidth?resolve():reject();
      img.addEventListener('load',resolve,{once:true});
      img.addEventListener('error',reject,{once:true});
    }))).then(()=>prepareGesture(paint));
  }
  function playScene(){
    finishScene();
    if(motion.matches) return;
    const id=cue;
    cover.classList.add('staging');
    // Commit the reset before a replay, including a tap during the approach.
    void cover.offsetWidth;
    skip.hidden=false;
    union.disabled=true;
    $('openInvite').tabIndex=-1;
    loadingTimer=setTimeout(finishScene,4500);
    prepare().then(()=>requestAnimationFrame(()=>{
      if(id!==cue)return;
      clearTimeout(loadingTimer);
      cover.classList.replace('staging','playing');
      animationEnd=setTimeout(finishScene,6200);
    })).catch(()=>{if(id===cue)finishScene()});
  }
  cover.addEventListener('animationend',e=>{
    if(e.animationName==='lift-blessing' && e.target===union && cover.classList.contains('playing'))finishScene();
  });
  skip.onclick=()=>{finishScene();$('openInvite').focus({preventScroll:true})};
  union.onclick=playScene;
  $('replayScene').onclick=()=>{
    cover.scrollIntoView({behavior:'instant'});
    playScene();
  };
  $('replay').onclick=()=>{
    history.replaceState(null,'',location.pathname+location.search+'#cover');
    location.reload();
  };
  $('openInvite').addEventListener('click',()=>{focusOnReveal=true;finishScene()});
  if(!location.hash || location.hash==='#cover')playScene();else finishScene();
  motion.addEventListener?.('change',finishScene);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting){finishScene();cover.classList.add('paused')}
      else cover.classList.remove('paused');
    }).observe(cover);
  }
  if ('IntersectionObserver' in window) {
    const arrival = new IntersectionObserver(([entry]) => {
      entrance.classList.toggle('in-view',entry.isIntersecting);
      if (entry.isIntersecting) scheduleReveal();
      else clearTimeout(revealTimer);
    }, {rootMargin:'0px 0px -25% 0px'});
    arrival.observe(entrance);
  } else {
    finishEntrance();
  }
  const petals = entrance.querySelector('.petals');
  for (let i=0;i<7;i++) {
    const petal = document.createElement('i');
    petal.style.left = (8 + i * 13) + '%';
    petal.style.setProperty('--delay',(-1.37 * i) + 's');
    petals.append(petal);
  }

  const roll=$('roll'), tassel=$('tassel');
  let amount=0,rollDrag=null,suppressClick=false;
  const minRoll=35, maxRoll=224;
  function setRoll(value,animate=false) {
    amount=clamp(value);
    roll.style.transition=animate&&!motion.matches?'height .45s ease':'none';
    roll.style.height=(minRoll+amount*(maxRoll-minRoll))+'px';
    roll.setAttribute('aria-hidden',String(amount<.98));
    $('unroll').textContent=amount>.98?'Hide details':'Ceremony details';
  }
  function toggleRoll(){setRoll(amount>.98?0:1,true);}
  tassel.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const shown=(roll.getBoundingClientRect().height-minRoll)/(maxRoll-minRoll);
    setRoll(shown);rollDrag={id:e.pointerId,y:e.clientY,start:amount};suppressClick=false;tassel.setPointerCapture(e.pointerId);
  };
  tassel.onpointermove=e=>{
    if(rollDrag?.id!==e.pointerId)return;
    const delta=e.clientY-rollDrag.y;
    if(Math.abs(delta)>4)suppressClick=true;
    setRoll(rollDrag.start+delta/(maxRoll-minRoll));
  };
  tassel.onpointerup=tassel.onpointercancel=e=>{if(rollDrag?.id===e.pointerId){rollDrag=null;if(e.type==='pointercancel')suppressClick=true;}};
  tassel.onclick=e=>{if(!suppressClick||e.detail===0)toggleRoll();suppressClick=false;};
  tassel.onkeydown=e=>{
    const changes={ArrowDown:amount+.1,ArrowUp:amount-.1,Home:0,End:1};
    if(e.key in changes){e.preventDefault();setRoll(changes[e.key]);}
  };
  $('unroll').onclick=toggleRoll;setRoll(0);

  const tickNodes=[...document.querySelectorAll('.count b')], ceremony=Date.parse('2027-02-28T12:14:00+05:30');
  function tick(){
    const seconds=Math.max(0,Math.floor((ceremony-Date.now())/1000));
    const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
    values.forEach((v,i)=>{tickNodes[i].textContent=String(v).padStart(2,'0');});
    if(!seconds) $('clockTitle').textContent='The wedding day has arrived.';
  }
  tick();setInterval(()=>{if(!document.hidden)tick();},1000);document.addEventListener('visibilitychange',tick);
  const deck=$('deck'),cards=[...deck.querySelectorAll('article')];
  let deckIndex=0, deckFrame;
  function syncDeck(){
    deckFrame=0;
    const center=deck.getBoundingClientRect().left+deck.clientWidth/2;
    const gaps=cards.map(card=>Math.abs(card.getBoundingClientRect().left+card.offsetWidth/2-center));
    deckIndex=gaps.indexOf(Math.min(...gaps));$('cardStatus').textContent=(deckIndex+1)+' of '+cards.length;
    $('cardPrev').disabled=deckIndex===0;$('cardNext').disabled=deckIndex===cards.length-1;
  }
  function toCard(index){
    const c=cards[clamp(index,0,cards.length-1)];
    deck.scrollBy({left:c.getBoundingClientRect().left+c.offsetWidth/2-deck.getBoundingClientRect().left-deck.clientWidth/2,behavior:behavior()});
  }
  deck.onscroll=()=>{if(!deckFrame)deckFrame=requestAnimationFrame(syncDeck);};
  $('cardPrev').onclick=()=>toCard(deckIndex-1);$('cardNext').onclick=()=>toCard(deckIndex+1);
  deck.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();toCard(deckIndex+(e.key==='ArrowRight'?1:-1));}};
  window.addEventListener('resize',syncDeck);syncDeck();

  const foil=$('foil'), card=$('scratchCard'),note=$('hiddenNote'),ctx=foil.getContext('2d',{willReadFrequently:true});
  let scratchId=null,last=null,checkTime=0,read=false,touched=false;
  foil.width=648;foil.height=400;
  function paintFoil(texture){
    if(touched||read||!ctx)return;
    ctx.globalCompositeOperation='source-over';ctx.fillStyle='#cba559';ctx.fillRect(0,0,648,400);
    if(texture)ctx.drawImage(texture,0,0,648,400);
    ctx.strokeStyle='#735025';ctx.lineWidth=1;ctx.strokeRect(18,18,612,364);
    ctx.fillStyle='#553517';ctx.textAlign='center';ctx.font='italic 500 52px Cormorant,Georgia,serif';ctx.fillText('A note for you',324,210);
    ctx.strokeStyle='#795b32';ctx.beginPath();ctx.moveTo(288,241);ctx.lineTo(360,241);ctx.stroke();
  }
  paintFoil();
  const texture=new Image();texture.onload=()=>{paintFoil(texture);document.fonts?.ready.then(()=>paintFoil(texture));};
  function loadFoil(){texture.src='assets/foil.webp';}
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){loadFoil();io.disconnect();}},{rootMargin:'400px'});io.observe(card);}else loadFoil();
  function revealNote(){read=true;card.classList.add('revealed');note.removeAttribute('aria-hidden');$('revealNote').textContent='Note revealed';$('revealNote').disabled=true;}
  function scratchPoint(e){
    const rect=foil.getBoundingClientRect(), dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2;
    const angle=2*Math.PI/180, x=(dx*Math.cos(angle)-dy*Math.sin(angle))/foil.clientWidth+.5,y=(dx*Math.sin(angle)+dy*Math.cos(angle))/foil.clientHeight+.5;
    return [x*foil.width,y*foil.height];
  }
  function erase(e){
    if(read||!ctx)return;
    touched=true;const p=scratchPoint(e);
    ctx.globalCompositeOperation='destination-out';ctx.lineWidth=55;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(...(last||p));ctx.lineTo(p[0]+.01,p[1]+.01);ctx.stroke();last=p;
  }
  function coverage(){
    if(read||!ctx)return;
    const data=ctx.getImageData(0,0,foil.width,foil.height).data;
    let erased=0,total=0;
    for(let y=5;y<foil.height;y+=12){for(let x=5;x<foil.width;x+=12){if(data[(y*foil.width+x)*4+3]<64)erased++;total++;}}
    if(erased/total>.54)revealNote();
  }
  foil.onpointerdown=e=>{if(read||!e.isPrimary||e.button!==0)return;scratchId=e.pointerId;last=null;foil.setPointerCapture(e.pointerId);erase(e);};
  foil.onpointermove=e=>{if(scratchId!==e.pointerId)return;const events=e.getCoalescedEvents?.();(events?.length?events:[e]).forEach(erase);if(performance.now()-checkTime>180){checkTime=performance.now();coverage();}};
  foil.onpointerup=foil.onpointercancel=e=>{if(e.pointerId===scratchId){scratchId=null;last=null;coverage();}};
  $('revealNote').onclick=revealNote;

  function openDoors(){
    const open=!$('doorframe').classList.contains('doors-open');
    $('doorframe').classList.toggle('doors-open',open);$('address').inert=!open;$('address').setAttribute('aria-hidden',String(!open));
    $('doorHit').hidden=open;$('openDoors').textContent=open?'Hide address':'View address';$('openDoors').setAttribute('aria-expanded',String(open));
    if(open)$('address').querySelector('a').focus({preventScroll:true});
  }
  $('openDoors').onclick=openDoors;$('doorHit').onclick=openDoors;
  let sending=false, pending=null;
  $('blessForm').onsubmit=async e=>{
    e.preventDefault();if(sending)return;
    const name=$('guest').value.trim(),message=$('wish').value.trim(),status=$('wishStatus');
    if(!name||!message){status.textContent='Please add your name and a blessing.';return;}
    if(!pending||pending.name!==name||pending.message!==message)pending={name,message,receipt:crypto.randomUUID()};
    sending=true;$('sendWish').disabled=true;status.textContent='Sending your blessing…';
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pending),signal:controller.signal});
      if(!res.ok)throw Error('Unavailable');
      const saved=await res.json();if(!saved.saved||saved.receipt!==pending.receipt)throw Error('Unconfirmed');
      $('blessForm').reset();pending=null;status.textContent='Thank you. Your blessing has been saved for Akshay and Yashada.';
    } catch{status.textContent='Your blessing could not be confirmed. Your words are still here. Please try again.';}
    finally{clearTimeout(timeout);sending=false;$('sendWish').disabled=false;}
  };
  $('share').onclick=async()=>{
    const status=$('shareStatus');status.textContent='';
    try{
      if(navigator.share){await navigator.share({title:'Akshay & Yashada · Wedding Invitation',url:canonical});}
      else if(navigator.clipboard){await navigator.clipboard.writeText(canonical);status.textContent='Invitation link copied.';}
      else status.textContent=canonical;
    } catch(error){if(error.name!=='AbortError')status.textContent=canonical;}
  };
  if(!location.hash)history.scrollRestoration='manual';
})();

