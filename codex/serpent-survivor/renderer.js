'use strict';
/* Two art sets share the same poses, world coordinates and collision volumes.
   Decode sheets once. Per-frame work is culling and compositing. */
(() => {
  const {W,H,sonic} = Serpent;
  const FX=["heat","pillar","fire","crystal","shine","acid","bubble","poison","curse","hex","summon","blast","splash","death","strike","aura","focus","shade","alert","wisp","minion","player","vital","fall","elite","hp","red","gold","green","purple","ring","bottle","vanish"];
  const ids=Object.fromEntries(FX.map((name,i)=>[name,i]));
  const pillars = [[170,170],[W-170,170],[170,H-170],[W-170,H-170],
    [W/2-645,H/2-325],[W/2+645,H/2-325],[W/2-645,H/2+325],[W/2+645,H/2+325]];
  const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
  const cache=Object.create(null);
  const view={w:0,h:0,s:.75,dpr:1,x:0,y:0,right:0,bottom:0,dx:0,dy:0};
  const options=SerpentSound.preferences;
  const files=['ruins','brood','sentinel','effects','lanes','sweeps','wound','whip','atmosphere'];
  const rows={melee:0,ranged:1,elite:2};
  const state={numbers:[],shake:0,hurt:0,attack:0,facing:-1,lean:0,walking:false,dirty:true,health:120};
  const skinned=[], compact=[], ally=[], seen=[];
  function surface(w,h){
    const c=document.createElement('canvas'); c.width=w;c.height=h;return c;
  }
  function copy(source,filter){
    const c=surface(source.width,source.height);
    const paint=c.getContext('2d',{willReadFrequently:true});
    if(filter)paint.filter=filter;
    paint.drawImage(source,0,0);
    return c;
  }
  // Most desktop mobs occupy 77 × 92 CSS pixels. Prefilter the two regular
  // rows once so that distant legs and cap details don't shimmer in motion.
  function halfSheet(source){
    const c=surface(132*8,132*2),brush=c.getContext('2d');
    brush.imageSmoothingEnabled=true;
    brush.imageSmoothingQuality='high';
    brush.drawImage(source,0,0,264*8,264*2,0,0,c.width,c.height);
    return c;
  }
  let currentTheme=null;
  const paintedArt={ruins:'temple',brood:'brood',sentinel:'sentinel',brazier:'brazier',arts:'arts'};
  function source(name,painted){
    return painted&&paintedArt[name] ? 'assets/paint/'+paintedArt[name]+'.webp' : 'assets/art/'+name+'.svg';
  }
  async function load(painted=options.painted){
    if(currentTheme===painted)return;
    const next={};
    const names=painted?[...files,'brazier','arts']:files;
    await Promise.all(names.map(async name=>{
      const url=source(name,painted);
      if(cache[name]&&!paintedArt[name]){next[name]=cache[name];return;}
      const image=new Image();
      image.src=url;
      try {await image.decode();} catch {throw new Error('无法读取 '+url);}
      if(!image.naturalWidth)throw new Error('空的图稿 '+url);
      next[name]=(painted&&paintedArt[name])?image:copy(image);
    }));
    // Change the complete set atomically, even on a slow network or a failed download.
    const enemySheets=[next.brood,copy(next.brood,'brightness(1.56) saturate(0.7)'),
      copy(next.brood,'hue-rotate(53deg) saturate(.92) brightness(1.08)')];
    const heroSheets=[next.sentinel,copy(next.sentinel,'sepia(.83) saturate(1.68) brightness(1.25)')];
    const smallSheets=enemySheets.map(halfSheet);
    Object.assign(cache,next);
    compact.splice(0,compact.length,...smallSheets);
    skinned.splice(0,skinned.length,...enemySheets);ally.splice(0,ally.length,...heroSheets);
    currentTheme=painted;
    state.dirty=true;
    await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
  }
  function resize(game){
    const r=canvas.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1,Math.max(1,Math.sqrt(4000000/(r.width*r.height))));
    // Maintain screen-space sprite sizes until the whole map fits. Then
    // scale up only enough to cover the viewport, including ultrawide/4K.
    const scale=Math.max(innerWidth>950?.75:.55,r.width/W,r.height/H);
    Object.assign(view,{w:r.width,h:r.height,s:scale,dpr});
    const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    game.viewport={width:view.w/view.s,height:view.h/view.s};
    state.dirty=true;
  }
  function camera(game){
    const b=game.bounds(),v=view;
    v.x=b.x;v.y=b.y;v.right=b.x+b.width;v.bottom=b.y+b.height;
    v.dx=Math.max(0,Math.round(v.w-b.width*v.s)*.5);v.dy=Math.max(0,Math.round(v.h-b.height*v.s)*.5);
    return b;
  }
  function visible(x,y,r){return x>=view.x-r&&x<=view.right+r&&y>=view.y-r&&y<=view.bottom+r;}
  function stamp(key,x,y,w,h=w,a=1,angle=0){
    if(a<=0||w<=0||h<=0)return;
    const slot=ids[key],sx=slot%6*240,sy=Math.floor(slot/6)*240;
    if(a!==1)ctx.globalAlpha=Math.min(1,a);
    if(angle) {
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ctx.drawImage(cache.effects,sx,sy,240,240,-w*.5,-h*.5,w,h);ctx.restore();
    } else ctx.drawImage(cache.effects,sx,sy,240,240,x-w*.5,y-h*.5,w,h);
    if(a!==1)ctx.globalAlpha=1;
  }
  function reset(){
    Object.assign(state,{numbers:[],shake:0,hurt:0,attack:0,facing:-1,walking:false,lean:0,dirty:true,health:120});
  }
  function feedback(e){
    if(e.type==='number' && options.numbers && (state.numbers.length<108||e.kind==='hurt')){
      const n={...e,life:1,drift:Math.random()*26-13};
      if(visible(n.x,n.y,70))state.numbers.push(n);
    }
    if(e.type==='shake'&&options.shake&&!options.reduced)state.shake=Math.max(state.shake,e.amount);
    if(e.type==='hurt')state.hurt=1;
    if(e.type==='sound'&&e.kind==='tail')state.attack=.33;
    if(e.type==='level')state.dirty=true;
  }
  function step(game,dt,input){
    const v=state;
    v.walking=!!(input.x||input.y);
    if(v.attack>0){v.attack=Math.max(0,v.attack-dt);v.facing=Math.cos(game.p.angle)>.01?1:-1;}
    else if(Math.abs(input.x)>.08)v.facing=Math.sign(input.x);
    v.lean+=(Math.min(1,Math.abs(input.x))*-.07-v.lean)*Math.min(1,dt*13);
    v.shake=Math.max(0,v.shake-dt*36);v.hurt=Math.max(0,v.hurt-dt*2.65);
    let count=0;
    for(const num of v.numbers){
      num.life-=dt*(num.kind==='poison'?1.74:1.3);
      if(num.life>0)v.numbers[count++]=num;
    }
    v.numbers.length=count;
  }
  function atmosphere(slot,x,y,w,h,opacity=1,angle=0) {
    ctx.save();
    ctx.globalAlpha=opacity;ctx.translate(x,y);if(angle)ctx.rotate(angle);
    ctx.drawImage(cache.atmosphere,slot%4*240,Math.floor(slot/4)*240,240,240,-.5*w,-.5*h,w,h);
    ctx.restore();
  }
  const haze=[
    [311,355,790,458],[940,1751,1283,620],[945,290,660,420],[1670,1170,971,393],
    [2550,234,986,508],[2810,995,675,482],[2097,1776,985,606],[370,1180,902,566]
  ];
  function groundLighting(t,phase,bounds) {
    const a=options.reduced?0:t;
    const rise=Math.min(1,Math.max(0,(t-[0,180,360,540][phase])/4));
    const fade=phase===0?1:rise;
    // Light is laid under enemies, loot and spell warnings.
    const tones=['#05131a','#291133','#082036','#3b0e20'];
    const intensity=[.16,.23,.18,.28];
    const prior=Math.max(0,phase-1);
    for(const [i,k] of [[prior,1-fade],[phase,fade]]){
      if(!k)continue;
      ctx.globalAlpha=intensity[i]*k;ctx.fillStyle=tones[i];
      ctx.fillRect(bounds.x,bounds.y,bounds.width,bounds.height);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<haze.length;i++){
      const [u,v,w,h]=haze[i],x=u+105*Math.sin(a*.055+i),y=v+60*Math.cos(a*.097+i*7);
      if(!visible(x,y,w*.6))continue;
      const opacity=.109+.027*Math.sin(a*.48+i),tilt=.13*Math.cos(i)+.31;
      if(phase>0&&fade<1)atmosphere([0,1,6,2][prior],x,y,w,h,opacity*(1-fade),tilt);
      if(fade>0)atmosphere([0,1,6,2][phase],x,y,w,h,opacity*fade,tilt);
    }
    if(currentTheme&&visible(W*.5,H*.475,700)){
      const pulse=options.reduced?0:(Math.sin(a*.87)*.5+.5);
      atmosphere(7,W*.505,H*.32,68+40*pulse,68+40*pulse,.31+.32*pulse);
    }
  }
  function drawArena(t,bounds,phase) {
    const {x,y,width,height} = bounds;
    const floor=cache.ruins,rx=floor.width/W,ry=floor.height/H;
    ctx.drawImage(floor,x*rx,y*ry,width*rx,height*ry,x,y,width,height);
    groundLighting(t,phase,bounds);
    for (const [x,y] of pillars) {
      if(!visible(x,y,210))continue;
      const flicker=options.reduced?0:Math.sin(7*t+x)*.04+Math.cos(t*11+y)*.06;
      stamp('heat',x,y-75,395+flicker*170,350,.36);
      if(currentTheme) {
        stamp('shade',x,y+48,172,76,.94);
        ctx.drawImage(cache.brazier,x-72,y-79,144,147);
        stamp('heat',x,y-52,215,207,.56+flicker);
        const sequence=options.reduced?0:(Math.floor(t*14+x+y/17)%8);
        atmosphere(8+sequence,x+flicker*11,y-71,100+flicker*15,115+flicker*60,.98);
      }else{
        stamp('pillar',x,y,170,178);
        stamp('heat',x,y-54,172,177,.82+flicker);
        stamp('fire',x+flicker*13,y-57,64+flicker*25,89+flicker*130);
      }
      if(!options.reduced)for(let i=0;i<4;i++){
        const rise=(t*.52+x*.3+i*.237)%1;
        stamp('wisp', x+Math.sin(i*9+y+t*4)*18,y-78-rise*89,9,17,1-rise);
      }
    }
    if(!options.reduced)for(let i=0;i<135;i++){
      let x=(i*173+45*Math.sin(t*.23+i))%W,y=(i*97-t*(7+i%9)+H*50)%H;
      if(visible(x,y,10))stamp(i%7?'wisp':'shine',x,y,6+i%6,9+i%7,.36+Math.sin(t*1.9+i)*.25);
    }
  }
  function groundEffects(game,t){
    const lite=seen.length>340;
    for(const pool of game.pools){
      if(!visible(pool.x,pool.y,pool.r+20))continue;
      const fade=Math.min(1,pool.life*1.6)*(game.pools.length>8?.74:1);
      stamp('acid',pool.x,pool.y,pool.r*2.26,pool.r*2.26,fade*.78,pool.seed);
      if(!lite&&!options.reduced)for(let i=0;i<6;i++){
        const age=(t*.81+i*.22+pool.seed)%1,a=pool.seed+i*2.45,r=pool.r*(.13+(i%5)*.14);
        const size=12+age*12;
        stamp('bubble',pool.x+Math.cos(a)*r,pool.y+Math.sin(a)*r-age*24,size,size,fade*(1-age));
      }
    }
    for(const c of game.crystals){
      if(!visible(c.x,c.y,24))continue;
      const big=c.value>10,size=big?44:29;
      const y=c.y+(options.reduced?0:Math.sin(t*3+c.x)*2);
      stamp('crystal',c.x,y,size,size,1);
      if(!lite&&!options.reduced&&big)stamp('shine',c.x-5,y-8,13,13,.55+.35*Math.cos(t*6));
    }
  }
  function drawWarning(e){
    const a=e.attack;
    if(!a)return;
    const progress=Serpent.clamp(a.t/sonic.duration,0,1);
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(a.dy,a.dx));
    ctx.globalAlpha=.53+progress*.4;
    ctx.drawImage(cache.lanes,0,0,1300,172,0,-sonic.halfWidth,sonic.length,sonic.halfWidth*2);
    if(progress>0){
      ctx.globalAlpha=1;
      for(const y of [-sonic.halfWidth,sonic.halfWidth-4])ctx.drawImage(cache.lanes,0,188,1300,4,0,y,sonic.length*progress,4);
      if(progress>.77)ctx.drawImage(cache.lanes,0,200,1300,14,0,-3,sonic.length*progress,6);
    }
    ctx.restore();
  }
  // Leave a legible outline when enemies and spells cover a charging lane.
  // The two rails stay 86 world units apart, matching the hit calculation.
  function warningEdge(a,p,crowded) {
    if(a.t<.69)return;
    const dx=p.x-a.x,dy=p.y-a.y;
    const along=dx*a.dx+dy*a.dy,across=Math.abs(dx*a.dy-dy*a.dx);
    if(along< -110||along>sonic.length+115||across>(crowded?205:75))return;
    const urgent=across<sonic.halfWidth&&along<sonic.length&&along>=0;
    const lo=Math.max(0,along-234),hi=Math.min(sonic.length,along+234);
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(a.dy,a.dx));
    ctx.globalAlpha=(urgent?.92:.66)*Math.min(1,(a.t-.69)*4.5);
    ctx.lineWidth=(urgent?2:1.4)/view.s;ctx.lineCap='round';
    ctx.strokeStyle=urgent?'#ffe7bf':'#ffabed';
    ctx.setLineDash([14,11]);
    ctx.lineDashOffset=options.reduced?0:-a.t*69;
    ctx.beginPath();
    for(const y of [-sonic.halfWidth,sonic.halfWidth]){ctx.moveTo(lo,y);ctx.lineTo(hi,y);}
    ctx.stroke();ctx.restore();
  }
  function hero(x,y,frameIndex,facing,size=1,swing=false,ghost=false,alpha=1){
    ctx.save();ctx.translate(x,y);ctx.scale(-facing*size,size);
    if(!ghost)ctx.rotate(options.reduced?0:state.lean);
    ctx.globalAlpha=alpha;
    ctx.drawImage(ally[ghost?1:0],300*frameIndex,swing?300:0,300,300,-98,-104,196,196);
    ctx.restore();
  }
  function enemy(e,t,lite){
    const boss=e.type==='elite', width=boss?193:103, height=boss?228:122;
    const bar=boss?126:62,walk=Math.floor(e.walk*1.32)%8;
    const sprite=e.flash>0&&!e.poison&&!options.reduced?1:e.poison>0?2:0;
    if(boss){
      atmosphere(3,e.x,e.y,208,208,.63,options.reduced?0:t*.52);
      stamp('elite',e.x,e.y+43,180,96,.82);
    }
    if(e.curse>0)stamp('ring',e.x,e.y+e.r*.83,boss?146:80,boss?71:33,.95);
    const scaled=!boss&&view.s*view.dpr<=1.08,cell=scaled?132:264;
    ctx.drawImage((scaled?compact:skinned)[sprite],walk*cell,rows[e.type]*cell,cell,cell,e.x-width*.5,e.y-height*.57,width,height);
    if(e.flash>0&&sprite===1&&!lite&&!options.reduced)stamp('strike',e.x-9,e.y-4,width*.65,width*.65,Math.min(.82,e.flash*7),e.walk);
    if(e.attack)stamp('alert',e.x,e.y-79,34,34,.96);
    if(e.hp<e.maxHp||boss){
      const len=boss?93:42, ratio=Serpent.clamp(e.hp/e.maxHp,0,1);
      stamp('hp',e.x,e.y-bar,len+4,boss?74:50);
      if(boss)atmosphere(4,e.x,e.y-bar-17,40,34,1);
      stamp(e.poison>0?'green':boss?'gold':e.curse>0?'purple':'red',e.x-len*(1-ratio)/2,e.y-bar,len*ratio,boss?73:48);
    }
    if(e.curse>0)stamp('hex',e.x-(boss?41:18),e.y-bar-12,26,26,.97);
    if(e.poison>0){
      for(let i=0;i<Math.min(6,e.stacks);i++)stamp('poison',e.x+(boss?20:2)+i*8,e.y-bar-11,15,18);
    }
  }
  function missiles(game,t){
    for(const w of game.waves){
      const lines=Math.ceil((w.bottom-w.top)/80);
      for(let i=0;i<lines;i++){
        const y=w.top+35+i*80,x=w.x-(i%3)*39;
        if(!visible(x,y,345))continue;
        ctx.drawImage(cache.lanes,0,450,1300,155,x-310,y-33,343,76);
        hero(x,y,(Math.floor(t*17)+i)%8,1,.78,false,true,.9);
        if(i%2===0)hero(x-154,y+30,(Math.floor(t*15)+i+3)%8,1,.65,false,true,.54);
        stamp('shine',x+28,y-19,31,38,.87);
      }
    }
    for(const b of game.bottles){
      const k=b.t/b.duration,raise=Math.sin(k*Math.PI)*110;
      stamp('shade',b.x,b.y+4,40,19,.5);
      if(currentTheme) {
        ctx.save();ctx.translate(b.x,b.y-raise);ctx.rotate(k*8);
        ctx.drawImage(cache.arts,256,0,256,256,-22,-22,44,44);ctx.restore();
      }else stamp('bottle',b.x,b.y-raise,46,46,1,k*10);
    }
  }

  function effect(f,lite,slashes){
    const k=1-f.life/f.total,fade=1-k, x=f.x,y=f.y;
    let d=f.r||122;
    if(f.type!=='sonic'&&!visible(x,y,d*1.2+40))return;
    switch(f.type) {
      case 'slash': {
        const idx=Serpent.clamp(Math.round((f.arc-1.2*Math.PI)/.35),0,9);
        const radius=f.r*(.95+.17*Math.min(1,k*2));
        ctx.save();ctx.translate(x,y);ctx.rotate(f.angle);
        ctx.globalAlpha=Math.min(1,fade*1.7)*(lite?.75:.97)/Math.sqrt(slashes);
        ctx.drawImage(cache.sweeps,idx%5*400,Math.floor(idx/5)*400,400,400,-radius,-radius,radius*2,radius*2);
        if(!options.reduced&&f.primary){
          // The physical tail stays attached even as the upgraded energy arc grows.
          const d=Math.min(189,f.r*1.09);
          ctx.rotate(f.arc*(.5-ease(k)));
          ctx.globalAlpha=Math.min(1,fade*3);
          ctx.drawImage(cache.whip,-d,-d,d*2,d*2);
        }
        ctx.restore();break;
      }
      case 'hex': stamp('hex',x,y-26-k*67,71,71,fade);break;
      case 'curse':
      case 'summon':
        d=d*2.09*(1-.72*fade**4);
        stamp(f.type,x,y,d,d,Math.min(.94,fade*1.7),k*.48);break;
      case 'blast':
      case 'splash':
        d=d*2.1*(1-.69*fade**3);
        stamp(f.type,x,y,d,d,Math.min(.92,fade*1.54),k*.42);break;
      case 'sonic':
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(f.dy,f.dx));
        ctx.globalAlpha=fade;
        ctx.drawImage(cache.lanes,0,250,1300,172,0,-sonic.halfWidth,f.length,sonic.halfWidth*2);ctx.restore();break;
      case 'death':
        if(!lite||f.r>20)stamp('death',x,y,32+116*k,29+88*k,fade,ease(k));
        break;
    }
  }
  const ease=k=>1-(1-k)*(1-k);
  // Reserve space for the knight and for higher priority hits in crowded fights.
  const labelCells=new Set();
  const ink={poison:'#daff85',blast:'#ffbaff',legion:'#ffd678',tail:'#fff2bc',hurt:'#ff8869'};
  function numbers(p){
    if(!options.numbers)return;
    const labels=state.numbers,scale=view.s/Math.max(1,view.s/.75);
    ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=3.2/scale;ctx.strokeStyle='#08141ffe';
    labelCells.clear();
    for(let i=labels.length-1;i>=0;i--) {
      const n=labels[i],hurt=n.kind==='hurt',small=n.kind==='poison';
      const size=hurt?24:small?14:n.kind==='blast'||n.kind==='legion'?20:17;
      const k=1-n.life,x=n.x+n.drift*k;
      let y=n.y-(options.reduced?15:ease(k)*48);
      if(hurt)y-=70;
      else {
        if(Math.abs(x-p.x)<57&&y>=p.y-80&&y<=p.y+64)continue;
        // Two neighboring cells provide 32–48 px of separation independent of zoom.
        const a=Math.round(x*scale/24),b=Math.round(y*scale/14),id=a+b*256;
        if(labelCells.has(id))continue;
        labelCells.add(id);labelCells.add(id-1);labelCells.add(id+1);
        labelCells.add(id-256);labelCells.add(id+256);
      }
      ctx.globalAlpha=Math.min(1,3*n.life);
      ctx.font='bold '+(size/scale)+'px Georgia,serif';
      ctx.fillStyle=ink[n.kind]||'#ffe9ce';
      ctx.strokeText(n.value,x,y);ctx.fillText(n.value,x,y);
    }
    ctx.globalAlpha=1;
  }
  function draw(game,force=false){
    if(!cache.ruins||!view.w||!view.h||(!force&&game.state==='ready'))return;
    if(!force&&!state.dirty&&game.state!=='playing')return;
    state.dirty=false;
    const b=camera(game),v=view,t=game.time,p=game.p;
    const k=state.shake && options.shake&&!options.reduced ?state.shake:0;
    const ax=k*(Math.random()*2-1),ay=k*(Math.random()*2-1);
    ctx.setTransform(v.dpr,0,0,v.dpr,0,0);
    if(k||v.dx||v.dy){ctx.fillStyle='#061720';ctx.fillRect(0,0,v.w,v.h);}
    ctx.save();ctx.translate(v.dx+ax,v.dy+ay);ctx.scale(v.s,v.s);ctx.translate(-v.x,-v.y);
    if(v.dx||v.dy){ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();}
    drawArena(t,b,game.phase);
    seen.length=0;
    for(const e of game.enemies)if(visible(e.x,e.y,e.type==='elite'?145:87))seen.push(e);
    seen.sort((a,b)=>a.y-b.y);
    const lite=seen.length>275;
    groundEffects(game,t);
    for(const e of game.enemies)if(e.attack)drawWarning(e);
    for(const e of seen)if(e.type!=='elite')enemy(e,t,lite);
    for(const e of seen)if(e.type==='elite')enemy(e,t,lite);
    missiles(game,t);
    let decorated=0,slashes=0;
    for(const f of game.effects)if(f.type==='slash')slashes++;
    for (const f of game.effects){
      if(f.type==='death'&&++decorated>42)continue;
      effect(f,lite,slashes);
    }
    for(const e of game.enemies)if(e.attack)warningEdge(e.attack,p,seen.length>155);
    // Foreground layer protects the player's silhouette in dense waves.
    const index=state.attack>0?Math.floor((.33-state.attack)*8/.33)%8:Math.floor(t*(state.walking?12:6))%8;
    atmosphere(6,p.x,p.y,212,213,options.reduced?.38:.51+.1*Math.cos(t*3.6));
    stamp('aura',p.x,p.y+37,154,79,.96);
    hero(p.x,p.y,index,state.facing,1,state.attack>0,false,p.invuln>0&&!options.reduced&&Math.floor(t*15)%2?.75:1);
    stamp('focus',p.x,p.y-105+(options.reduced?0:Math.sin(t*5)*3),39,39,.97);
    numbers(p);
    ctx.restore();
    if(state.hurt>0) {ctx.globalAlpha=state.hurt*(options.reduced?.32:.85);ctx.drawImage(cache.wound,0,0,v.w,v.h);ctx.globalAlpha=1;}
  }
  window.SerpentArt={load,resize,draw,step,reset,feedback,view,
    snapshot:()=>({scale:view.s,width:view.w,height:view.h,artStyle:currentTheme?'painted':'vector',sheets:files.filter(k=>cache[k]).length,
      drawnEnemies:seen.length,offsetX:view.dx,offsetY:view.dy})};
})();
