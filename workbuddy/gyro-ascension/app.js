(() => {
  'use strict';

  const SAVE_KEY = 'rotorbound-ascension-v1';
  const MAX_RUN_SECONDS = 16;
  const PARTS = [
    { id: 'shell', symbol: 'T', name: '曜石顶盖', effect: '提高动能上限', rank: 'rare', baseCost: 60, power: 7 },
    { id: 'ring', symbol: 'R', name: '回声锋环', effect: '提升连段收益', rank: 'common', baseCost: 88, power: 9 },
    { id: 'core', symbol: 'C', name: '脉冲星核', effect: '提高充能速度', rank: 'rare', baseCost: 120, power: 13 },
    { id: 'tip', symbol: 'P', name: '磁悬轴尖', effect: '降低动能衰减', rank: 'common', baseCost: 72, power: 8 },
  ];
  const TRIALS = [
    { id: 'moth', mark: 'Ⅰ', name: '铜翅巡游者', note: '短促 · 轻量级', threshold: 68, reward: 180, unlock: 0 },
    { id: 'wisp', mark: 'Ⅱ', name: '雾港棱镜', note: '多段 · 反击型', threshold: 104, reward: 340, unlock: 1 },
    { id: 'monolith', mark: 'Ⅲ', name: '黑曜回声', note: '终局 · 高压型', threshold: 152, reward: 620, unlock: 2 },
  ];

  const initialState = () => ({
    credits: 340,
    dust: 0,
    parts: { shell: 1, ring: 1, core: 1, tip: 1 },
    cleared: [],
    totalTurns: 0,
    peakSpeed: 0,
    earned: 0,
    wins: 0,
    attempts: 0,
    totalRuns: 0,
    lastSeen: Date.now(),
    sound: true,
  });

  const state = loadState();
  const run = {
    active: false,
    mode: 'training',
    elapsed: 0,
    momentum: 0,
    charge: 0,
    combo: 0,
    earned: 0,
    pulses: 0,
    overdriveUntil: 0,
    selectedTrial: null,
    lastTick: performance.now(),
  };
  const particles = [];
  const sparks = [];
  const canvas = document.querySelector('#arenaCanvas');
  const ctx = canvas.getContext('2d');
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let raf = 0;
  let rotation = 0;
  let lastSave = 0;

  const el = (selector) => document.querySelector(selector);
  const els = {
    credits: el('#creditsValue'), dust: el('#dustValue'), power: el('#powerValue'),
    buildName: el('#buildName'), summaryName: el('#summaryName'), summaryLine: el('#summaryLine'),
    efficiency: el('#efficiencyValue'), speed: el('#speedValue'), combo: el('#comboValue'),
    timer: el('#timerValue'), runLabel: el('#runLabel'), momentumText: el('#momentumText'),
    momentumBar: el('#momentumBar'), chargeText: el('#chargeText'), chargeBar: el('#chargeBar'),
    arenaTitle: el('#arenaTitle'), missionTitle: el('#missionTitle'), missionDescription: el('#missionDescription'),
    missionProgress: el('#missionProgress'), missionBar: el('#missionBar'), partList: el('#partList'),
    trialList: el('#trialList'), modalTrials: el('#modalTrials'), prestigeText: el('#prestigeText'),
    prestigeButton: el('#prestigeButton'), defeated: el('#defeatedValue'), income: el('#incomeValue'),
    nextUnlock: el('#nextUnlock'), nextUnlockText: el('#nextUnlockText'), totalTurns: el('#totalTurnsValue'),
    peakSpeed: el('#peakSpeedValue'), earned: el('#earnedValue'), winRate: el('#winRateValue'),
    days: el('#daysValue'), toastStack: el('#toastStack'), spinButton: el('#spinButton'),
    resonanceButton: el('#resonanceButton'), overdriveButton: el('#overdriveButton'), trialModal: el('#trialModal'),
    saveStatus: el('#saveStatus'), soundButton: el('#soundButton'), resetButton: el('#resetButton'),
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!saved) return initialState();
      const fresh = { ...initialState(), ...saved, parts: { ...initialState().parts, ...(saved.parts || {}) } };
      const offlineSeconds = Math.max(0, Math.min(1800, (Date.now() - (saved.lastSeen || Date.now())) / 1000));
      if (offlineSeconds > 45) {
        const offlineGain = Math.floor(offlineSeconds * incomePerRotation(fresh) * .018);
        if (offlineGain > 0) {
          fresh.credits += offlineGain;
          fresh.earned += offlineGain;
          setTimeout(() => toast(`离线协议回收了 ${offlineGain} 齿轮币`, 'amber'), 500);
        }
      }
      fresh.lastSeen = Date.now();
      return fresh;
    } catch {
      return initialState();
    }
  }

  function saveState() {
    state.lastSeen = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    lastSave = performance.now();
    els.saveStatus.textContent = '自动保存已更新';
    setTimeout(() => { if (performance.now() - lastSave > 700) els.saveStatus.textContent = '自动保存已开启'; }, 900);
  }

  function power() {
    return Math.round(42 + Object.entries(state.parts).reduce((sum, [id, level]) => sum + PARTS.find((part) => part.id === id).power * level, 0) + state.dust * 8);
  }

  function maxMomentum() { return 100 + state.parts.shell * 7 + state.parts.core * 4 + state.dust * 6; }
  function decayRate() { return Math.max(1.7, 4.4 - state.parts.tip * .32 - state.dust * .17); }
  function chargeRate() { return 2.1 + state.parts.core * .42 + state.parts.ring * .12; }
  function incomePerRotation(current = state) {
    const partLevel = Object.values(current.parts).reduce((sum, level) => sum + level, 0);
    return Math.max(.2, .24 + partLevel * .045 + current.dust * .055);
  }
  function upgradeCost(part) { return Math.round(part.baseCost * Math.pow(1.24, state.parts[part.id] - 1)); }
  function efficiency() { return Math.min(99.9, 38 + state.parts.tip * 4.5 + state.parts.core * 2.2 + state.dust * 3); }
  function formatNumber(value) { return Math.floor(value).toLocaleString('zh-CN'); }

  function render(full = true) {
    const currentPower = power();
    const speed = Math.round(run.momentum * 10 + currentPower * 2.5);
    els.credits.textContent = formatNumber(state.credits);
    els.dust.textContent = formatNumber(state.dust);
    els.power.textContent = currentPower;
    els.efficiency.textContent = `${efficiency().toFixed(1)}%`;
    els.speed.textContent = String(speed).padStart(3, '0');
    els.combo.textContent = `× ${run.combo}`;
    els.timer.textContent = run.active ? Math.max(0, MAX_RUN_SECONDS - run.elapsed).toFixed(1).padStart(4, '0') : '00.0';
    els.momentumText.textContent = `${Math.round(run.momentum)} / ${Math.round(maxMomentum())}`;
    els.momentumBar.style.width = `${Math.min(100, (run.momentum / maxMomentum()) * 100)}%`;
    els.chargeText.textContent = `${Math.round(run.charge)}%`;
    els.chargeBar.style.width = `${Math.min(100, run.charge)}%`;
    els.buildName.textContent = state.dust ? `星尘升格体 · ${state.dust}` : '曙光试作体';
    els.summaryName.textContent = state.dust ? `星尘升格体 ${toRoman(state.dust)}` : '曙光试作体';
    els.summaryLine.textContent = state.dust ? `永久增幅 · 产出 ×${(1 + state.dust * .18).toFixed(2)}` : '平衡型 · 可持续回转';
    els.income.textContent = incomePerRotation().toFixed(2);
    els.totalTurns.textContent = formatNumber(state.totalTurns);
    els.peakSpeed.textContent = formatNumber(state.peakSpeed);
    els.earned.textContent = formatNumber(state.earned);
    els.winRate.textContent = state.attempts ? `${Math.round((state.wins / state.attempts) * 100)}%` : '—';
    els.days.textContent = String(Math.max(1, Math.ceil((Date.now() - (state.lastSeen || Date.now())) / 86400000))).padStart(2, '0');
    els.defeated.textContent = `${state.cleared.length} / ${TRIALS.length}`;
    els.resonanceButton.disabled = !run.active || run.charge < 25;
    els.overdriveButton.disabled = !run.active || run.charge < 70 || performance.now() < run.overdriveUntil;
    updateRunLabels();
    renderMission();
    renderPrestige();
    if (full) {
      renderParts();
      renderTrials();
    }
  }

  function renderParts() {
    els.partList.innerHTML = PARTS.map((part) => {
      const level = state.parts[part.id];
      const cost = upgradeCost(part);
      return `<div class="part-row" data-rank="${part.rank}">
        <div class="part-symbol">${part.symbol}</div>
        <div class="part-info"><strong>${part.name}</strong><span>${part.effect} · +${part.power * level} 战力</span></div>
        <div class="part-level">Lv.${level}</div>
        <button class="upgrade-button" data-upgrade="${part.id}" type="button" ${state.credits < cost ? 'disabled' : ''}><b>升级</b><small>✦ ${formatNumber(cost)}</small></button>
      </div>`;
    }).join('');
    els.partList.querySelectorAll('[data-upgrade]').forEach((button) => button.addEventListener('click', () => upgradePart(button.dataset.upgrade)));
  }

  function renderTrials() {
    els.trialList.innerHTML = TRIALS.map((trial, index) => {
      const locked = index > state.cleared.length;
      const cleared = state.cleared.includes(trial.id);
      return `<div class="trial-row ${locked ? 'is-locked' : ''} ${cleared ? 'is-cleared' : ''}">
        <div class="trial-badge">${trial.mark}</div><div><strong>${trial.name}</strong><span>${trial.note} · 战力 ${trial.threshold}</span></div>
        <button type="button" data-trial="${trial.id}" ${locked ? 'disabled' : ''}>${cleared ? '再战' : '出击'}</button>
      </div>`;
    }).join('');
    els.trialList.querySelectorAll('[data-trial]').forEach((button) => button.addEventListener('click', () => openTrial(button.dataset.trial)));
    els.modalTrials.innerHTML = TRIALS.map((trial, index) => {
      const locked = index > state.cleared.length;
      const cleared = state.cleared.includes(trial.id);
      return `<div class="modal-trial ${locked ? 'is-locked' : ''} ${cleared ? 'is-cleared' : ''}">
        <div class="modal-trial-mark">${trial.mark}</div><div><strong>${trial.name}</strong><span>${trial.note} · 目标评分 ${trial.threshold} · 胜利奖励 ✦ ${trial.reward}</span></div>
        <button type="button" data-modal-trial="${trial.id}" ${locked ? 'disabled' : ''}>${locked ? '未解锁' : '进入'}</button>
      </div>`;
    }).join('');
    els.modalTrials.querySelectorAll('[data-modal-trial]').forEach((button) => button.addEventListener('click', () => startTrial(button.dataset.modalTrial)));
  }

  function renderMission() {
    let title = '让训练台先亮起来';
    let description = '完成一次 8 秒训练，获取第一笔齿轮币。';
    let current = Math.min(8, state.totalRuns ? 8 : (run.active ? Math.floor(run.elapsed) : 0));
    let target = 8;
    if (state.totalRuns >= 1 && state.cleared.length === 0) {
      title = '把动能推过临界线'; description = '完成第一场试炼，打开核心舱第二层。'; current = state.wins; target = 1;
    } else if (state.cleared.length > 0 && state.cleared.length < 3) {
      title = '继续校准星核'; description = `再完成 ${3 - state.cleared.length} 场试炼，准备升格。`; current = state.cleared.length; target = 3;
    } else if (state.cleared.length === 3) {
      title = '进入星尘循环'; description = '累计回转达到 600 圈，升格为永久核心。'; current = Math.min(600, Math.round(state.totalTurns)); target = 600;
    }
    els.missionTitle.textContent = title;
    els.missionDescription.textContent = description;
    els.missionProgress.textContent = `${formatNumber(current)} / ${formatNumber(target)}`;
    els.missionBar.style.width = `${Math.min(100, (current / target) * 100)}%`;
  }

  function renderPrestige() {
    const ready = state.totalTurns >= 600 && state.credits >= 800;
    els.prestigeButton.disabled = !ready;
    els.prestigeText.textContent = ready ? '星核已达到升格条件，重置部件以获得永久增幅。' : `累计回转 ${formatNumber(state.totalTurns)} / 600 · 齿轮币 ${formatNumber(state.credits)} / 800`;
  }

  function updateRunLabels() {
    if (run.active && run.mode === 'trial') {
      const trial = TRIALS.find((item) => item.id === run.selectedTrial);
      els.arenaTitle.textContent = `${trial.name} · 试炼中`;
      els.runLabel.textContent = run.overdriveUntil > performance.now() ? '超载爆旋' : '维持动能';
      els.spinButton.querySelector('b').textContent = '加速爆旋';
      els.spinButton.querySelector('small').textContent = '持续点击抢下评分';
    } else if (run.active) {
      els.arenaTitle.textContent = '训练模式 · 动能采样中';
      els.runLabel.textContent = run.overdriveUntil > performance.now() ? '超载爆旋' : '保持节奏';
      els.spinButton.querySelector('b').textContent = '继续加速';
      els.spinButton.querySelector('small').textContent = '点击或按空格维持动能';
    } else {
      els.arenaTitle.textContent = '静默待机 · 训练模式';
      els.runLabel.textContent = '准备起旋';
      els.spinButton.querySelector('b').textContent = '开始爆旋';
      els.spinButton.querySelector('small').textContent = '点击或按空格维持动能';
    }
  }

  function upgradePart(id) {
    const part = PARTS.find((item) => item.id === id);
    const cost = upgradeCost(part);
    if (state.credits < cost) return toast('齿轮币不足，先去训练台回收动能。');
    state.credits -= cost;
    state.parts[id] += 1;
    beep(410, .05, 'sine');
    toast(`${part.name} 升至 Lv.${state.parts[id]}，战力 +${part.power}`, 'amber');
    saveState();
    render();
  }

  function beginRun(mode = 'training', trialId = null) {
    if (run.active) return;
    run.active = true;
    run.mode = mode;
    run.elapsed = 0;
    run.momentum = 17 + Math.min(12, state.parts.shell * 1.4);
    run.charge = 0;
    run.combo = 0;
    run.earned = 0;
    run.pulses = 0;
    run.overdriveUntil = 0;
    run.selectedTrial = trialId;
    run.lastTick = performance.now();
    if (mode === 'trial') {
      els.trialModal.close();
      switchView('forge');
      toast('试炼开始，保持你的节奏。', 'amber');
    } else {
      toast('星核已点火，按住节奏让动能持续。');
    }
    beep(250, .1, 'triangle');
    render();
  }

  function tapSpin() {
    if (!run.active) return beginRun();
    const multiplier = run.overdriveUntil > performance.now() ? 1.7 : 1;
    const gain = (7.5 + state.parts.shell * .65 + state.parts.core * .3) * multiplier;
    run.momentum = Math.min(maxMomentum(), run.momentum + gain);
    run.combo = Math.min(99, run.combo + 1);
    run.charge = Math.min(100, run.charge + 2.4 + state.parts.core * .12);
    state.peakSpeed = Math.max(state.peakSpeed, Math.round(run.momentum * 10 + power() * 2.5));
    sparks.push({ x: .5 + (Math.random() - .5) * .12, y: .56 + (Math.random() - .5) * .1, life: 1, color: Math.random() > .5 ? 'teal' : 'amber' });
    beep(290 + Math.min(360, run.combo * 6), .025, 'square');
    render();
  }

  function useResonance() {
    if (!run.active || run.charge < 25) return;
    run.charge -= 25;
    run.momentum = Math.min(maxMomentum(), run.momentum + 29 + state.parts.core * 2);
    run.combo += 3;
    run.pulses += 1;
    sparks.push({ x: .5, y: .53, life: 1, color: 'teal', burst: true });
    toast('共振脉冲已释放，动能回升。');
    beep(600, .12, 'sine');
    render();
  }

  function useOverdrive() {
    if (!run.active || run.charge < 70) return;
    run.charge -= 70;
    run.overdriveUntil = performance.now() + 3200;
    run.momentum = Math.min(maxMomentum(), run.momentum + 42);
    run.combo += 6;
    sparks.push({ x: .5, y: .54, life: 1, color: 'amber', burst: true });
    toast('超载爆旋！收益倍率已提升。', 'amber');
    beep(820, .17, 'sawtooth');
    render();
  }

  function finishRun(reason = 'complete') {
    if (!run.active) return;
    const wasTrial = run.mode === 'trial';
    const trial = TRIALS.find((item) => item.id === run.selectedTrial);
    run.active = false;
    state.totalRuns += 1;
    state.totalTurns += Math.round(run.elapsed * (run.momentum + 14) * .72);
    const baseReward = Math.max(12, Math.floor(run.earned + run.momentum * .68 + power() * .12));
    if (wasTrial) {
      state.attempts += 1;
      const score = Math.round(run.momentum * .62 + run.combo * 1.9 + power() * .33 + run.pulses * 8);
      const won = reason === 'complete' && score >= trial.threshold;
      if (won) {
        state.wins += 1;
        if (!state.cleared.includes(trial.id)) state.cleared.push(trial.id);
        const reward = trial.reward + baseReward;
        state.credits += reward;
        state.earned += reward;
        toast(`${trial.name} 已突破 · 评分 ${score} · 获得 ✦ ${reward}`, 'amber');
        beep(710, .18, 'triangle');
      } else {
        const consolation = Math.floor(baseReward * .45);
        state.credits += consolation;
        state.earned += consolation;
        toast(`试炼未通过 · 评分 ${score}/${trial.threshold} · 回收 ✦ ${consolation}`);
        beep(170, .16, 'sawtooth');
      }
    } else {
      state.credits += baseReward;
      state.earned += baseReward;
      toast(`训练完成 · 回收 ✦ ${baseReward}`, 'amber');
      beep(520, .1, 'triangle');
    }
    run.mode = 'training';
    run.selectedTrial = null;
    run.momentum = 0;
    run.charge = 0;
    run.combo = 0;
    saveState();
    render();
  }

  function openTrial(trialId) {
    const trial = TRIALS.find((item) => item.id === trialId);
    if (!trial || TRIALS.findIndex((item) => item.id === trialId) > state.cleared.length) return;
    els.modalTrials.innerHTML = TRIALS.map((item, index) => {
      const locked = index > state.cleared.length;
      const cleared = state.cleared.includes(item.id);
      return `<div class="modal-trial ${locked ? 'is-locked' : ''} ${cleared ? 'is-cleared' : ''}">
        <div class="modal-trial-mark">${item.mark}</div><div><strong>${item.name}</strong><span>${item.note} · 目标评分 ${item.threshold} · 胜利奖励 ✦ ${item.reward}</span></div>
        <button type="button" data-modal-trial="${item.id}" ${locked ? 'disabled' : ''}>${locked ? '未解锁' : '进入'}</button>
      </div>`;
    }).join('');
    els.modalTrials.querySelectorAll('[data-modal-trial]').forEach((button) => button.addEventListener('click', () => startTrial(button.dataset.modalTrial)));
    els.trialModal.showModal();
  }

  function startTrial(trialId) {
    beginRun('trial', trialId);
  }

  function switchView(view) {
    document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('is-active', button.dataset.view === view));
    document.querySelectorAll('[data-panel]').forEach((panel) => panel.classList.toggle('is-hidden', panel.dataset.panel !== view));
  }

  function prestige() {
    if (state.totalTurns < 600 || state.credits < 800) return;
    state.dust += 1;
    state.credits = 300 + state.dust * 80;
    state.parts = { shell: 1, ring: 1, core: 1, tip: 1 };
    state.totalTurns = 0;
    state.cleared = [];
    state.attempts = 0;
    state.wins = 0;
    toast(`星尘核心 ${state.dust} 已铸成，永久增幅生效。`, 'amber');
    beep(930, .22, 'sine');
    saveState();
    render();
  }

  function resetSave() {
    if (!window.confirm('确定清除本地档案吗？这会重置全部升级与进度。')) return;
    Object.assign(state, initialState());
    run.active = false;
    run.mode = 'training';
    run.elapsed = 0;
    run.momentum = 0;
    run.charge = 0;
    run.combo = 0;
    run.earned = 0;
    run.pulses = 0;
    run.overdriveUntil = 0;
    run.selectedTrial = null;
    localStorage.removeItem(SAVE_KEY);
    toast('档案已清除，新的旋转协议已准备。');
    saveState();
    switchView('forge');
    render();
  }

  function toast(message, tone = '') {
    const item = document.createElement('div');
    item.className = `toast ${tone ? `is-${tone}` : ''}`;
    item.textContent = message;
    els.toastStack.append(item);
    setTimeout(() => item.remove(), 3400);
  }

  function beep(frequency, duration, type) {
    if (!state.sound) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const audio = beep.audio || (beep.audio = new AudioContext());
    if (audio.state === 'suspended') audio.resume();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.035, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
  }

  function toRoman(value) {
    return ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ'][Math.min(5, Math.max(0, value - 1))] || 'Ⅵ';
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addAmbientParticle() {
    particles.push({ x: Math.random(), y: .25 + Math.random() * .52, radius: .5 + Math.random() * 1.4, speed: .1 + Math.random() * .4, alpha: .12 + Math.random() * .55, phase: Math.random() * Math.PI * 2 });
  }

  function drawArena(now) {
    const width = canvas.clientWidth || 900;
    const height = canvas.clientHeight || 560;
    ctx.clearRect(0, 0, width, height);
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#09161a'); gradient.addColorStop(.52, '#0a1217'); gradient.addColorStop(1, '#101b1d');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
    drawBackdrop(width, height, now);
    const centerX = width * .5; const centerY = height * .54; const arenaRadius = Math.min(width, height) * .34;
    ctx.save();
    ctx.translate(centerX, centerY);
    drawArenaRings(arenaRadius, now);
    if (run.mode === 'trial' && run.active) drawOpponent(arenaRadius, now);
    drawGyro(arenaRadius, now);
    ctx.restore();
    drawSparks(width, height);
  }

  function drawBackdrop(width, height, now) {
    ctx.save();
    ctx.strokeStyle = 'rgba(126,225,197,.07)'; ctx.lineWidth = 1;
    for (let y = height * .18; y < height * .92; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
    for (let x = -width; x < width * 2; x += 72) { ctx.beginPath(); ctx.moveTo(width * .5, height * .45); ctx.lineTo(x, height); ctx.stroke(); }
    ctx.fillStyle = 'rgba(126,225,197,.42)';
    particles.forEach((particle) => {
      const x = particle.x * width + Math.sin(now * .0002 * particle.speed + particle.phase) * 12;
      const y = particle.y * height;
      ctx.globalAlpha = particle.alpha * (.7 + Math.sin(now * .001 + particle.phase) * .3);
      ctx.beginPath(); ctx.arc(x, y, particle.radius, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1; ctx.restore();
  }

  function drawArenaRings(radius, now) {
    const pulse = 1 + Math.sin(now * .002) * .012;
    for (let index = 0; index < 4; index += 1) {
      ctx.beginPath(); ctx.ellipse(0, 0, radius * (1 + index * .18) * pulse, radius * (.34 + index * .035), 0, 0, Math.PI * 2);
      ctx.strokeStyle = index === 0 ? 'rgba(126,225,197,.55)' : 'rgba(126,225,197,.12)';
      ctx.lineWidth = index === 0 ? 2 : 1; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, radius * .92, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(243,183,106,.2)'; ctx.setLineDash([2, 14]); ctx.stroke(); ctx.setLineDash([]);
    for (let index = 0; index < 12; index += 1) {
      const angle = index / 12 * Math.PI * 2 + now * .00008;
      const x = Math.cos(angle) * radius * 1.24; const y = Math.sin(angle) * radius * .45;
      ctx.fillStyle = index % 3 === 0 ? 'rgba(243,183,106,.6)' : 'rgba(126,225,197,.35)';
      ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawGyro(radius, now) {
    const spin = rotation + now * .00012 * (1 + run.momentum / 27);
    const scale = .88 + Math.min(.18, run.momentum / 1000);
    ctx.save(); ctx.scale(scale, scale);
    const glow = ctx.createRadialGradient(0, 4, 8, 0, 4, radius * .74);
    glow.addColorStop(0, run.overdriveUntil > performance.now() ? 'rgba(243,183,106,.3)' : 'rgba(126,225,197,.22)'); glow.addColorStop(1, 'rgba(126,225,197,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, radius * .75, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(spin);
    for (let index = 0; index < 5; index += 1) {
      ctx.save(); ctx.rotate(index * Math.PI * 2 / 5);
      const blade = ctx.createLinearGradient(0, -radius * .55, 0, radius * .08);
      blade.addColorStop(0, index % 2 ? '#d7a15e' : '#77d4bd'); blade.addColorStop(.5, '#223f42'); blade.addColorStop(1, '#0b1318');
      ctx.fillStyle = blade; ctx.strokeStyle = 'rgba(232,241,235,.42)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-radius * .075, 0); ctx.quadraticCurveTo(-radius * .22, -radius * .2, -radius * .13, -radius * .53); ctx.quadraticCurveTo(0, -radius * .61, radius * .14, -radius * .48); ctx.quadraticCurveTo(radius * .24, -.2 * radius, radius * .08, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#182d32'; ctx.strokeStyle = '#b6ffe6'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, radius * .33, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(126,225,197,.18)'; ctx.beginPath(); ctx.arc(0, 0, radius * .24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(243,183,106,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, radius * .16, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    if (run.active) {
      ctx.save(); ctx.globalAlpha = .17 + Math.min(.25, run.momentum / 400); ctx.strokeStyle = run.overdriveUntil > performance.now() ? '#f3b76a' : '#7ee1c5'; ctx.lineWidth = 2; ctx.setLineDash([5, 8]); ctx.beginPath(); ctx.arc(0, 0, radius * (.65 + Math.sin(now * .006) * .03), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }

  function drawOpponent(radius, now) {
    const trial = TRIALS.find((item) => item.id === run.selectedTrial);
    const x = radius * .92; const y = -radius * .1;
    const enemyGlow = ctx.createRadialGradient(x, y, 2, x, y, radius * .45); enemyGlow.addColorStop(0, 'rgba(250,128,109,.28)'); enemyGlow.addColorStop(1, 'rgba(250,128,109,0)'); ctx.fillStyle = enemyGlow; ctx.beginPath(); ctx.arc(x, y, radius * .46, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(-rotation * .72 - now * .00008);
    ctx.strokeStyle = 'rgba(250,128,109,.62)'; ctx.fillStyle = 'rgba(82,31,35,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, radius * .2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let index = 0; index < 4; index += 1) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(-radius * .04, 0); ctx.lineTo(radius * .34, -radius * .06); ctx.lineTo(radius * .26, radius * .1); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(250,128,109,.72)'; ctx.font = '11px "Barlow Condensed"'; ctx.textAlign = 'center'; ctx.fillText(trial.name.toUpperCase(), x, y + radius * .46);
    ctx.strokeStyle = 'rgba(250,128,109,.22)'; ctx.lineWidth = 1; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.ellipse(x, y, radius * .34, radius * .13, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }

  function drawSparks(width, height) {
    sparks.forEach((spark) => {
      const x = spark.x * width; const y = spark.y * height;
      ctx.save(); ctx.globalAlpha = spark.life; ctx.strokeStyle = spark.color === 'amber' ? '#f3b76a' : '#7ee1c5'; ctx.fillStyle = ctx.strokeStyle;
      if (spark.burst) { ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, (1 - spark.life) * 120, 0, Math.PI * 2); ctx.stroke(); }
      for (let index = 0; index < (spark.burst ? 12 : 4); index += 1) { const angle = index / 4 * Math.PI * 2 + (1 - spark.life) * 2; const length = (1 - spark.life) * (spark.burst ? 36 : 18); ctx.beginPath(); ctx.moveTo(x + Math.cos(angle) * length * .2, y + Math.sin(angle) * length * .2); ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length); ctx.stroke(); }
      ctx.restore(); spark.life -= spark.burst ? .036 : .06;
    });
    for (let index = sparks.length - 1; index >= 0; index -= 1) if (sparks[index].life <= 0) sparks.splice(index, 1);
  }

  function loop(now) {
    const dt = Math.min(.05, (now - run.lastTick) / 1000 || 0);
    run.lastTick = now;
    rotation += dt * (0.6 + run.momentum * .025);
    if (run.active) {
      run.elapsed += dt;
      const overdrive = run.overdriveUntil > now;
      run.momentum = Math.max(0, run.momentum - dt * (overdrive ? decayRate() * .43 : decayRate()));
      run.charge = Math.min(100, run.charge + dt * chargeRate() * (overdrive ? 1.15 : 1));
      const rewardRate = incomePerRotation() * (1 + run.combo * .006) * (overdrive ? 2.15 : 1);
      run.earned += dt * Math.max(0, run.momentum) * rewardRate * .22;
      state.totalTurns += dt * run.momentum * .72;
      if (run.momentum <= 0 || run.elapsed >= MAX_RUN_SECONDS) finishRun(run.elapsed >= MAX_RUN_SECONDS ? 'complete' : 'depleted');
    }
    if (particles.length < 34) addAmbientParticle();
    render(false);
    drawArena(now);
    raf = requestAnimationFrame(loop);
  }

  document.querySelectorAll('.nav-item, [data-view="trials"]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
  els.spinButton.addEventListener('click', tapSpin);
  els.resonanceButton.addEventListener('click', useResonance);
  els.overdriveButton.addEventListener('click', useOverdrive);
  els.prestigeButton.addEventListener('click', prestige);
  els.resetButton.addEventListener('click', resetSave);
  el('#closeModalButton').addEventListener('click', () => els.trialModal.close());
  els.soundButton.addEventListener('click', () => { state.sound = !state.sound; els.soundButton.classList.toggle('is-on', state.sound); els.soundButton.textContent = state.sound ? '♫' : '×'; saveState(); });
  window.addEventListener('resize', resizeCanvas);
  document.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && els.trialModal.open) { els.trialModal.close(); return; }
    if (event.code === 'Space') { event.preventDefault(); tapSpin(); }
    if (event.code === 'KeyR') useResonance();
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') useOverdrive();
  });
  window.addEventListener('beforeunload', saveState);

  els.soundButton.classList.toggle('is-on', state.sound);
  resizeCanvas();
  render();
  raf = requestAnimationFrame(loop);
})();
