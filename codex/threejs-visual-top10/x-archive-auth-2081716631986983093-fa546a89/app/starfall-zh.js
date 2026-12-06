/* GoodCase Chinese interface for Starfall. English text is kept by the game. */
(() => {
  'use strict';
  const dictionary = new Map(Object.entries({
    'STARFALL':'星陨', 'E01.AI EXPERIMENT':'E01.AI 实验作品', 'Universe-scale fleet command':'宇宙尺度的舰队指挥',
    'in tribute to':'致敬', 'initialising':'正在初始化', 'starting renderer':'正在启动渲染器',
    'baking surface textures':'正在生成表面纹理', 'generating deep space':'正在生成深空',
    'forming planetary bodies':'正在生成行星', 'constructing hulls':'正在构建舰体',
    'seeding the battlespace':'正在布置战场', 'igniting drives':'正在点火启动引擎',
    'bringing systems online':'正在启动各系统', 'ready':'就绪', 'boot failed:':'启动失败：',
    'Menu':'菜单', 'Controls':'操作指南', 'Credits':'制作名单', 'Audio':'音量',
    'Close (Esc)':'关闭（Esc）', 'F1 or Esc to close':'按 F1 或 Esc 关闭',
    'Controls, credits and audio (F1)':'操作指南、制作名单与音量（F1）',
    'Who made this, and whose music and sound it uses':'查看作者、音乐和音效来源',
    'Made by':'制作', 'Written by':'程序编写', 'Built with':'开发工具', 'The prompt':'原始提示词',
    'multi-agent workflow, from one prompt':'由一条提示词启动的多智能体工作流',
    'adapted from Matt Shumer’s one-shot AAA prompt':'改编自 Matt Shumer 的一次生成 AAA 游戏提示词',
    'Music — calm':'音乐 · 平静', 'Music — combat':'音乐 · 战斗', 'Sound effects':'音效',
    'Master':'总音量', 'Effects':'音效', 'Music':'音乐', 'source':'来源',
    'In tribute to HOMEWORLD (Relic Entertainment, 1999) — the game that decided a fleet should be a shape in three dimensions, that a wake should tell you which way a contact is breaking, and that silence and a horizon line are worth more than any amount of noise. Starfall is an independent homage; it uses none of its art, audio, code or trademarks.':'致敬 Relic Entertainment 于 1999 年推出的《家园》。它用三维队形表现舰队，让航迹指示目标动向，也让寂静与地平线传递气氛。《星陨》是独立致敬作品，未使用原作美术、音频、代码或商标。',
    'Every hull, texture, planet and interface element in this game is generated at runtime — there is no image file in the build. The audio is the exception, and all of it is CC0 (public domain). Attribution is not required for CC0. It is given anyway.':'舰体、纹理、行星及界面元素均实时生成，构建中没有图像文件。音频素材采用 CC0（公共领域），此处仍保留作者署名。',
    'The score streams from disk; effects are recorded transients layered under a synthesised body that supplies the distance model and clusters a fleet broadside into one report.':'音乐采用流式播放。音效将录制的瞬态声音叠加在合成音上，模拟距离，并合成舰队齐射的声音。',
    'Selecting':'选择单位', 'Ordering':'下达指令', 'Camera':'镜头', 'Interface':'界面',
    'Left click':'左键单击', 'select a ship':'选择一艘舰船', 'Left drag':'按住左键拖动', 'band select':'框选舰船',
    'Shift / Ctrl + click':'Shift / Ctrl + 单击', 'add to / toggle in the selection':'加入选区 / 切换选中状态',
    'Double click':'双击', 'select every visible ship of that class':'选择视野内所有同型舰船',
    'cycle subgroup by class':'按舰种切换子编队', 'select all':'全选',
    'assign / recall control group (recall twice to centre)':'设置 / 召回编队（连续按两次可聚焦）',
    'Fleet bar (left edge)':'舰队栏（左侧）', 'select a whole class; double click to frame it':'选择整个舰种，双击可将其纳入画面',
    'cancel an armed order, else clear the selection':'取消待发指令，否则清除选择',
    'Right click':'右键单击', 'context order — attack, dock, guard, harvest or move':'根据目标执行攻击、停靠、护卫、采集或移动',
    'Right drag up / down':'右键上下拖动', 'move disc: set the destination ALTITUDE':'移动指示盘：调整目的地高度',
    'Shift + any order':'Shift + 任意指令', 'queue it instead of replacing':'将新指令加入队列',
    'arm attack-move / move / guard, then click':'选择攻击移动 / 移动 / 护卫，再点击指定目标',
    'formation — none, delta, broad, wall, sphere, claw, line, auto':'阵型：无、三角、横斜、墙式、球形、钳形、纵列、自动',
    'stance — aggressive, neutral, passive, evasive':'姿态：主动交战、坚守、被动还击、规避',
    'Hold SPACE + drag':'按住空格并拖动', 'CAMERA ONLY — left pans, right orbits, no orders fire':'仅控制镜头：左键平移，右键环绕，此时不会下达指令',
    'Middle drag':'中键拖动', 'pan':'平移', 'Alt + left drag':'Alt + 左键拖动', 'orbit':'环绕',
    'Right drag sideways':'右键水平拖动', 'orbit (cancels the pending order)':'环绕镜头，同时取消待发指令',
    'Wheel':'滚轮', 'zoom':'缩放', 'Arrows / W / screen edge':'方向键 / W / 屏幕边缘', 'yaw':'水平旋转',
    'Hold A / S / D':'按住 A / S / D', 'pan (a TAP is the command instead)':'平移（轻按则下达对应指令）',
    'Space (tap)':'轻按空格', 'centre on the selection':'聚焦选中舰船', 'frame and follow the selection / cinematic chase':'取景并跟随选中舰船 / 电影跟拍',
    'lasers, explosions, force fields, metal impacts':'激光、爆炸、力场和金属撞击',
    'heavy plate and metal strikes':'重装甲与金属撞击','clicks, confirmations, alerts':'按键、确认和警报',
    'Move':'移动','Attack':'攻击','Stop':'停止','Harvest':'采集','Dock':'停靠','Guard':'护卫',
    'Fly the selection to a point. Hold and drag vertically at the cursor to set altitude before releasing.':'让选中的舰船飞往指定位置。按住并上下拖动可设置飞行高度，松开确认。',
    'Force-fire a target, or attack-move to a point and engage anything hostile on the way.':'强制攻击目标，或向指定地点攻击移动，沿途交战。',
    'Cancel every queued order and hold station. Stance still governs whether they return fire.':'取消全部排队指令并原地待命。是否还击取决于当前姿态。',
    'Send collectors to the nearest worked resource field and cycle cargo automatically.':'派采集舰前往最近正在开采的资源区，自动往返卸货。',
    'Return to the nearest carrier or mothership to repair, rearm and refuel.':'返回最近的航母或母舰维修、补弹和加油。',
    'Formation':'阵型','Stance':'姿态','Delta':'三角','Broad':'横斜','Wall':'墙式','Sphere':'球形','Claw':'钳形','Line':'纵列',
    'Tight arrowhead. Best transit speed, poor spread against splash.':'紧凑的箭头队形，移动最快，容易受到范围伤害。',
    'Wide echelon. Every hull keeps a clean firing arc forward.':'宽幅梯队，每艘舰船都有无遮挡的前向射界。',
    'Flat line abreast. Maximum broadside, minimum depth.':'一字横排，最大化侧舷火力并缩短纵深。',
    'Shell around the centre of mass. Escort posture for capitals.':'环绕编队中心组成球壳，适合护卫主力舰。',
    'Split pincer. Splits fire across two approach vectors.':'兵分两翼，从两个方向接敌。',
    'Column astern. Narrow profile through contested space.':'一字纵列，以较窄队形穿过交战区域。',
    'Aggressive':'主动交战','Neutral':'坚守','Passive':'被动还击','Evasive':'规避',
    'Break formation to chase anything in sensor range.':'脱离阵型，追击传感器范围内的敌舰。',
    'Hold the order, engage whatever comes inside weapons range.':'维持当前指令，攻击进入武器射程的敌舰。',
    'Return fire only. Never breaks off to pursue.':'只还击，不离队追击。',
    'Do not fire. Run from contact and rejoin the fleet.':'不开火，脱离接触后返回舰队。',
    'Resource Units':'资源点','Fleet Supply':'舰队补给','Fleet':'舰队','Ops':'战况','Elapsed':'经过时间',
    'Hull':'舰体','Shield':'护盾','Selection':'已选单位','none':'无','free':'自由','mixed':'混合','IDLE':'空闲',
    'Production (select a carrier or mothership, or click to pin)':'生产（选择航母或母舰，或点击固定面板）',
    'Collapse production panel':'收起生产面板','Production':'生产','Build Queue':'建造队列',
    'Cancel this order':'取消该指令','Rally':'集结','Set':'设置','Clear':'清除',
    'Arm rally placement, then click a point in space':'进入集结点设置，再点击太空中的位置',
    'Clear the rally point — new hulls hold at the hangar':'清除集结点，新造舰船将在机库旁待命',
    'RALLY: select a destination':'集结：选择目的地','RALLY POINT CLEARED':'已清除集结点','Research':'科研',
    'No production facility':'没有生产设施','No facility':'无生产设施','Hold at hangar':'在机库旁待命',
    'Locked · Requires':'未解锁 · 需要','Locked':'未解锁','Insufficient resources':'资源不足',
    'Supply cap reached':'已达到补给上限','Build queue full':'建造队列已满','Click to cancel':'点击取消',
    'Line idle':'生产线空闲','No active project':'没有进行中的项目','Resource collection':'资源采集',
    'Hangar':'机库','Fighters':'战机','Corvettes':'轻型护卫舰','Frigates':'护卫舰','Capitals':'主力舰',
    'Supercaps':'超级主力舰','Utility':'勤务舰','All hulls':'全部舰种','Best vs':'擅长对抗',
    'Probe Scout':'探针侦察舰','Talon Interceptor':'利爪截击机','Lance Bomber':'长矛轰炸机',
    'Hammer Corvette':'重锤轻型护卫舰','Quiver Corvette':'箭囊导弹护卫舰','Lumen Ion Frigate':'流明离子护卫舰',
    'Bulwark Frigate':'壁垒护卫舰','Aegis Destroyer':'神盾驱逐舰','Sovereign Cruiser':'君权重型巡洋舰',
    'Ladle Collector':'长勺采集舰','Crucible Refinery':'坩埚精炼舰','Anvil Carrier':'铁砧航母','Starfall Mothership':'星陨母舰',
    'Strike Craft Doctrine':'战机作战理论','Mobile Refining':'移动精炼','Capital Ship Frames':'主力舰骨架',
    'Guided Ordnance':'制导武器','Composite Plating':'复合装甲','Destroyer Programme':'驱逐舰计划',
    'Deflector Lattice':'偏转护盾阵列','Sovereign Programme':'君权计划','Ion Drive Tuning':'离子引擎调校',
    'Unlocks bomber wings and assault corvettes.':'解锁轰炸机编队和突击轻型护卫舰。',
    'Unlocks the Crucible refinery. Collectors dock closer to the field.':'解锁坩埚精炼舰，采集舰可就近停靠卸货。',
    'Unlocks ion and assault frigates.':'解锁离子护卫舰和突击护卫舰。',
    'Unlocks missile corvettes. +12% weapon damage fleet-wide.':'解锁导弹护卫舰，全舰队武器伤害提高 12%。',
    '+20% armour on every hull.':'所有舰船装甲提高 20%。','+30% shield capacity fleet-wide.':'全舰队护盾容量提高 30%。',
    'Unlocks the Aegis destroyer and Anvil carrier.':'解锁神盾驱逐舰和铁砧航母。',
    'Unlocks the Sovereign heavy cruiser.':'解锁君权重型巡洋舰。','+15% speed on every hull.':'所有舰船航速提高 15%。',
    'Nominal':'正常','Under fire':'遭到攻击','Collector idle':'采集舰空闲','In build':'建造中',
    'Mothership hull critical':'母舰舰体严重受损','Mothership lost':'母舰已损失',
    'Cannot start research':'无法开始研究','Cannot build — resources, supply or tech':'无法建造：请检查资源、补给和科技条件',
    'Fleet under attack':'舰队遭到攻击','Resource field exhausted':'资源区已耗尽','Fleet support capacity reached':'舰队已达到补给上限',
    'Research complete':'研究完成','Insufficient resources for':'资源不足，无法研究',
    'Move order confirmed':'移动指令已确认','Attacking':'攻击中','Attack move':'攻击移动','Harvesting':'采集中',
    'holding':'待命','moving':'移动中','engaging':'交战中','guarding':'护卫中','launching':'起飞中','forming up':'集结中',
    'Holding position':'原地待命','Auto':'自动','No resources in range':'范围内没有资源',
    'No docking bay available':'没有可用机库','Docking':'停靠中','Sensors manager':'传感器管理',
    'Friendly':'友军','Hostile':'敌军','Strike':'突击','Support':'支援','Cancel':'取消',
    'Unit':'个单位','Units':'个单位','SUP':'补给','RU':'资源点','HP':'舰体值',
  }).map(([english, chinese]) => [english.toLowerCase(), chinese]));

  const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const phrases = [...dictionary.keys()].sort((a, b) => b.length - a.length);
  const words = new RegExp('(?<![\\w@./-])(' + phrases.map(escapeRegex).join('|') + ')(?![\\w./-])', 'gi');
  const translate = source => {
    const exact = dictionary.get(source.trim().toLowerCase());
    if (exact) return source.replace(source.trim(), () => exact);
    // Leave source names, music titles and external host names alone.
    return source.replace(words, match => dictionary.get(match.toLowerCase()))
      .replace(/(\d)s\b/g, '$1 秒')
      .replace(/\bGROUP (\d) SET \((\d+)\)/gi, '已设置编队 $1（$2 个单位）')
      .replace(/\bLOD(\d)\b/g, '细节等级 $1');
  };

  const preference = 'goodcase-starfall-language';
  const requested = new URLSearchParams(location.search).get('lang');
  let saved;
  try { saved = localStorage.getItem(preference); } catch {}
  let language = requested === 'en' || requested === 'zh' ? requested : saved === 'en' ? 'en' : 'zh';
  const originalTitle = document.title;
  const textValues = new WeakMap();
  const attributeValues = new WeakMap();
  const attributes = ['aria-label', 'title', 'placeholder'];
  const roots = [document.querySelector('#ui'), document.querySelector('#boot')].filter(Boolean);

  function updateText(node) {
    const value = node.data;
    const cached = textValues.get(node);
    if (cached && value === cached.rendered && cached.language === language) return;
    const source = cached && value === cached.rendered ? cached.source : value;
    const context = node.parentElement;
    if (!context || context.closest('script,style,.sf-menu-credits b,.sf-now-playing')) return;
    if (context.closest('a') && source.trim() !== 'source') return;
    if (context.closest('.sf-menu-by') && !/multi-agent workflow|adapted from Matt Shumer/i.test(source)) return;
    if (!/[a-z]/i.test(source)) return;
    const rendered = language === 'zh' ? translate(source) : source;
    textValues.set(node, { source, rendered, language });
    if (value !== rendered) node.data = rendered;
  }

  function updateAttributes(element) {
    for (const name of attributes) {
      const value = element.getAttribute(name);
      if (!value) continue;
      const cached = attributeValues.get(element) || {};
      const previous = cached[name];
      if (previous && value === previous.rendered && previous.language === language) continue;
      const source = previous && value === previous.rendered ? previous.source : value;
      const rendered = language === 'zh' ? translate(source) : source;
      cached[name] = { source, rendered, language };
      attributeValues.set(element, cached);
      if (value !== rendered) element.setAttribute(name, rendered);
    }
  }

  function updateTree(node) {
    if (node.nodeType === Node.TEXT_NODE) return updateText(node);
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    updateAttributes(node);
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    while (walk.nextNode()) {
      if (walk.currentNode.nodeType === Node.TEXT_NODE) updateText(walk.currentNode);
      else updateAttributes(walk.currentNode);
    }
  }

  const switcher = document.createElement('div');
  switcher.id = 'starfall-language';
  switcher.setAttribute('role', 'group');
  switcher.innerHTML = '<button type="button" data-lang="zh" lang="zh-CN">中文</button><button type="button" data-lang="en" lang="en">English</button>';
  document.body.append(switcher);

  function applyLanguage() {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    document.title = language === 'zh' ? '星陨 · 太空即时战略' : originalTitle;
    switcher.setAttribute('aria-label', language === 'zh' ? '界面语言' : 'Interface language');
    for (const button of switcher.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    }
    for (const root of roots) updateTree(root);
  }

  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') updateText(record.target);
      else if (record.type === 'attributes') updateAttributes(record.target);
      else for (const node of record.addedNodes) updateTree(node);
    }
  });
  for (const root of roots) observer.observe(root, {
    childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: attributes,
  });

  switcher.addEventListener('pointerdown', event => event.stopPropagation());
  switcher.addEventListener('keydown', event => event.stopPropagation());
  switcher.addEventListener('click', event => {
    const button = event.target.closest('button[data-lang]');
    if (!button) return;
    event.stopPropagation();
    language = button.dataset.lang;
    try { localStorage.setItem(preference, language); } catch {}
    if (requested === 'en' || requested === 'zh') {
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      history.replaceState(history.state, '', url);
    }
    applyLanguage();
  });
  applyLanguage();
})();
