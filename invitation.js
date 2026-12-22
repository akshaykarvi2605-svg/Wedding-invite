(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => motion.matches ? 'instant' : 'smooth';
  const clamp = (v, min=0, max=1) => Math.max(min, Math.min(max,v));
  const canonical = 'https://akshaykarvi2605-svg.github.io/Wedding-invite/';

  const isSealed=()=>document.documentElement.classList.contains('sealed');
  const menu = $('menu'), menuButton = $('menuToggle');
  function showMenu(open) {
    if(open && isSealed())return;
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

  // Keep the guest's choice separate from a pause caused by leaving the page.
  const audio=$('score'), music=$('music'), soundLabel=music.querySelector('span');
  let wanted=true, focused=document.hasFocus(), away=false, frozen=false, attempt=0;
  let pending=false, waitingForTap=false;
  const foreground=()=>focused && !document.hidden && !away && !frozen;
  function showSound(label){
    soundLabel.textContent=label;
    const audible=!audio.paused && !audio.muted && foreground() && wanted;
    music.setAttribute('aria-pressed',String(audible));
    music.title=audible?'Pause music':'Play music';
  }
  function pauseSound(){
    ++attempt;
    pending=false;
    audio.pause();
    showSound(wanted?'Paused':'Sound off');
  }
  function playSound(){
    if(!wanted || !foreground() || pending || !audio.paused)return;
    const id=++attempt;
    pending=true;
    waitingForTap=false;
    audio.muted=false;
    if(audio.error)audio.load();
    const denied=err=>{
      if(id!==attempt)return;
      pending=false;
      waitingForTap=true;
      showSound(err.name==='NotAllowedError'?'Music':'Retry music');
    };
    try{audio.play()?.catch(denied)}catch(err){denied(err)}
  }
  audio.volume=.58;
  audio.addEventListener('play',()=>{
    if(!wanted || !foreground())pauseSound();
  });
  audio.addEventListener('playing',()=>{
    if(!wanted || !foreground()){pauseSound();return}
    if(audio.paused)return;
    pending=false;
    waitingForTap=false;
    showSound('Sound on');
    music.closest('.mast').classList.add('has-sound');
  });
  audio.addEventListener('pause',()=>{
    if(audio.paused)showSound(wanted && !foreground()?'Paused':'Sound off');
  });
  audio.addEventListener('error',()=>{
    pending=false;
    if(wanted)showSound('Retry music');
  });
  function syncPlayback(){
    if(!foreground())pauseSound();
    else if(wanted && waitingForTap)showSound('Music');
    else if(wanted)playSound();
  }
  window.addEventListener('blur',()=>{focused=false;syncPlayback()});
  window.addEventListener('focus',()=>{focused=true;syncPlayback()});
  window.addEventListener('pagehide',()=>{away=true;syncPlayback()});
  window.addEventListener('pageshow',()=>{away=false;focused=document.hasFocus();syncPlayback()});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)focused=document.hasFocus();
    syncPlayback();
  });
  document.addEventListener('freeze',()=>{frozen=true;syncPlayback()});
  document.addEventListener('resume',()=>{frozen=false;focused=document.hasFocus();syncPlayback()});
  music.addEventListener('click',()=>{
    if(!audio.paused || pending){
      wanted=false;
      pauseSound();
    }else{
      wanted=true;
      playSound();
    }
  });
  // On a browser that requires activation, play within the actual guest gesture.
  function allowSound(event){
    if(isSealed() || !event.isTrusted || music.contains(event.target) || $('startInvite').contains(event.target))return;
    if(event.type==='keydown' && (event.ctrlKey || event.altKey || event.metaKey || event.repeat || !['Enter',' '].includes(event.key)))return;
    if(waitingForTap && wanted)playSound();
  }
  for(const type of ['touchend','click','keydown']){
    document.addEventListener(type,allowSound,{capture:true,passive:true});
  }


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
    cancelAnimationFrame(gestureFrame);
    if(rig && (cover.classList.contains('playing')||union.disabled))render(3800);
    cover.classList.remove('playing','staging','paused');
    skip.hidden=true;
    union.disabled=!handCtx;
    $('openInvite').removeAttribute('tabindex');
  }
  // The invitation stays readable while the opening art loads.
  const canvas=union.querySelector('.gesture');
  const handCtx=canvas.getContext('2d',{alpha:true});
  const detail=union.querySelector('.held');
  const reach=new Image(), palm=new Image();
  reach.src='assets/reach.webp';palm.src='assets/parvati.webp';
  let gestureFrame=0,rig;
  const outputScale=Math.min(1,Math.max(0.70,Math.ceil(union.clientWidth*Math.min(devicePixelRatio || 1,2.6)*1.13)/1660));
  canvas.width=Math.round(1660*outputScale);
  canvas.height=Math.round(1135*outputScale);
  function prepare(){
    return Promise.all([reach,palm,detail,cover.querySelector('.witnesses img')].map(img=>img.decode ? img.decode() : new Promise((resolve,reject)=>{
      if(img.complete)return img.naturalWidth?resolve():reject();
      img.addEventListener('load',resolve,{once:true});
      img.addEventListener('error',reject,{once:true});
    }))).then(()=>{if(!rig)rig=makeRig()});
  }
  const rad=Math.PI/180;
  const ease=(x)=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(x,y,t)=>x+(y-x)*t;
  // Source coordinates are in the two paintings. Precut once at real joints.
  function piece(img,outline,x,y,w,h,feather) {
    const surface=document.createElement('canvas'); surface.width=w;surface.height=h;
    const brush=surface.getContext('2d');
    brush.translate(-x,-y);
    if(outline)brush.clip(new Path2D(outline));
    brush.drawImage(img,0,0);
    if(img===palm && w===1414){
      const fade=brush.createLinearGradient(0,730,0,884);
      fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
      brush.globalCompositeOperation='destination-in';brush.fillStyle=fade;brush.fillRect(x,y,w,h);
    }
    if(feather){
      const fade=brush.createLinearGradient(...feather);
      fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
      brush.globalCompositeOperation='destination-in';
      brush.fillStyle=fade;brush.fillRect(x,y,w,h);
    }
    return (y0=y,y1=y+h)=>handCtx.drawImage(surface,0,y0-y,w,y1-y0,x,y0,w,y1-y0);
  }
  function makeRig(){
    const base=piece(palm,'M605 0 H1774 V887 H740 L628 649 L533 639 L461 585 L399 511 L387 392 L550 314 L615 244 Z',360,0,1414,887);
    const blessing=piece(palm,'M240 60 H740 L819 281 L698 321 Q611 329 550 301 L204 303 Z',225,60,600,280,[733,253,615,262]);
    const back=piece(reach,'M0 0 H804 L784 322 L796 414 H593 L585 370 L563 356 L508 393 L492 452 H0 Z',0,0,1100,479);
    const blueTip=piece(reach,'M700 244 L843 185 L1050 200 L1065 585 H760 L721 350 Z',700,175,368,415,[718,275,773,275]);
    const blueThumb=piece(reach,'M466 314 L489 288 L593 303 L605 380 L721 497 L714 590 H497 L456 390 Z',350,275,380,320,[524,308,524,337]);
    const open=[
     'M10 420 L469 356 L412 493 Q365 505 302 534 L161 555 L7 550 Z',
     'M8 609 L213 551 L290 538 L410 494 L463 546 Q394 581 365 589 L267 613 L30 676 Z',
     'M100 662 Q137 628 309 604 L380 585 L454 548 L513 570 L461 614 L381 649 L275 692 L155 709 L99 710Z',
     'M260 700 L341 655 L394 648 L452 615 L527 573 L621 582 L625 680 L444 728 H265Z'
    ];
    // Finger centre lines from the metacarpal joint through both knuckles to the tip.
    const digits=[
      [[427,447],[287,490],[183,505],[77,518],37],
      [[469,520],[311,572],[186,602],[70,631],38],
      [[511,574],[383,618],[273,646],[169,670],36],
      [[569,606],[477,648],[404,675],[319,696],32]
    ].map(([a,b,c,d,r],i)=>({points:[a,b,c,d],r,paint:piece(palm,open[i],0,340,640,406)}));
    return {base,blessing,back,blueTip,blueThumb,digits};
  }
  function hinge(p,x,y,a){
    handCtx.save();handCtx.translate(x,y);handCtx.rotate(a*rad);handCtx.translate(-x,-y);p();handCtx.restore();
  }
  // Orthographic projection of the three phalanges bending into the palm.
  // Positive depth turns the nail bed toward the viewer on the return stroke.
  function solveFinger(d,i,f){
    const pts=[d.points[0]];
    for(let j=0;j<3;j++){
      const a=d.points[j],b=d.points[j+1],q=pts[j];
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      const yaw=mix(Math.atan2(dy,-dx),[-1,9,12,14][i]*rad,f);
      const bend=[16,[60,79,72,44][i],141][j]*rad*f;
      const spread=[-15,-22,-24,-23][i]*rad;
      const across=len*Math.cos(bend),rise=len*Math.sin(bend)*Math.sin(spread);
      pts.push([q[0]-Math.cos(yaw)*across+Math.sin(yaw)*rise,q[1]+Math.sin(yaw)*across+Math.cos(yaw)*rise,(q[2]||0)+len*Math.sin(bend)*Math.cos(spread)]);
    }
    return pts;
  }
  // Foreshortened sections share round knuckles. The same texture stays on
  // the palmar surface as the nail side turns into view.
  function finger(d,i,f){
    if(!f){d.paint();return;}
    const points=solveFinger(d,i,f);
    for(let k=0;k<3;k++){
      const a=points[k],b=points[k+1];
      const x=d.points[k],y=d.points[k+1];
      const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),orig=Math.atan2(y[1]-x[1],y[0]-x[0]);
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]),full=Math.hypot(y[0]-x[0],y[1]-x[1]);
      const r=d.r*(1.09-.062*k);
      
      handCtx.save();handCtx.translate(...a.slice(0,2));handCtx.rotate(ang);
      handCtx.beginPath();
      handCtx.arc(len,0,r,-Math.PI/2,Math.PI/2);
      handCtx.arc(0,0,r,Math.PI/2,Math.PI*1.5);
      handCtx.closePath();handCtx.clip();
      const skin=handCtx.createLinearGradient(0,-r,0,r);
      ['#5b1a0c','#ba532b','#e5844a','#aa4821','#70250e'].forEach((v,j)=>skin.addColorStop(j/4,v));
      handCtx.save();handCtx.globalAlpha=ease((f-.26)/.33);handCtx.fillStyle=skin;handCtx.fillRect(-r,-r,len+2*r,2*r);handCtx.restore();
      const turn=ease((f-.47)/.34);
      handCtx.save();handCtx.globalAlpha=1-(k===0?0:k===1?ease((f-.58)/.38):turn);
      handCtx.scale(len/full,1);handCtx.rotate(-orig);handCtx.translate(-x[0],-x[1]);d.paint();handCtx.restore();
      if(k===2 && turn>0){
        // The nail and mehndi on the outside of the distal phalanx.
        handCtx.save();handCtx.translate(len,0);handCtx.globalAlpha=turn;
        // The outer skin wraps at the joint instead of stopping at the nail.
        handCtx.scale(r/26,r/26);
        const length=len*26/r;
        const tan=handCtx.createLinearGradient(0,-26,0,26);
        ['#69240d','#b64f27','#e1844b','#efa161','#bc582e','#742810'].forEach((v,n)=>tan.addColorStop(n/5,v));
        handCtx.fillStyle=tan;handCtx.fillRect(-length-29,-27,length+60,55);
        handCtx.save();
        handCtx.rotate(.65);
        handCtx.beginPath();handCtx.moveTo(-53,12);handCtx.quadraticCurveTo(-41,-8,-6,-21);handCtx.bezierCurveTo(16,-29,33,-2,19,10);handCtx.lineTo(-20,45);
        handCtx.bezierCurveTo(-37,51,-59,27,-53,12);handCtx.closePath();handCtx.clip();
        handCtx.drawImage(detail,561,361,130,115,-80,-47,130,115);
        handCtx.restore();
        // Continue the henna down the finger and round the joint.
        handCtx.save();
        handCtx.globalAlpha=turn*.58;
        handCtx.beginPath();handCtx.rect(-length-14,-20,Math.max(0,length-16),40);handCtx.clip();
        handCtx.drawImage(palm,132,578,74,42,-length-14,-22,Math.max(0,length-15),39);
        handCtx.restore();
        const occlusion=handCtx.createLinearGradient(-length-26,0,0,0);
        occlusion.addColorStop(0,'#500c00a3');occlusion.addColorStop(.49,'#9b31022b');occlusion.addColorStop(.86,'#a4370600');
        handCtx.fillStyle=occlusion;handCtx.fillRect(-length-26,-28,length+26,56);
        handCtx.restore();
      }
      handCtx.restore();
    }
  }
  function render(ms){
    const t=clamp(ms/2460), approach=1-(1-t)**3*(1+3*t);
    const lift=ease((ms-310)/2170), squeeze=ease((ms-2380)/1160);
    const turn=ease((ms-2020)/1210);
    handCtx.setTransform(outputScale,0,0,outputScale,0,0);handCtx.clearRect(0,0,1662,1137);handCtx.translate(0,260);
    function bride(){
      handCtx.translate(1190+(1-approach)*802,342+145*(1-lift)+10*squeeze);
      handCtx.rotate(mix(13,-6,lift)*rad);handCtx.scale(.706,.706);handCtx.translate(-1140,-410);
    }
    function groom(){
      handCtx.translate(306-(1-approach)*798,204-173*(1-lift)-8*squeeze);
      handCtx.rotate(mix(-8,6,lift)*rad);handCtx.scale(.962,.962);handCtx.translate(-334,-190);
    }
    handCtx.save();bride();
    rig.base();
    rig.digits.forEach((d,i)=>finger(d,i,ease((ms-1510-i*86)/1750)));
    handCtx.restore();
    // Shadows fall only on the receiving hand. Their direction and
    // strength follow the moving fingers until the clasp is complete.
    function shadow(x,y,w,h,angle,color){
      handCtx.save();handCtx.translate(x,y);handCtx.rotate(angle*rad);handCtx.scale(w,h);
      handCtx.globalCompositeOperation='source-atop';
      const g=handCtx.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color);g.addColorStop(.66,color);g.addColorStop(1,'#28070b00');
      handCtx.fillStyle=g;handCtx.fillRect(-1,-1,2,2);handCtx.restore();
    }
    const contact=ease((ms-1400)/1100);
    handCtx.save();groom();
    if(contact>0){
      handCtx.globalAlpha=contact;
      shadow(819,370,235,120,35,'#3b060961');
      shadow(578,459,147,71,42,'#3d110d30');
      handCtx.globalAlpha=1;
    }
    rig.back();
    // The fingertips roll under the palm as the upper knuckles turn.
    // Each run begins at the projected end of the previous bone.
    handCtx.save();
    handCtx.translate(826,352);handCtx.rotate(rad*15*turn);handCtx.translate(-826,-352);
    rig.blueTip(175,361);
    const close=ease((ms-2210)/1260);
    let level=358, offset=0;
    for(const [from,to,lean,depth] of [[358,455,.10,.08],[452,590,.23,.305]]){
      handCtx.save();handCtx.translate(offset,level);
      handCtx.transform(1,0,-close*lean,1-depth*close,0,0);handCtx.translate(0,-from);
      rig.blueTip(from,to);
      handCtx.restore();
      level+=(to-from-3)*(1-depth*close);offset-=close*lean*(to-from-3);
    }
    handCtx.restore();
    hinge(rig.blueThumb,533,355,-11*squeeze);
    handCtx.restore();
    handCtx.save();bride();
    handCtx.globalAlpha=contact;
    shadow(511,252,237,71,15,'#3d131965');
    handCtx.globalAlpha=1;
    hinge(rig.blessing,735,274,mix(8,1,ease((ms-1620)/1370)));
    handCtx.restore();
    if(!union.classList.contains('drawn'))union.classList.add('drawn');
  }

  function playScene(){
    finishScene();
    if(motion.matches || !handCtx) return;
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
      render(0);
      cover.classList.replace('staging','playing');
      const timeline=union.getAnimations?.().find(a=>a.animationName==='lift-blessing');
      const start=performance.now();
      function tick(now) {
        if(id!==cue)return;
        const elapsed=timeline?.currentTime??(now-start);
        render(elapsed);
        if(elapsed<3700)gestureFrame=requestAnimationFrame(tick);
      }
      gestureFrame=requestAnimationFrame(tick);
      animationEnd=setTimeout(finishScene,6200);
    })).catch(()=>{if(id===cue)finishScene()});
  }
  cover.addEventListener('animationend',e=>{
    if(e.animationName==='lift-blessing' && e.target===union && cover.classList.contains('playing'))finishScene();
  });
  skip.onclick=()=>{finishScene();$('openInvite').focus({preventScroll:true})};
  function replayBlessing(){
    if(!motion.matches)return playScene();
    // With reduced motion, show just the hand closure on explicit request.
    finishScene();
    if(!handCtx)return;
    const id=cue;
    union.disabled=true;
    loadingTimer=setTimeout(finishScene,4500);
    prepare().then(()=>{
      if(id!==cue)return;
      clearTimeout(loadingTimer);
      const start=performance.now();
      function step(now){
        if(id!==cue)return;
        const elapsed=1660+Math.max(0,now-start);
        if(elapsed>=3540){finishScene();return;}
        render(elapsed);
        gestureFrame=requestAnimationFrame(step);
      }
      gestureFrame=requestAnimationFrame(step);
    }).catch(()=>{if(id===cue)finishScene()});
  }
  union.onclick=replayBlessing;
  $('replayScene').onclick=()=>{
    cover.scrollIntoView({behavior:'instant'});
    replayBlessing();
  };
  $('replay').onclick=()=>{
    history.replaceState(null,'',location.pathname+location.search+'#cover');
    location.reload();
  };
  $('openInvite').addEventListener('click',()=>{focusOnReveal=true;finishScene()});
  // Only this button opens the invitation. Autoplay, focus and a swipe on
  // the artwork must never advance the scene, including with reduced motion.
  $('startInvite').onclick=()=>{
    if(!isSealed())return;
    if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
    document.documentElement.classList.remove('sealed');
    window.scrollTo({top:0,behavior:'instant'});
    playSound();
    playScene();
    cover.focus({preventScroll:true});
    scheduleProgress();
    scheduleRoll();
  };
  if(!isSealed() && scrollY===0)playScene();
  if(!audio.paused && !audio.muted){
    showSound('Sound on');
    music.closest('.mast').classList.add('has-sound');
  }else playSound();
  motion.addEventListener?.('change',()=>{if(!isSealed())finishScene()});
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(isSealed())return;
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

  const roll=$('roll'), tassel=$('tassel'), mount=$('scrollObject').parentElement;
  const mast=document.querySelector('.mast');
  const minRoll=22, maxRoll=roll.firstElementChild.offsetHeight || 224;
  let amount=0,rollDrag=null,suppressClick=false;
  let armed=true,revealDelay=0,rollFrame=0,visibleSince=0;
  function setRoll(value,animate=false,duration=.58) {
    amount=clamp(value);
    roll.style.transition=animate&&!motion.matches?'height '+duration+'s cubic-bezier(.42,.04,.25,1)':'none';
    roll.style.height=(minRoll+amount*(maxRoll-minRoll))+'px';
    const open=amount>.98;
    roll.setAttribute('aria-hidden',String(!open));
    $('unroll').setAttribute('aria-expanded',String(open));
    tassel.setAttribute('aria-expanded',String(open));
    $('unroll').textContent=open?'Hide details':'Ceremony details';
  }
  function cancelReveal(){
    clearTimeout(revealDelay);
    revealDelay=0;
    visibleSince=0;
  }
  function manualRoll(){
    cancelReveal();
    armed=false;
  }
  function toggleRoll(){
    manualRoll();
    setRoll(amount>.98?0:1,true,amount > .98 ? .65 : 1.25);
  }
  tassel.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    manualRoll();
    const shown=(roll.getBoundingClientRect().height-minRoll)/(maxRoll-minRoll);
    setRoll(shown);
    rollDrag={id:e.pointerId,y:e.clientY,start:amount};
    suppressClick=false;
    tassel.setPointerCapture(e.pointerId);
  };
  tassel.onpointermove=e=>{
    if(rollDrag?.id!==e.pointerId)return;
    const delta=e.clientY-rollDrag.y;
    if(Math.abs(delta)>4)suppressClick=true;
    if(suppressClick)setRoll(rollDrag.start+delta/(maxRoll-minRoll));
  };
  tassel.onpointerup=tassel.onpointercancel=e=>{
    if(rollDrag?.id!==e.pointerId)return;
    rollDrag=null;
    if(e.type==='pointercancel')suppressClick=true;
    if(suppressClick)setRoll(amount>=.5?1:0,true);
  };
  tassel.onclick=e=>{if(!suppressClick||e.detail===0)toggleRoll();suppressClick=false};
  tassel.onkeydown=e=>{
    const changes={ArrowDown:amount+.1,ArrowUp:amount-.1,Home:0,End:1};
    if(e.key in changes){e.preventDefault();manualRoll();setRoll(changes[e.key]);}
  };
  $('unroll').onclick=toggleRoll;

  // Measure the reserved space, never the changing height of the rolled paper.
  // Start after a brief rest, or during a slow continuous scroll. Manual changes win.
  function checkRoll(settled=false){
    if(isSealed() || motion.matches || rollDrag || document.hidden){cancelReveal();return}
    const box=mount.getBoundingClientRect();
    const top=mast.getBoundingClientRect().bottom;
    const visible=Math.min(innerHeight,box.bottom)-Math.max(top,box.top);
    if(visible<=0){
      cancelReveal();
      if(!armed || amount!==0)setRoll(0);
      armed=true;
      return;
    }
    if(!armed)return;
    const enough=visible>=.68*Math.min(box.height,innerHeight-top) && box.top>=top-100;
    if(!enough){cancelReveal();return}
    const now=performance.now();
    if(!visibleSince)visibleSince=now;
    const remaining=650-(now-visibleSince);
    if(!settled && remaining>0){
      clearTimeout(revealDelay);
      revealDelay=setTimeout(()=>checkRoll(true),Math.min(240,remaining));
      return;
    }
    cancelReveal();
    armed=false;
    setRoll(1,true,1.85);
  }
  function scheduleRoll(){
    if(rollFrame)return;
    rollFrame=requestAnimationFrame(()=>{rollFrame=0;checkRoll()});
  }
  function initRoll(){
    cancelReveal();
    armed=!motion.matches;
    setRoll(armed?0:1);
    document.documentElement.classList.remove('roll-ready');
    scheduleRoll();
  }
  for(const event of ['scroll','resize','pageshow','hashchange']){
    window.addEventListener(event,scheduleRoll,{passive:true});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)cancelReveal();else scheduleRoll();
  });
  motion.addEventListener?.('change',initRoll);
  initRoll();


  const tickNodes=[...document.querySelectorAll('.count b')], ceremony=Date.parse('2027-02-28T12:14:00+05:30');
  function tick(){
    const seconds=Math.max(0,Math.floor((ceremony-Date.now())/1000));
    const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
    values.forEach((v,i)=>{tickNodes[i].textContent=String(v).padStart(2,'0');});
    if(!seconds) $('clockTitle').closest('section').hidden=true;
  }
  tick();setInterval(()=>{if(!document.hidden)tick();},1000);document.addEventListener('visibilitychange',tick);
  const frame=$('doorframe'), doorHit=$('doorHit');
  let closeTimer,nightObserver;
  // The address and map remain accessible throughout the reveal.
  function revealGarden(){
    nightObserver?.disconnect();
    clearTimeout(closeTimer);
    frame.classList.add('doors-open');
    doorHit.setAttribute('aria-label','Replay the mandap reveal');
  }
  if (typeof IntersectionObserver==='function' && !motion.matches){
    frame.classList.add('waiting');
    doorHit.hidden=false;
    nightObserver=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio>=.38)revealGarden();
    },{threshold:.38});
    nightObserver.observe(frame);
    doorHit.onclick=()=>{
      if(!frame.classList.contains('doors-open'))return revealGarden();
      frame.classList.remove('doors-open');
      doorHit.setAttribute('aria-label','Open the mandap doors');
      closeTimer=setTimeout(revealGarden,1180);
    };
  }
  motion.addEventListener?.('change',()=>{
    if(motion.matches){revealGarden();doorHit.hidden=true;}
  });
  const copyAddress=$('copyAddress'),copyStatus=$('copyStatus');
  let clearCopy;
  copyAddress.onclick=async()=>{
    clearTimeout(clearCopy);
    const source=$('address');
    const lines=Array.from(source.children,node=>node.innerText.trim());
    const fullAddress=lines.join('\n');
    try{
      await navigator.clipboard.writeText(fullAddress);
      copyStatus.textContent='Address copied.';
    }catch{
      const selection=window.getSelection();
      const range=document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();selection.addRange(range);
      copyStatus.textContent='Address selected. Use Copy to save it.';
    }
    clearCopy=setTimeout(()=>{
      copyStatus.textContent='';
    },3400);
  };
  const form=$('rsvpForm'),guest=$('guest'),guests=$('guests'),reply=$('confirmation'),status=$('rsvpStatus');
  const receiptKey='akshay-yashada-rsvp-v1';
  let sending=false,savedCount=0,receipt='',lastName='';
  function readReceipt(){
    try{
      const previous=JSON.parse(localStorage.getItem(receiptKey));
      if(previous && typeof previous.receipt==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(previous.receipt)){
        receipt=previous.receipt;
        savedCount=Number.isInteger(previous.count)&&previous.count>=1&&previous.count<=999?previous.count:0;
      }
    }catch{}
  }
  function remember(){
    // Keep an edit receipt, never the family name, on this browser.
    try{localStorage.setItem(receiptKey,JSON.stringify({receipt,count:savedCount}))}catch{}
  }
  function syncCount(){
    const n=guests.valueAsNumber;
    $('less').disabled=sending||!(n>1);
    $('more').disabled=sending||n>=999;
  }
  function stepBy(delta){
    const n=guests.valueAsNumber;
    guests.value=String(clamp((Number.isInteger(n)?n:0)+delta,1,999));
    syncCount();
  }
  $('less').onclick=()=>stepBy(-1);
  $('more').onclick=()=>stepBy(1);
  guests.oninput=syncCount;
  function showReply(moveFocus=false){
    form.hidden=true;reply.hidden=false;
    $('confirmWithdraw').hidden=true;$('responseOptions').hidden=false;
    $('rsvpTitle').textContent='Thank you!';
    $('result').textContent='Your RSVP is confirmed for '+savedCount+(savedCount===1?' person.':' people.');
    if(moveFocus)$('result').focus({preventScroll:true});
  }
  function showForm(){
    form.hidden=false;reply.hidden=true;
    $('rsvpTitle').innerHTML=savedCount?'Edit your <em>reply.</em>':'Join <em>us.</em>';
    $('sendRsvp').textContent=savedCount?'Update attendance':'Confirm attendance';
    $('stopEdit').hidden=!savedCount;
    guests.value=String(savedCount||1);guest.value=lastName;
    status.textContent='';syncCount();
  }
  readReceipt();
  if(savedCount)showReply();else syncCount();
  $('edit').onclick=()=>{showForm();guest.focus()};
  $('stopEdit').onclick=()=>{status.textContent='';showReply(true)};
  $('withdraw').onclick=()=>{$('responseOptions').hidden=true;$('confirmWithdraw').hidden=false;$('keep').focus({preventScroll:true})};
  $('keep').onclick=()=>{status.textContent='';showReply(true)};
  $('remove').onclick=()=>saveReply(true);
  form.onsubmit=e=>{e.preventDefault();saveReply(false)};
  async function saveReply(withdraw){
    if(sending||(!withdraw&&form.hidden)||(withdraw&&(!savedCount||!receipt)))return;
    const name=guest.value.trim().normalize('NFC').replace(/\s+/gu,' ');
    const count=guests.valueAsNumber;
    if(!withdraw){
      if(!name||name.length>80||!/\p{L}/u.test(name)){status.textContent='Please enter one name for your family.';guest.focus();return}
      if(!Number.isInteger(count)||count<1||count>999){status.textContent='Please enter the number of people attending.';guests.focus();return}
    }
    if(!receipt){
      receipt=crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(Number(c)^crypto.getRandomValues(new Uint8Array(1))[0]&(15>>Number(c)/4)).toString(16));
    }
    remember();
    sending=true;
    const controls=[guest,guests,$('sendRsvp'),$('stopEdit'),$('keep'),$('remove')];
    controls.forEach(c=>c.disabled=true);syncCount();
    status.textContent=withdraw?'Withdrawing…':'Saving your RSVP…';
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),16000);
    try{
      const body=withdraw?{receipt,action:'withdraw'}:{receipt,name,guests:count};
      const result=await fetch(form.action,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal});
      const data=await result.json();
      if(result.status===422){status.textContent=data.error||'Please check your reply.';return}
      if(!result.ok||(withdraw?!data.withdrawn:!data.saved||data.guests!==count))throw new Error('Not confirmed');
      status.textContent='';
      if(withdraw){
        savedCount=0;lastName='';receipt='';
        try{localStorage.removeItem(receiptKey)}catch{}
        form.reset();showForm();status.textContent='Your RSVP has been withdrawn.';
      }else{
        lastName=name;savedCount=count;remember();showReply(true);
      }
    }catch{status.textContent='We couldn’t confirm that change. Check your connection and try again.'}
    finally{clearTimeout(timeout);sending=false;controls.forEach(c=>c.disabled=false);syncCount()}
  }

  $('share').onclick=async()=>{
    const status=$('shareStatus');status.textContent='';
    try{
      if(navigator.share){await navigator.share({title:'Akshay & Yashada · Wedding Invitation',url:canonical});}
      else if(navigator.clipboard){await navigator.clipboard.writeText(canonical);status.textContent='Invitation link copied.';}
      else status.textContent=canonical;
    } catch(error){if(error.name!=='AbortError')status.textContent=canonical;}
  };
})();

