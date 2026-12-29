'use strict';
(() => {
  const {Game, W, H, clamp, upgrades}=Serpent, art=SerpentArt, audio=SerpentSound;
  const $=selector=>document.querySelector(selector);
  const all=selector=>[...document.querySelectorAll(selector)];
  const canvas=$('#game'), modal=$('#modal'), overlay=$('#overlay');
  const prefs=audio.preferences;
  const artNames=["tail","poison","curse","legion","fang","reach","double","haste","bottles","venom","pool","stacks","frail","blast","push","slow","energy","magnet","vital","speed","victory","skull","ember","sigil"];
  const relicNames=["fang","reach","double","haste","bottles","venom","pool","stacks","curse","frail","blast","push","slow","legion","energy","magnet","vital","speed"];
  const phases=['第一幕 · 孢子苏醒','第二幕 · 低语侵蚀','第三幕 · 菌潮汹涌','终幕 · 黑潮围城'];
  const prefix=['尾击','毒瓶','诅咒','召集','生存'];
  const groups=[['fang','reach','double','push'],['bottles','pool','venom','stacks','slow'],
    ['curse','blast','frail'],['legion','energy'],['haste','magnet','vital','speed']];
  const tint=['#76f2db','#c0ee76','#e2a2ff','#ffcb6f','#9ee0ff'];
  const skills=[
    ['尾击','朝最近的菌怪扇形横扫并击退。把它扫进毒池，可接上减速和持续毒伤。','始终自动 · 冷却 1.05 秒 · 基础伤害 24'],
    ['毒瓶','向密集的敌群掷出毒瓶，生成持续 5 秒的毒池。池内移速降低 36%，离开后中毒还会持续 2.5 秒。','按 1 或点击 · 冷却 5.6 秒 · 每秒毒伤 21'],
    ['诅咒','使附近敌人攻击降低 40%，受伤增加 25%，另有 70% 毒伤加成。中毒与诅咒共存会引爆瘟疫，单个目标的触发间隔为 1.8 秒。','按 2 或点击 · 冷却 8 秒 · 持续 5 秒'],
    ['蛇人召集','从左侧召集族人冲过战场，重创并击退扫过的敌人。击败菌怪或等待可积累能量。','按空格或点击 · 冷却 18 秒 · 消耗 100 能量']
  ];
  const icon=name=>'<svg class="ui" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  function glyph(name,trait=false) {
    const id=artNames.indexOf(name),tile=trait?relicNames.indexOf(name):-1;
    const extra=tile<0?'':';--rx:'+tile%3*50+'%;--ry:'+Math.floor(tile/3)*20+'%';
    return '<span aria-hidden="true" class="glyph'+(tile<0?'':' relic')+'" data-icon="'+name+'" style="--x:'+id%5*25+'%;--y:'+Math.floor(id/5)*25+'%'+extra+'"></span>';
  }
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
  const format=n=>n>=100000?(n/10000).toFixed(1)+'万':Math.floor(n).toLocaleString('en-US');
  const used=new Set();
  let game=new Game(),touch=null,best=0,loaded=false,view='title',returnView=null,noticeTimer,bannerTimer;
  let prev=0,acc=0,lastUI=0,buttonFocus=null,changingArt=false;
  const slots={},fades=[];
  let bannerRect=null;
  try{best=clamp(parseInt(localStorage.getItem('serpent-best'),10)||0,0,600);}catch{}
  function records(){
    $('#best-time').textContent=clock(best);
    $('#title-record').innerHTML=best?glyph('victory')+' 最佳生存 '+clock(best):'';
  }
  function saveBest(){
    const now=Math.floor(game.time);
    if(now<=best)return;
    best=now;records();
    try{localStorage.setItem('serpent-best',String(best));}catch{}
  }
  function note(text,ms=1600){
    const el=$('#notice');el.textContent=text;el.classList.add('visible');
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('visible'),ms);
  }
  function banner(text){
    const el=$('#banner');
    if(el.classList.contains('show')&&text.startsWith('精英击破'))return;
    el.textContent=text;el.classList.add('show');
    bannerRect=null;
    clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>el.classList.remove('show'),2100);
  }
  function stopTouch(){
    if(touch&&canvas.hasPointerCapture(touch.id))canvas.releasePointerCapture(touch.id);
    touch=null;$('#touch-stick').style.display='none';
  }
  function resetInput(keepHeld=false){
    if(!keepHeld){used.clear();stopTouch();}
    acc=0;prev=performance.now();
  }
  function openModal(kind,html){
    clearTimeout(noticeTimer);$('#notice').classList.remove('visible');
    if(overlay.classList.contains('hidden'))buttonFocus=document.activeElement;
    view=kind;modal.className='modal '+kind+'-modal';
    modal.innerHTML=html;modal.scrollTop=0;overlay.classList.remove('hidden');
    $('#shell').inert=true;$('#title-screen').inert=true;
    resetInput(kind==='upgrade');
    if(kind==='upgrade'){modal.tabIndex=-1;modal.focus({preventScroll:true});return;}
    modal.removeAttribute('tabindex');
    const first=modal.querySelector('[data-first]')||modal.querySelector('button:not([disabled])');
    first?.focus({preventScroll:true});
  }
  function closeModal(target){
    const from=view;
    view=target;
    $('main').inert=target==='title';
    $('#shell').inert=false;
    $('#title-screen').inert=target!=='title';
    overlay.classList.add('hidden');modal.innerHTML='';
    resetInput(from==='upgrade'&&target==='battle');
    if(target==='title')$('#begin').focus({preventScroll:true});
    if(target==='battle'&&buttonFocus?.isConnected&&buttonFocus.matches('button:focus-visible'))buttonFocus.focus({preventScroll:true});
    buttonFocus=null;
  }
  function title(){
    saveBest();
    game=new Game();
    resetInput();returnView=null;
    document.body.dataset.screen='ready';
    closeModal('title');audio.change('menu');
    $('#banner').classList.remove('show');
    records();
  }
  function start(){
    if(!loaded)return;
    clearTimeout(noticeTimer);$('#notice').classList.remove('visible');
    saveBest();audio.reset();
    game=new Game();
    document.body.dataset.screen='game';
    art.resize(game);game.start();
    closeModal('battle');returnView=null;
    art.reset();skillbar();buildList();records();fixLayout();refresh();events();art.draw(game,true);
    prev=performance.now();
  }
  function skillbar(){
    $('#skills').innerHTML=game.skills.map((s,i)=>`
      <div class="skill" data-skill="${s.id}">
        <button class="skill-trigger" title="${s.name} · ${skills[i][1]}" ${i===0?'disabled':''}>
          ${i?'<kbd>'+s.key+'</kbd>':''}${glyph(s.id)}<i class="cool-mask"></i><span class="cd-text"></span>
        </button>
        <div class="skill-copy"><b>${s.name}</b><button class="auto-btn"${i?'':' disabled'}></button></div>
      </div>`).join('');
    for(const s of game.skills){
      const el=$('[data-skill="'+s.id+'"]');
      const item=slots[s.id]={el,cast:el.querySelector('.skill-trigger'),mode:el.querySelector('.auto-btn'),
        shade:el.querySelector('.cool-mask'),counter:el.querySelector('.cd-text')};
      const sync=()=>{
        item.mode.innerHTML=(s.auto?'自动':'手动')+(s.id==='tail'?'':icon('cycle'));
        item.mode.classList.toggle('off',!s.auto);
        item.mode.setAttribute('aria-label',s.name+(s.id==='tail'?'始终自动':s.auto?'，切换为手动':'，切换为自动'));
        item.mode.setAttribute('aria-pressed',String(s.auto));
        item.mode.title=s.id==='tail'?'尾击始终自动':'切换为'+(s.auto?'手动':'自动');
      };
      item.cast.onclick=()=>cast(s.id);
      item.mode.onclick=()=>{if(s.id==='tail'||view!=='battle')return;s.auto=!s.auto;sync();audio.play('click');};
      sync();
    }
  }
  function cast(id) {
    if(game.state!=='playing'||view!=='battle')return;
    const s=game.skills.find(item=>item.id===id);
    if(!game.cast(id)){
      if(s.cd>0)note(s.name+'冷却中 · '+s.cd.toFixed(1)+' 秒',1000);
      else if(id==='legion')note('召集还需 '+Math.ceil(game.p.energyCost-game.p.energy)+' 点能量');
      else note('附近没有可攻击的敌人');
    }
    events();refresh();
  }
  function buildList(){
    const list=Object.entries(game.build);
    $('#build-list').innerHTML=list.map(([id,n])=>{
      const u=upgrades.find(u=>u.id===id);
      return '<div class="build-item" title="'+u.description+'">'+glyph(id,true)+'<b>'+u.name+'</b><span>×'+n+'</span></div>';
    }).join('')||'<p class="empty">拾取蓝色结晶<br>升级后选择强化</p>';
    $('#upgrade-count').textContent=String(list.reduce((total,entry)=>total+entry[1],0)).padStart(2,'0');
  }
  function fixLayout(){
    art.resize(game);
    const c=canvas.getBoundingClientRect();
    bannerRect=null;
    fades.length=0;
    for(const selector of ['.vitals','.arena-head','.kills','.bottom','.map-box','footer','.tools']){
      const el=$(selector);el.classList.remove('avoid');
      const r=el.getBoundingClientRect();
      if(r.width&&r.left<c.right)fades.push({el,x:r.x-c.x,y:r.y-c.y,w:r.width,h:r.height});
    }
  }
  function minimap(p){
    const b=game.bounds(),rect=$('#map-viewport');
    for(const [k,s] of Object.entries({x:b.x,y:b.y,width:b.width,height:b.height}))rect.setAttribute(k,s/20);
    $('#map-player').setAttribute('transform','translate('+p.x/20+' '+p.y/20+')');
    let dots='';
    for(const e of game.enemies)if(e.type==='elite'&&e.hp>0)dots+='M'+(e.x/20).toFixed(1)+' '+(e.y/20).toFixed(1)+'m-2 -2h4v4h-4z';
    $('#map-boss').setAttribute('d',dots);
    const v=art.view,dx=(p.x-b.x)*v.s+v.dx,dy=(p.y-b.y)*v.s+v.dy;
    const text=$('#banner');
    if(text.classList.contains('show')){
      if(!bannerRect)bannerRect={half:text.offsetWidth/2+48,y:text.offsetTop,h:text.offsetHeight};
      const b=bannerRect;
      text.classList.toggle('avoid',Math.abs(dx-v.w/2)<b.half&&dy>b.y-47&&dy<b.y+b.h+81);
    }else text.classList.remove('avoid');
    for(const f of fades)f.el.classList.toggle('avoid',dx>=f.x-28&&dx<=f.x+f.w+28&&dy>=f.y-44&&dy<=f.y+f.h+44);
  }
  function setText(selector,value){
    const el=$(selector);
    if(el.textContent!==String(value))el.textContent=value;
  }
  function refresh(){
    if(game.state==='ready')return;
    const p=game.p,t=Math.floor(game.time),stats=game.stats;
    setText('#clock',clock(t));
    setText('#hp-label',Math.ceil(p.hp)+' / '+p.maxHp);
    setText('#energy-label',Math.floor(p.energy)+' / 100');
    setText('#kill-count',format(stats.kills));
    setText('#enemy-count','同屏 '+game.visibleEnemies());
    setText('#level','等级 '+p.level);
    const stored=p.xp>=p.nextXp;
    setText('#xp-label',stored?'已满 · '+Math.max(1,Math.ceil(5-game.time+game.lastLevel))+' 秒':Math.floor(p.xp)+' / '+p.nextXp);
    setText('#side-level',String(p.level).padStart(2,'0'));
    setText('#combo-count',format(stats.combos));
    setText('#damage-count',format(stats.damage));
    setText('#crystal-count',format(stats.crystals));
    setText('#phase',phases[game.phase]);
    const n=Math.max(0,Math.ceil(game.nextElite-game.time));
    setText('#next-wave',t>=540?'黑潮剩余 '+clock(600-t):game.nextElite>=600?'黑潮将至 '+clock(540-t):'精英敌潮 '+clock(n));
    $('.vitals').classList.toggle('low',p.hp/p.maxHp<.28);
    $('.vitals').classList.toggle('charged',p.energy>=p.energyCost);
    for(const [id,value,max] of [['hp',p.hp,p.maxHp],['energy',p.energy,100],['xp',p.xp,p.nextXp]]){
      const bar=$('#'+id+'-bar'),gauge=bar.parentElement;
      bar.style.width=Math.min(100,value/max*100)+'%';
      gauge.setAttribute('aria-valuemax',max);
      gauge.setAttribute('aria-valuenow',Math.min(max,Math.round(value)));
    }
    for(const s of game.skills){
      const el=slots[s.id],energy=s.id==='legion'&&p.energy<p.energyCost,ready=!energy&&s.cd<=0;
      const cooldown=s.cd>0?Math.max(.1,s.cd).toFixed(1):'';
      const waiting=energy?Math.floor(100*p.energy/p.energyCost)+'%':'';
      el.counter.textContent=cooldown||waiting;
      el.shade.style.height=clamp(s.cd/(s.base*p.haste),0,1)*87+'%';
      if(s.id==='legion')el.cast.title='召集消耗 '+p.energyCost+' 能量 · 横贯战场，击退敌群';
      el.el.classList.toggle('trigger-ready',ready);
      el.cast.setAttribute('aria-label',s.name+(cooldown?'，冷却 '+cooldown+' 秒':waiting?'，充能 '+waiting:'，已就绪'));
    }
    minimap(p);
  }

  function upgrade(){
    audio.change('upgrade');
    openModal('upgrade',`
      <div class="subtitle">METAMORPHOSIS</div><h2 id="dialog-title">蜕变 · 等级 ${game.p.level}</h2>
      <p>选择一项强化 <small>／ 战斗已暂停，升级恢复 9 点生命</small></p>
      <div class="upgrade-choices">${game.choices.map((u,i)=>{
        const group=groups.findIndex(a=>a.includes(u.id)),rank=game.build[u.id]||0;
        return `<button class="upgrade-choice" style="--tint:${tint[group]}" data-choice="${i}">
           ${glyph(u.id,true)}<span class="category">${prefix[group]}强化</span>
           <b>${u.name}</b><p>${u.description}</p>
           <small><kbd>${i+1}</kbd>${rank?'第 '+(rank+1)+' 层':'新获得'} · 上限 ${u.max} 层</small>
         </button>`;
      }).join('')}</div>`);
    all('[data-choice]').forEach(el=>el.onclick=()=>choose(+el.dataset.choice));
  }
  function choose(i){
    if(view!=='upgrade'||!game.choose(i))return;
    audio.startMixer();audio.play('choose');
    closeModal('battle');refresh();events();
    if(game.state==='playing')audio.change('play',game.time);
  }
  function results(win){
    const t=Math.floor(game.time),isBest=t>best;
    saveBest();audio.change(win?'won':'dead',game.time);audio.play(win?'win':'dead');
    openModal('results',`
      <div class="postcard ${win?'finish':'defeat'}" aria-hidden="true"></div>
      <div class="summary"><div class="subtitle">${win?'THE SERPENT ENDURES':'A NEW CYCLE'}</div>
      <h2 id="dialog-title">${win?'余烬不灭':'鳞落，意志未熄'}</h2>
      <p>${win?'黑潮退去，圣所等到了黎明。':'下一局，试试把菌怪扫入毒池，再施放诅咒。'}</p>
      <div class="result-stats">
        <div><strong>${clock(t)}</strong><span>生存时间</span></div>
        <div><strong>${format(game.stats.kills)}</strong><span>击败菌怪</span></div>
        <div><strong>${game.stats.combos}</strong><span>联动爆炸</span></div>
        <div><strong>${game.p.level}</strong><span>蜕变等级</span></div>
      </div>
      <p class="record">${isBest?'刷新纪录':'最佳生存'} ${clock(best)} · 击败精英 ${game.stats.elites} · 伤害 ${format(game.stats.damage)}</p>
      <div class="modal-actions"><button class="primary" id="restart">再次进入圣所</button>
      <button class="secondary" id="home">返回主界面</button></div></div>`);
    modal.classList.add('results');
    $('#restart').onclick=start;$('#home').onclick=title;
  }
  function resume(){
    if(view!=='pause')return;
    game.state='playing';
    closeModal('battle');audio.startMixer();audio.change('play',game.time);
  }
  function pause(){
    if(view==='pause')return resume();
    if(view!=='battle'||game.state!=='playing')return;
    game.state='paused';audio.change('pause',game.time);
    openModal('pause',`
      <div class="subtitle">THE ASHEN SANCTUM</div>${glyph('sigil').replace('glyph','glyph emblem pause')}
      <h2 id="dialog-title">战斗暂停</h2>
      <p>${phases[game.phase]} · 已生存 ${clock(game.time)}</p>
      <div class="divider"></div>
      <div class="modal-actions"><button id="resume" class="primary">继续战斗</button>
      <button id="again" class="secondary">重新开始</button></div>
      <div class="mini-actions"><button class="plain" id="pausehelp">${icon('book')}图鉴</button>
      <button class="plain" id="pauseaudio">${icon('music')}设置</button>
      <button class="plain" id="home">返回主界面</button></div>`);
    $('#resume').onclick=resume;$('#again').onclick=start;
    $('#pausehelp').onclick=guide;$('#pauseaudio').onclick=preferences;$('#home').onclick=title;
  }
  function enterPanel(){
    if(!['title','battle','pause'].includes(view))return false;
    returnView=view;
    if(game.state==='playing')game.state='paused';
    audio.change('pause',game.time);
    return true;
  }
  function back(){
    if(changingArt)return;
    const prior=returnView;returnView=null;
    if(prior==='title'){
      closeModal('title');audio.change('menu');return;
    }
    game.state='playing';closeModal('battle');
    if(prior==='pause'||document.hidden||!document.hasFocus())pause();
    else audio.change('play',game.time);
  }
  const closeButton='<button class="close" id="dismiss" title="关闭" aria-label="关闭">'+icon('close')+'</button>';
  function guide(){
    if(!enterPanel())return;
    openModal('help',`
     ${closeButton}<div class="help-header"><div class="subtitle">FIELD GUIDE</div>
       <h2 id="dialog-title">技能与强化图鉴</h2>
       <p>WASD、方向键或拖动战场移动。靠近结晶自动拾取，升级时按 1 / 2 / 3 选择强化。</p>
       <div class="guide-nav"><button data-jump="arts" data-first>四大技能</button><button data-jump="traits">强化 · ${upgrades.length}</button><button data-jump="brood">菌怪图鉴</button></div>
     </div>
     <div class="help-content" tabindex="0">
       <h3 id="arts">四大技能</h3>
       <div class="help-skill-grid">${skills.map(([name,text,note],i)=>`
         <article class="help-entry" data-guide-skill>${glyph(game.skills[i].id)}
          <h4>${name}</h4><p>${text}</p><small>${note}</small></article>`).join('')}</div>
       <h3 id="traits">全部强化 · ${upgrades.length} 项</h3>
       <div class="help-upgrade-grid">${upgrades.map(u=>`
         <article class="help-entry" data-guide-upgrade="${u.id}">${glyph(u.id,true)}
          <h4>${u.name}</h4><p>${u.description}</p><small>本局 ${game.build[u.id]||0} / ${u.max} 层</small>
         </article>`).join('')}</div>
       <h3 id="brood">菌怪图鉴</h3>
       <div class="bestiary">${[
         ['赤伞爬行者','近战型。向你包围靠拢，接触造成伤害。留出转身空间，用尾击推开它们。'],
         ['紫喉鸣菌','远程型。粉紫预警带一旦出现，方向就会锁定。蓄力 1.35 秒后发射音波，横移脱离。'],
         ['金冠菌王','精英型。第 2、4、6、8 分钟成群出现。击败一只恢复 14 点生命，掉落大型结晶。']
       ].map(([name,desc])=>`<article class="help-entry"><h4><span class="beast"></span>${name}</h4><p>${desc}</p></article>`).join('')}</div>
     </div>
     <div class="help-footer"><span>基础数值 · 点击技能旁的模式按钮切换自动与手动</span>
       <button class="secondary" id="close-help">${returnView==='title'?'返回主界面':returnView==='pause'?'返回暂停菜单':'返回战斗'}</button></div>`);
    const content=$('.help-content'),nav=all('[data-jump]');
    const guideScale=()=>content.getBoundingClientRect().height/Math.max(1,content.offsetHeight);
    const active=()=>{
      let current=0;
      const start=content.getBoundingClientRect().top,near=34*guideScale();
      nav.forEach((btn,i)=>{if($('#'+btn.dataset.jump).getBoundingClientRect().top<=start+near)current=i;});
      if(content.scrollTop>1&&content.scrollTop+content.clientHeight>=content.scrollHeight-2)current=2;
      nav.forEach((btn,i)=>btn.classList.toggle('active',current===i));
    };
    content.onscroll=active;active();
    nav.forEach(b=>b.onclick=()=>{
      const heading=$('#'+b.dataset.jump);
      const distance=heading.getBoundingClientRect().top-content.getBoundingClientRect().top;
      content.scrollTop+=distance/guideScale()-14;
    });
    $('#dismiss').onclick=$('#close-help').onclick=back;
  }
  function soundIcon(){
    $('#sound').innerHTML=icon(prefs.music?'music':'muted');
    document.body.classList.toggle('still',prefs.reduced);
    document.body.classList.toggle('vector',!prefs.painted);
    const portrait=$('.portrait img');
    const url=prefs.painted?'assets/paint/warden.webp':'assets/art/warden.svg';
    if(portrait.getAttribute('src')!==url)portrait.src=url;
  }
  function preferences(){
    if(!enterPanel())return;
    audio.startMixer();audio.change('preview',game.time);
    openModal('settings',`
       ${closeButton}<div class="subtitle">OPTIONS</div>
       <h2 id="dialog-title">声音与画面</h2>
       <div class="settings">
        ${[['music','背景音乐'],['effects','战斗音效']].map(([k,name])=>`<label class="setting-line">
          <span>${name}</span><input id="${k}" type="range" min="0" max="100" value="${prefs[k]}" aria-label="${name}"><output for="${k}">${prefs[k]}%</output></label>`).join('')}
        <div class="style-choice"><span>画面风格</span><div role="group" aria-label="画面风格">
          <button data-paint="true" aria-pressed="${prefs.painted}">精绘</button>
          <button data-paint="false" aria-pressed="${!prefs.painted}">矢量</button></div></div>
        ${[['shake','屏幕震动'],['numbers','伤害数字'],['reduced','减少动态效果']].map(([k,name])=>`
         <label class="setting-line check">${name}<input id="${k}" type="checkbox" ${prefs[k]?'checked':''}></label>`).join('')}
       </div>
       <p class="song-credit">原创配乐《余烬圣所 · 血誓与黎明》</p>
       <div class="modal-actions"><button class="primary" data-first id="confirm">完成</button></div>`);
    const styles=all('[data-paint]');
    if(!loaded)for(const button of styles)button.disabled=true;
    for (const button of styles)button.onclick=async()=>{
      const paint=button.dataset.paint==='true';
      if(changingArt||!loaded||prefs.painted===paint)return;
      changingArt=true;
      const toggles=all('.settings-modal button');
      for(const el of toggles)el.disabled=true;
      $('#confirm').textContent='正在切换…';
      try{
        await art.load(paint);
        audio.set('painted',paint);
        for (const el of styles)el.setAttribute('aria-pressed',String(el===button));
        soundIcon();art.draw(game,true);
        audio.play('click');
      }catch{
        note('切换失败，已保留原画风。请检查游戏文件。',3000);
      }finally{
        changingArt=false;for(const el of toggles)el.disabled=false;
        $('#confirm').textContent='完成';
      }
    };
    all('.settings input').forEach(el=>{
      el.oninput=()=>{
        const id=el.id,value=el.type==='checkbox'?el.checked:+el.value;
        audio.startMixer();audio.set(id,value,game.time);
        if(el.type==='range')el.nextElementSibling.textContent=value+'%';
        soundIcon();
      };
      if(el.id==='effects')el.onchange=()=>audio.play('pickup');
    });
    $('#dismiss').onclick=$('#confirm').onclick=back;
  }

  function events(){
    for(const e of game.events){
      art.feedback(e);
      if(e.type==='banner')banner(e.text);
      if(e.type==='sound')audio.play(e.kind);
      if(e.type==='pickup')audio.play('pickup');
      if(e.type==='upgrade')upgrade();
      if(e.type==='end')results(e.win);
      if(e.type==='chosen')buildList();
    }
    game.events.length=0;
  }
  function moveInput(){
    return {
      x:Number(used.has('a')||used.has('arrowleft'))*-1+Number(used.has('d')||used.has('arrowright'))+(touch?.x||0),
      y:Number(used.has('w')||used.has('arrowup'))*-1+Number(used.has('s')||used.has('arrowdown'))+(touch?.y||0)
    };
  }
  const movementKeys=['w','s','a','d','arrowleft','arrowup','arrowright','arrowdown'];
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
    const k=e.key.toLowerCase();
    if(k==='tab'&&!overlay.classList.contains('hidden')){
      const buttons=all('#modal button:not(:disabled),#modal input,#modal [tabindex="0"]');
      const a=buttons[0],b=buttons.at(-1);
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus();}
      else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus();}
      return;
    }
    if(e.repeat){
      if(view==='battle'&&movementKeys.includes(k)){used.add(k);e.preventDefault();}
      if(view==='battle'&&k===' ')e.preventDefault();
      return;
    }
    if(view==='settings'||view==='help'){
      if(k==='escape'){e.preventDefault();back();}
      return;
    }
    if(view==='title'){
      if(k==='?'||k==='h')guide();
      else if((k==='enter'||k===' ')&&e.target===document.body){e.preventDefault();start();}
      return;
    }
    if(view==='upgrade'){
      if(movementKeys.includes(k)){e.preventDefault();used.add(k);return;}
      if(['1','2','3'].includes(k)){e.preventDefault();choose(+k-1);}
      if(k===' '&&!e.target.closest('[data-choice]'))e.preventDefault();
      return;
    }
    if(view==='results')return;
    if(k==='escape'||k==='p'){e.preventDefault();pause();return;}
    if(k==='?'||k==='h'){guide();return;}
    if(view!=='battle')return;
    if(movementKeys.includes(k)){e.preventDefault();used.add(k);return;}
    if(k==='1'||k==='2'||k===' '){
      e.preventDefault();audio.startMixer();
      cast(k==='1'?'poison':k==='2'?'curse':'legion');
    }
  });
  window.addEventListener('keyup',e=>used.delete(e.key.toLowerCase()));
  function loseFocus(){
    resetInput();if(view==='battle')pause();
    audio.background(true);
  }
  window.addEventListener('blur',loseFocus);
  window.addEventListener('focus',()=>audio.background(false));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();else audio.background(false);});
  canvas.addEventListener('pointerdown',e=>{
    if(view!=='battle'||touch||e.button!==0)return;
    const r=canvas.getBoundingClientRect(),stick=$('#touch-stick');
    touch={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:0,y:0};
    canvas.setPointerCapture(e.pointerId);
    stick.style.cssText='display:block;left:'+(e.clientX-r.left-47)+'px;top:'+(e.clientY-r.top-47)+'px';
    stick.firstElementChild.style.transform='translate(0,0)';
  });
  canvas.addEventListener('pointermove',e=>{
    if(touch?.id!==e.pointerId)return;
    const dx=e.clientX-touch.sx,dy=e.clientY-touch.sy;
    const length=Math.max(38,Math.hypot(dx,dy));
    touch.x=dx/length;touch.y=dy/length;
    $('#touch-stick i').style.transform='translate('+touch.x*31+'px,'+touch.y*31+'px)';
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(e.pointerId===touch?.id)stopTouch();});
  $('#help').onclick=$('#guide').onclick=guide;
  $('#pause').onclick=pause;
  $('#sound').onclick=preferences;
  const full=$('#fullscreen');
  full.hidden=!document.fullscreenEnabled;
  full.onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
    catch{note('此浏览器暂不支持全屏显示');}
  };
  document.addEventListener('fullscreenchange',()=>{
    full.innerHTML=icon(document.fullscreenElement?'small':'full');
    full.title=document.fullscreenElement?'退出全屏':'全屏';
    full.setAttribute('aria-label',full.title);fixLayout();
  });
  document.addEventListener('music-failed',()=>note('配乐暂时无法播放，可在声音设置中恢复',3600));
  $('.synergy-icons').innerHTML=glyph('poison')+' + '+glyph('curse')+' → '+glyph('blast',true);
  $('.fumes').innerHTML=Array.from({length:47},(_,i)=>'<i style="left:'+(i*67%103-6)+'%;--size:'+(3+i%6)+'px;--span:'+(9+i%12)+'s;--delay:-'+(i*6.19%16)+'s"></i>').join('');
  const observer=new ResizeObserver(fixLayout);observer.observe(canvas);
  window.addEventListener('resize',fixLayout);
  function loop(now){
    const dt=prev?clamp((now-prev)/1000,0,.2):0;prev=now;
    if(view==='battle'&&loaded){
      const input=moveInput();acc+=dt;
      while(acc>=1/60&&game.state==='playing'){
        game.update(1/60,input);
        acc-=1/60;
      }
      events();art.step(game,dt,input);
      if(now-lastUI>96||game.state!=='playing'){refresh();lastUI=now;}
      art.draw(game,true);audio.follow(game.time);
    }else if(loaded&&game.state!=='ready'){
      if(game.events.length)events();
      art.draw(game);
    }
    requestAnimationFrame(loop);
  }
  async function load(){
    const begin=$('#begin');
    begin.disabled=true;
    try{
      try{await art.load();}catch{
        await art.load(!prefs.painted);
        audio.set('painted',!prefs.painted);
        soundIcon();note('部分资源缺失，已切换到另一套画面风格',4500);
      }
      // Prime the first combat frame and its HUD while the title is still on top.
      // No simulation ticks, sounds, input or record writes during preflight.
      skillbar();buildList();fixLayout();
      document.body.classList.add('primed');
      game.start();refresh();art.draw(game,true);
      $('#banner').textContent=phases[0];$('#banner').classList.add('show');
      game.reset();fixLayout();
      await new Promise(done=>{
        let frames=0;
        const warm=()=>++frames>=8?done():requestAnimationFrame(warm);
        requestAnimationFrame(warm);
      });
      $('#banner').classList.remove('show');
      loaded=true;begin.textContent='进入圣所';begin.onclick=start;begin.disabled=false;
      for(const item of all('[data-paint]'))item.disabled=false;
    } catch(err){
      document.body.classList.remove('primed');
      begin.disabled=false;begin.textContent='重新加载';begin.onclick=load;
      note('战场图稿缺失，请检查游戏目录并重新加载。',5000);
      console.error(err);
    }
  }
  window.serpentDemo={snapshot:()=>({...game.snapshot(),panel:view,render:art.snapshot(),audio:audio.snapshot()})};
  soundIcon();records();fixLayout();load();requestAnimationFrame(loop);
})();
