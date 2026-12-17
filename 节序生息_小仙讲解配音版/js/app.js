/* ============================================
   二十四节气·八段锦 VR - 主应用逻辑
   ============================================ */

// ---- 全局状态 ----
const AppState = {
  currentTermIndex: 3,       // 默认春分
  trainingActive: false,
  currentMovement: 0,
  movementQueue: [0,1,2,3,4,5,6,7],
  queuePosition: 0,
  agentPlan: null,
  movementTimer: null,
  speechEnabled: true,
  inVRMode: false,
  assetsLoaded: false,
  practiceStarted: false,
  movementScores: [],
};

// ---- 加载管理 ----
function initLoading() {
  const scene = document.querySelector('a-scene');
  const loadingScreen = document.getElementById('loading-screen');
  const progressBar = document.querySelector('.loading-progress-bar');
  const loadingText = document.querySelector('.loading-text');

  if (!scene) return;

  let progress = 0;
  const updateProgress = () => {
    progress = Math.min(progress + 5, 90);
    if (progressBar) progressBar.style.width = progress + '%';
  };

  const interval = setInterval(updateProgress, 200);

  scene.addEventListener('loaded', () => {
    clearInterval(interval);
    if (progressBar) progressBar.style.width = '100%';
    if (loadingText) loadingText.textContent = '场景就绪';
    setTimeout(() => {
      if (loadingScreen) loadingScreen.classList.add('hidden');
      AppState.assetsLoaded = true;
    }, 600);
  });

  // 超时兜底（确保不会卡在加载屏）
  setTimeout(() => {
    clearInterval(interval);
    if (loadingScreen && !loadingScreen.classList.contains('hidden')) {
      if (progressBar) progressBar.style.width = '100%';
      if (loadingText) loadingText.textContent = '场景就绪';
      setTimeout(() => {
        loadingScreen.classList.add('hidden');
        AppState.assetsLoaded = true;
      }, 400);
    }
  }, 8000);
}

// ---- 节气选择轮盘 ----
function initSolarTermWheel() {
  const wheel = document.querySelector('.solar-term-wheel');
  if (!wheel) return;

  const radius = 130;
  const centerX = 180;
  const centerY = 180;

  SOLAR_TERMS.forEach((term, idx) => {
    const angle = (idx / SOLAR_TERMS.length) * Math.PI * 2 - Math.PI / 2;
    const x = centerX + Math.cos(angle) * radius - 24;
    const y = centerY + Math.sin(angle) * radius - 24;

    const item = document.createElement('div');
    item.className = `solar-term-item season-${term.season}`;
    item.style.left = x + 'px';
    item.style.top = y + 'px';
    item.textContent = term.name;
    item.dataset.index = idx;

    if (idx === AppState.currentTermIndex) {
      item.classList.add('active');
    }

    item.addEventListener('click', () => {
      selectSolarTerm(idx);
    });

    wheel.appendChild(item);
  });

  // 更新中心文字
  updateCenterText();
}

function selectSolarTerm(index) {
  if (window.AudioExperience) AudioExperience.playTerm(SOLAR_TERMS[index].name);
  AppState.currentTermIndex = index;
  const term = SOLAR_TERMS[index];
  try {
    sessionStorage.setItem('selectedTerm', term.name);
    const savedPlan = JSON.parse(sessionStorage.getItem('agentPlan') || 'null');
    if (savedPlan && savedPlan.termName !== term.name) sessionStorage.removeItem('agentPlan');
  } catch (e) {}

  // 更新轮盘高亮
  document.querySelectorAll('.solar-term-item').forEach((item, idx) => {
    item.classList.toggle('active', idx === index);
  });

  updateCenterText();

  // 更新 VR 环境
  const scene = document.querySelector('a-scene');
  if (scene) {
    scene.setAttribute('solar-env', `termIndex: ${index}`);
  }

  // 播报节气名
  speak(term.name + '。' + term.desc);
}

function updateCenterText() {
  const centerText = document.querySelector('.solar-term-center-text');
  if (centerText) {
    const term = SOLAR_TERMS[AppState.currentTermIndex];
    centerText.textContent = term.name;
  }
}

// ---- 节气信息浮窗 ----
function showTermInfo(term) {
  const popup = document.getElementById('term-info-popup');
  if (!popup) return;

  const nameEl = popup.querySelector('.term-info-name');
  const descEl = popup.querySelector('.term-info-desc');

  if (nameEl) nameEl.textContent = term.name;
  if (descEl) descEl.textContent = term.envHint;

  popup.classList.add('show');
  clearTimeout(window._termInfoTimeout);
  window._termInfoTimeout = setTimeout(() => {
    popup.classList.remove('show');
  }, 4000);
}

// ---- 训练流程 ----
function startTraining() {
  if (window.AudioExperience) AudioExperience.unlock();
  if (!AppState.assetsLoaded) return;

  // 隐藏标题屏
  const titleScreen = document.getElementById('title-screen');
  if (titleScreen) titleScreen.classList.add('hidden');

  // 显示训练 HUD
  const hud = document.getElementById('training-hud');
  if (hud) hud.classList.add('active');

  AppState.trainingActive = true;
  AppState.currentMovement = 0;
  AppState.practiceStarted = false;
  AppState.movementScores = [];

  // 读取 Agent 编排的动作序列；无 Agent 方案时默认练习完整八式。
  AppState.movementQueue = [0,1,2,3,4,5,6,7];
  AppState.queuePosition = 0;
  AppState.agentPlan = null;
  try {
    const rawPlan = sessionStorage.getItem('agentPlan');
    if (rawPlan) {
      const plan = JSON.parse(rawPlan);
      const ids = Array.isArray(plan.movementIds) ? plan.movementIds : [];
      const validIds = [...new Set(ids.map(Number).filter(id => Number.isInteger(id) && id >= 1 && id <= 8))];
      if (validIds.length) {
        AppState.movementQueue = validIds.map(id => id - 1);
        AppState.agentPlan = plan;
      }
    }
  } catch (e) {
    console.warn('[Agent] 读取动作编排失败，回退完整八式：', e.message);
  }
  AppState.currentMovement = AppState.movementQueue[0] || 0;
  initStepDots();

  // 重置得分系统
  const tracker = document.querySelector('#camera-rig');
  if (tracker && tracker.components['pose-tracker']) {
    tracker.components['pose-tracker'].reset();
  }

  // 女孩移动到训练位置
  moveGirlToTrainingPosition();

  // 播报开场白
  const term = SOLAR_TERMS[AppState.currentTermIndex];
  const seasonTip = TERM_BADUANJIN_TIPS[term.season];
  const firstMove = BADUANJIN_MOVEMENTS[AppState.movementQueue[0]] || BADUANJIN_MOVEMENTS[0];
  speak(`欢迎来到${term.name}八段锦训练。${seasonTip}。今天从${firstMove.name}开始。`);

  // 延迟后开始第一个动作
  setTimeout(() => {
    startMovement(0);
  }, 3500);

  updateHUD();
}

function moveGirlToTrainingPosition() {
  const girl = document.querySelector('#girl-guide');
  if (!girl) return;

  // 获取相机位置，将女孩放在相机前方
  const camera = document.querySelector('[camera]');
  if (camera) {
    const camPos = camera.getAttribute('position') || { x: 0, y: 1.6, z: 0 };
    const camRot = camera.getAttribute('rotation') || { x: 0, y: 0, z: 0 };
    const rig = document.querySelector('#camera-rig');
    const rigPos = rig ? (rig.getAttribute('position') || { x: 0, y: 0, z: 0 }) : { x: 0, y: 0, z: 0 };

    // 相机局部坐标换算到世界坐标，避免角色被放到初始视野之外。
    const angle = (camRot.y || 0) * Math.PI / 180;
    const dist = 3.6;
    const targetX = rigPos.x + camPos.x - Math.sin(angle) * dist;
    const targetZ = rigPos.z + camPos.z - Math.cos(angle) * dist;

    const guide = girl.components['girl-3d-figure'];
    if (guide) {
      guide.moveTo(targetX, 0, targetZ);
      guide.setBillboardAngle(-(camRot.y || 0));
    }
  }
}

// 动作视频按真实动作编号绑定，不再把少量素材轮流套用到八式。
const MOVEMENT_DEMO_MEDIA = {
  1: { main: 'action-01-full', detail: 'action-01-detail', mode: 'dual', label: '全身示范 + 手部细节' },
  2: { main: 'action-02-bow', detail: null, mode: 'single', label: '全身动作示范' }
};

function pauseActiveDemoVideos() {
  if (window._videoSyncTimer) {
    clearInterval(window._videoSyncTimer);
    window._videoSyncTimer = null;
  }
  (window._activeDemoVideos || []).forEach(video => {
    try { video.pause(); } catch (e) {}
  });
  window._activeDemoVideos = [];
  window._activeDemoVideo = null;
}

function positionVideoGuideInFrontOfPlayer() {
  const guide = document.querySelector('#video-guide');
  const camera = document.querySelector('[camera]');
  if (!guide || !camera) return;
  const camPos = camera.getAttribute('position') || { x: 0, y: 1.6, z: 0 };
  const camRot = camera.getAttribute('rotation') || { x: 0, y: 0, z: 0 };
  const angle = (camRot.y || 0) * Math.PI / 180;
  const distance = 3.15;
  const x = camPos.x - Math.sin(angle) * distance;
  const z = camPos.z - Math.cos(angle) * distance;
  const rig = document.querySelector('#camera-rig');
  const rigPos = rig ? (rig.getAttribute('position') || { x: 0, y: 0, z: 0 }) : { x: 0, y: 0, z: 0 };
  guide.setAttribute('position', `${rigPos.x + x} 1.55 ${rigPos.z + z}`);
  guide.setAttribute('rotation', `0 ${camRot.y || 0} 0`);
}

function playMovementDemo(media) {
  pauseActiveDemoVideos();
  if (!media) return [];
  const mainVideo = document.getElementById(media.main);
  const detailVideo = media.detail ? document.getElementById(media.detail) : null;
  const mainPlane = document.getElementById('motion-main-plane');
  const detailPlane = document.getElementById('motion-detail-plane');
  const detailFrame = document.getElementById('motion-detail-frame');

  if (mainPlane && mainVideo) mainPlane.setAttribute('src', '#' + mainVideo.id);
  if (detailPlane && detailVideo) detailPlane.setAttribute('src', '#' + detailVideo.id);
  if (detailFrame) detailFrame.setAttribute('visible', media.mode === 'dual' && !!detailVideo);

  const active = [mainVideo, detailVideo].filter(Boolean);
  window._activeDemoVideos = active;
  window._activeDemoVideo = mainVideo || null;
  active.forEach(video => {
    try { video.pause(); video.currentTime = 0; video.playbackRate = 1; } catch (e) {}
  });
  active.forEach(video => {
    const promise = video.play();
    if (promise && promise.catch) promise.catch(err => {
      console.warn('[VR] 动作视频播放失败：', err.message);
      showDemoStatus('视频暂不可播放 · 请按动作口令跟练', false);
    });
  });

  // 两个视角来自同一套动作演示，轻量校准播放时间，避免画中画逐渐漂移。
  if (mainVideo && detailVideo) {
    window._videoSyncTimer = setInterval(() => {
      if (mainVideo.paused || detailVideo.paused) return;
      if (Math.abs(mainVideo.currentTime - detailVideo.currentTime) > 0.12) {
        try { detailVideo.currentTime = mainVideo.currentTime; } catch (e) {}
      }
    }, 250);
  }
  return active;
}

function startMovement(queuePosition) {
  AppState.practiceStarted = false;
  const queue = AppState.movementQueue && AppState.movementQueue.length
    ? AppState.movementQueue : [0,1,2,3,4,5,6,7];
  if (queuePosition >= queue.length) {
    completeTraining();
    return;
  }

  AppState.queuePosition = queuePosition;
  const movementIndex = queue[queuePosition];
  AppState.currentMovement = movementIndex;
  const baseMovement = BADUANJIN_MOVEMENTS[movementIndex];
  if (window.AudioExperience) AudioExperience.playMovement((baseMovement && baseMovement.id) || movementIndex + 1);
  const plannedMovement = AppState.agentPlan && Array.isArray(AppState.agentPlan.movements)
    ? AppState.agentPlan.movements.find(item => Number(item.id) === Number(baseMovement && baseMovement.id))
    : null;
  const movement = Object.assign({}, baseMovement || {}, plannedMovement || {});
  if (!baseMovement) {
    completeTraining();
    return;
  }

  updateHUD();

  const girl = document.querySelector('#girl-guide');
  const girlRig = girl && girl.components ? girl.components['girl-3d-figure'] : null;
  const videoGuide = document.querySelector('#video-guide');
  const media = MOVEMENT_DEMO_MEDIA[movement.id] || null;
  const activeVideos = playMovementDemo(media);

  if (media && activeVideos.length) {
    if (girl) girl.setAttribute('visible', 'false');
    if (videoGuide) {
      positionVideoGuideInFrontOfPlayer();
      videoGuide.setAttribute('visible', 'true');
    }
  } else {
    if (videoGuide) videoGuide.setAttribute('visible', 'false');
    if (girl) girl.setAttribute('visible', 'true');
    if (girlRig) girlRig.demonstrateMovement(movement.girlAnim || { scale: [1, 1.04, 1], rotation: 0 });
  }

  showWorldLabel(movement.name);
  speak(`第${movement.id}式，${movement.name}。${movement.description}。${movement.tips}`);

  const poseData = POSE_KEYFRAMES[movement.id];
  const checkType = poseData ? poseData.playerCheck.type : '';
  showDemoStatus(media ? `动作示范 · ${media.label}` : '动作口令示范 · 请观看', false);

  let remaining = movement.duration;
  const timerBar = document.getElementById('hud-progress-fill');
  const repEl = document.getElementById('hud-rep-count');
  if (AppState.movementTimer) clearInterval(AppState.movementTimer);

  AppState.movementTimer = setInterval(() => {
    remaining -= 0.1;
    const elapsed = movement.duration - remaining;
    const repCount = Math.min(10, Math.floor((elapsed / movement.duration) * 10) + 1);
    if (repEl) repEl.textContent = repCount;
    if (timerBar) timerBar.style.width = ((elapsed / movement.duration) * 100) + '%';

    // 前 6 秒观察示范；之后进入跟练。视频素材会继续循环播放，方便用户持续对照。
    if (elapsed >= 6 && !AppState.practiceStarted) {
      AppState.practiceStarted = true;
      showDemoStatus(media ? '请跟随全身示范 · 姿态检测中' : '请跟随动作引导 · 姿态检测中', true);
      if (girl && !media) {
        girl.setAttribute('visible', 'true');
        if (girlRig) girlRig.demonstrateMovement(movement.girlAnim || { scale: [1, 1.04, 1], rotation: 0 });
      }

      const tracker = document.querySelector('#camera-rig');
      if (tracker && tracker.components['pose-tracker']) {
        tracker.components['pose-tracker'].startPractice(checkType);
      }
      speak('现在请跟我一起做，动作舒缓，保持自然呼吸');
    }

    if (Math.abs(remaining - movement.duration / 2) < 0.1) {
      speak(movement.breathPattern);
    }

    if (remaining <= 0) {
      clearInterval(AppState.movementTimer);
      AppState.movementTimer = null;
      AppState.practiceStarted = false;
      hideWorldLabel();
      hideDemoStatus();

      let movementScore = 0;
      const tracker = document.querySelector('#camera-rig');
      if (tracker && tracker.components['pose-tracker']) {
        movementScore = tracker.components['pose-tracker'].endPractice();
      }
      showMovementScoreFeedback(movementScore, movement.name);

      pauseActiveDemoVideos();
      if (videoGuide) videoGuide.setAttribute('visible', 'false');
      if (girl) girl.setAttribute('visible', 'true');
      if (girlRig) girlRig.setIdle();

      if (queuePosition < queue.length - 1) {
        speak(`好，下一式。本式得分${movementScore}分。`);
        setTimeout(() => startMovement(queuePosition + 1), 2000);
      } else {
        completeTraining();
      }
    }
  }, 100);
}

function completeTraining() {
  if (window.AudioExperience) AudioExperience.playCompletion();
  AppState.trainingActive = false;
  if (AppState.movementTimer) {
    clearInterval(AppState.movementTimer);
    AppState.movementTimer = null;
  }

  hideWorldLabel();
  hideDemoStatus();

  // 女孩致谢
  const girl = document.querySelector('#girl-guide');
  // 停止视频跟练
  const videoGuide = document.querySelector('#video-guide');
  if (videoGuide) videoGuide.setAttribute('visible', 'false');
  if (girl) girl.setAttribute('visible', 'true');
  if (girl && girl.components['girl-3d-figure']) {
    girl.components['girl-3d-figure'].setIdle();
  }

  // 获取总分
  let totalScore = 0;
  const tracker = document.querySelector('#camera-rig');
  if (tracker && tracker.components['pose-tracker']) {
    totalScore = tracker.components['pose-tracker'].totalScore;
  }

  // 显示完成屏得分
  const scoreEl = document.getElementById('completion-score');
  if (scoreEl) scoreEl.textContent = totalScore;

  // 星级评定
  const starsEl = document.getElementById('completion-stars');
  if (starsEl) {
    let stars = 1;
    if (totalScore >= 600) stars = 5;
    else if (totalScore >= 450) stars = 4;
    else if (totalScore >= 300) stars = 3;
    else if (totalScore >= 150) stars = 2;
    starsEl.textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);
  }

  // 得分详情
  const detailEl = document.getElementById('completion-detail');
  if (detailEl) {
    const trackerComp = tracker ? tracker.components['pose-tracker'] : null;
    if (trackerComp && trackerComp.scoreHistory.length > 0) {
      const history = trackerComp.scoreHistory;
      let detail = '各式得分：\n';
      history.forEach((score, i) => {
        const movementIndex = (AppState.movementQueue || [0,1,2,3,4,5,6,7])[i];
        const movement = BADUANJIN_MOVEMENTS[movementIndex];
        detail += `第${movement ? movement.id : i+1}式 ${movement ? movement.shortName : ''}：${score}分\n`;
      });
      const avg = Math.round(totalScore / history.length);
      detail += `\n平均得分：${avg}分`;
      detailEl.textContent = detail;
    } else {
      detailEl.textContent = '请在 VR 模式下佩戴头显完成动作检测';
    }
  }

  speak(`本次节气练习完成。恭喜你完成${(AppState.movementQueue || []).length || 8}组动作。总得分${totalScore}分。动作以舒适为准，贵在持续。`);

  // 显示完成屏
  const completionScreen = document.getElementById('completion-screen');
  if (completionScreen) completionScreen.classList.add('show');

  // 隐藏 HUD
  const hud = document.getElementById('training-hud');
  if (hud) hud.classList.remove('active');
}

function pauseTraining() {
  if (window.AudioExperience) AudioExperience.pause();
  if (AppState.movementTimer) {
    clearInterval(AppState.movementTimer);
    AppState.movementTimer = null;
    pauseActiveDemoVideos();
    // 暂停姿态追踪
    const tracker = document.querySelector('#camera-rig');
    if (tracker && tracker.components['pose-tracker']) {
      tracker.components['pose-tracker'].practiceWindow = false;
    }
    speak('训练已暂停');
  }
}

function resumeTraining() {
  if (window.AudioExperience) AudioExperience.resume();
  if (!AppState.trainingActive) return;
  // 恢复姿态追踪
  const tracker = document.querySelector('#camera-rig');
  if (tracker && tracker.components['pose-tracker'] && AppState.practiceStarted) {
    const movement = BADUANJIN_MOVEMENTS[AppState.currentMovement];
    const poseData = POSE_KEYFRAMES[movement.id];
    if (poseData) {
      tracker.components['pose-tracker'].practiceWindow = true;
    }
  }
  startMovement(AppState.queuePosition);
}

function skipMovement() {
  if (AppState.movementTimer) {
    clearInterval(AppState.movementTimer);
    AppState.movementTimer = null;
  }
  pauseActiveDemoVideos();
  AppState.practiceStarted = false;
  hideWorldLabel();
  hideDemoStatus();

  // 结束当前练习
  const tracker = document.querySelector('#camera-rig');
  if (tracker && tracker.components['pose-tracker']) {
    tracker.components['pose-tracker'].endPractice();
  }

  const girl = document.querySelector('#girl-guide');
  // 清理视频跟练
  const videoGuide = document.querySelector('#video-guide');
  if (videoGuide) videoGuide.setAttribute('visible', 'false');
  pauseActiveDemoVideos();
  if (girl) girl.setAttribute('visible', 'true');
  if (girl && girl.components['girl-3d-figure']) {
    girl.components['girl-3d-figure'].setIdle();
  }
  startMovement(AppState.queuePosition + 1);
}

function exitTraining() {
  if (window.AudioExperience) AudioExperience.playExit();
  AppState.trainingActive = false;
  AppState.practiceStarted = false;
  if (AppState.movementTimer) {
    clearInterval(AppState.movementTimer);
    AppState.movementTimer = null;
  }
  hideWorldLabel();
  hideDemoStatus();

  // 停止姿态追踪
  const tracker = document.querySelector('#camera-rig');
  if (tracker && tracker.components['pose-tracker']) {
    tracker.components['pose-tracker'].endPractice();
  }

  const hud = document.getElementById('training-hud');
  if (hud) hud.classList.remove('active');

  const completionScreen = document.getElementById('completion-screen');
  if (completionScreen) completionScreen.classList.remove('show');

  const titleScreen = document.getElementById('title-screen');
  if (titleScreen) titleScreen.classList.remove('hidden');

  // 女孩回到初始位置
  const girl = document.querySelector('#girl-guide');
  // 清理视频跟练
  const videoGuide = document.querySelector('#video-guide');
  if (videoGuide) videoGuide.setAttribute('visible', 'false');
  pauseActiveDemoVideos();
  if (girl) girl.setAttribute('visible', 'true');
  if (girl && girl.components['girl-3d-figure']) {
    girl.components['girl-3d-figure'].moveTo(0, 0, -3);
    girl.components['girl-3d-figure'].setIdle();
  }

  // 停止语音
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
}

// ---- HUD 更新 ----
function updateHUD() {
  const baseMovement = BADUANJIN_MOVEMENTS[AppState.currentMovement];
  const plannedMovement = AppState.agentPlan && Array.isArray(AppState.agentPlan.movements)
    ? AppState.agentPlan.movements.find(item => Number(item.id) === Number(baseMovement && baseMovement.id))
    : null;
  const movement = Object.assign({}, baseMovement || {}, plannedMovement || {});
  if (!baseMovement) return;

  // 卷轴横幅：动作名称
  const nameEl = document.getElementById('hud-movement-name');
  if (nameEl) nameEl.textContent = `第${movement.id}式·${movement.name}`;

  // 节气玉牌
  const term = SOLAR_TERMS[AppState.currentTermIndex];
  const termNameEl = document.getElementById('hud-term-name');
  if (termNameEl) termNameEl.textContent = term ? term.name : '立春';
  const termNumEl = document.getElementById('hud-term-num');
  if (termNumEl) {
    const nums = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','二十一','二十二','二十三','二十四'];
    termNumEl.textContent = `第${nums[AppState.currentTermIndex] || '一'}节气`;
  }

  // 进度面板
  const progressTextEl = document.getElementById('hud-progress-text');
  const queueLength = (AppState.movementQueue && AppState.movementQueue.length) || 8;
  const queueIndex = (AppState.queuePosition || 0) + 1;
  if (progressTextEl) progressTextEl.textContent = `${queueIndex}/${queueLength}`;
  const progressFillEl = document.getElementById('hud-progress-fill');
  if (progressFillEl) progressFillEl.style.width = `${(queueIndex / queueLength) * 100}%`;

  // 次数
  const repEl = document.getElementById('hud-rep-count');
  if (repEl) repEl.textContent = (AppState.repCount || 1);

  // 呼吸指引
  const breathEl = document.getElementById('hud-breath-text');
  if (breathEl) breathEl.textContent = movement.breathPattern || '吸气·缓缓上托';

  // 动作要点
  const tipEl = document.getElementById('hud-action-tip');
  if (tipEl) tipEl.textContent = movement.tips || movement.description;

  // 步骤进度点
  const dots = document.querySelectorAll('.step-dot');
  dots.forEach((dot, idx) => {
    dot.classList.remove('completed', 'current');
    if (idx < AppState.queuePosition) dot.classList.add('completed');
    else if (idx === AppState.queuePosition) dot.classList.add('current');
  });
}

function initStepDots() {
  const container = document.getElementById('hud-step-dots');
  if (!container) return;
  container.innerHTML = '';
  const count = (AppState.movementQueue && AppState.movementQueue.length) || BADUANJIN_MOVEMENTS.length;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    dot.className = 'step-dot';
    container.appendChild(dot);
  }
}

// ---- 世界空间文字标签 ----
function showWorldLabel(text) {
  let label = document.querySelector('#world-label');
  if (!label) {
    label = document.createElement('a-entity');
    label.id = 'world-label';
    document.querySelector('a-scene').appendChild(label);
  }
  // 根据文字长度计算宽度
  const width = Math.max(2, text.length * 0.35);
  label.setAttribute('world-label', `text: ${text}; width: ${width}; height: ${width * 0.3}`);
  label.setAttribute('visible', 'true');

  // 放置在女孩上方
  const girl = document.querySelector('#girl-guide');
  if (girl) {
    const girlPos = girl.getAttribute('position');
    label.setAttribute('position', `${girlPos.x} ${girlPos.y + 2.8} ${girlPos.z}`);
  }
}

function hideWorldLabel() {
  const label = document.querySelector('#world-label');
  if (label) {
    label.setAttribute('visible', 'false');
    setTimeout(() => {
      if (label.parentNode) label.parentNode.removeChild(label);
    }, 300);
  }
}

// ---- 示范状态指示 ----
function showDemoStatus(text, isPractice) {
  const el = document.getElementById('hud-demo-status');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  el.classList.toggle('practice', !!isPractice);
}

function hideDemoStatus() {
  const el = document.getElementById('hud-demo-status');
  if (el) el.classList.remove('show');
}

// ---- 得分飘字反馈 ----
function showMovementScoreFeedback(score, movementName) {
  // 在画面中央偏上位置显示飘字
  const float = document.createElement('div');
  float.className = 'score-float-text';
  float.textContent = `${movementName}：${score}分`;

  // 颜色根据得分
  if (score >= 80) float.style.color = '#ffd700';
  else if (score >= 60) float.style.color = '#6a9c6a';
  else if (score >= 40) float.style.color = '#c8a951';
  else float.style.color = '#c44';

  // 随机水平偏移
  float.style.left = (40 + Math.random() * 20) + '%';
  float.style.top = '45%';
  document.body.appendChild(float);

  // 1.2 秒后移除
  setTimeout(() => { if (float.parentNode) float.parentNode.removeChild(float); }, 1200);
}

// ---- 语音合成 ----
function speak(text) {
  if (!AppState.speechEnabled || !('speechSynthesis' in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = 0.85;
  utterance.pitch = 1.1;
  utterance.volume = 0.8;

  // 尝试使用中文女声
  const voices = speechSynthesis.getVoices();
  const zhVoice = voices.find(v => v.lang.startsWith('zh') && /female|女/i.test(v.name))
              || voices.find(v => v.lang.startsWith('zh'));
  if (zhVoice) utterance.voice = zhVoice;

  speechSynthesis.speak(utterance);
}

function toggleSpeech() {
  AppState.speechEnabled = !AppState.speechEnabled;
  if (!AppState.speechEnabled && 'speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
  return AppState.speechEnabled;
}

// ---- VR 模式管理 ----
function initVRMode() {
  const scene = document.querySelector('a-scene');
  if (!scene) return;

  // 监听 VR 模式进入/退出
  scene.addEventListener('enter-vr', () => {
    AppState.inVRMode = true;
    document.body.classList.add('in-vr-mode');
    console.log('[VR] Entered VR mode');

    // 在 VR 中隐藏桌面 UI
    const titleScreen = document.getElementById('title-screen');
    if (titleScreen) titleScreen.classList.add('hidden');
  });

  scene.addEventListener('exit-vr', () => {
    AppState.inVRMode = false;
    document.body.classList.remove('in-vr-mode');
    console.log('[VR] Exited VR mode');

    // 恢复桌面 UI（如果不在训练中）
    if (!AppState.trainingActive) {
      const titleScreen = document.getElementById('title-screen');
      if (titleScreen) titleScreen.classList.remove('hidden');
    }
  });

  // 检测 WebXR 支持
  if ('xr' in navigator) {
    navigator.xr.isSessionSupported('immersive-vr').then(supported => {
      if (supported) {
        console.log('[VR] WebXR immersive-vr supported');
        updateVRHint('VR 已就绪 · 点击 VR 按钮进入');
      } else {
        console.log('[VR] WebXR immersive-vr not supported, fallback to 360 mode');
        updateVRHint('当前为 360° 全景模式 · 支持鼠标拖拽查看');
      }
    }).catch(() => {
      updateVRHint('当前为 360° 全景模式 · 支持鼠标拖拽查看');
    });
  } else {
    updateVRHint('当前为 360° 全景模式 · 支持鼠标拖拽查看');
  }
}

function updateVRHint(text) {
  const hint = document.querySelector('.vr-hint');
  if (hint) hint.textContent = text;
}

// ---- 女孩 billboard 跟踪相机 ----
function initBillboardTracking() {
  const scene = document.querySelector('a-scene');
  if (!scene) return;

  // 定期更新女孩朝向（面向相机）
  setInterval(() => {
    if (AppState.trainingActive) return;

    const girl = document.querySelector('#girl-guide');
    const camera = document.querySelector('[camera]');
    if (!girl || !camera) return;

    const girlComp = girl.components['girl-3d-figure'];
    if (!girlComp || girlComp.data.state === 'demonstrating') return;

    const camRot = camera.getAttribute('rotation');
    girlComp.setBillboardAngle(-camRot.y);
  }, 500);
}

// ---- 交互初始化 ----
function initInteractions() {
  // 标题屏按钮
  const startBtn = document.getElementById('btn-start');
  if (startBtn) startBtn.addEventListener('click', startTraining);

  // VR 模式按钮
  const vrBtn = document.getElementById('btn-vr');
  if (vrBtn) {
    vrBtn.addEventListener('click', () => {
      const scene = document.querySelector('a-scene');
      if (scene) {
        if (scene.is('vr-mode')) {
          scene.exitVR();
        } else {
          scene.enterVR();
        }
      }
    });
  }

  // 训练控制按钮
  const pauseBtn = document.getElementById('hud-pause');
  if (pauseBtn) pauseBtn.addEventListener('click', pauseTraining);

  const skipBtn = document.getElementById('hud-skip');
  if (skipBtn) skipBtn.addEventListener('click', skipMovement);

  const exitBtn = document.getElementById('hud-exit');
  if (exitBtn) exitBtn.addEventListener('click', exitTraining);

  // 完成屏按钮
  const restartBtn = document.getElementById('btn-restart');
  if (restartBtn) restartBtn.addEventListener('click', () => {
    const completionScreen = document.getElementById('completion-screen');
    if (completionScreen) completionScreen.classList.remove('show');
    const titleScreen = document.getElementById('title-screen');
    if (titleScreen) titleScreen.classList.remove('hidden');
    AppState.currentMovement = 0;
  });

  const trainAgainBtn = document.getElementById('btn-train-again');
  if (trainAgainBtn) trainAgainBtn.addEventListener('click', () => {
    const completionScreen = document.getElementById('completion-screen');
    if (completionScreen) completionScreen.classList.remove('show');
    AppState.currentMovement = 0;
    startTraining();
  });

  // 语音切换
  const speechToggle = document.getElementById('btn-speech');
  if (speechToggle) {
    speechToggle.addEventListener('click', () => {
      const enabled = toggleSpeech();
      speechToggle.textContent = enabled ? '语音 开' : '语音 关';
      speechToggle.style.opacity = enabled ? '1' : '0.5';
    });
  }

  // 女孩点击交互 - 点击女孩开始训练
  const girl = document.querySelector('#girl-guide');
  if (girl) {
    girl.addEventListener('click', () => {
      if (!AppState.trainingActive && AppState.assetsLoaded) {
        const titleScreen = document.getElementById('title-screen');
        if (titleScreen && !titleScreen.classList.contains('hidden')) {
          startTraining();
        }
      }
    });

    // 悬停效果（3D 人物发光）
    girl.addEventListener('mouseenter', () => {
      if (!AppState.trainingActive) {
        girl.setAttribute('visible', 'true');
        girl.object3D.traverse(obj => {
          if (obj.material && obj.material.emissive) {
            obj.material.emissive.setHex(0x442200);
          }
        });
      }
    });
    girl.addEventListener('mouseleave', () => {
      girl.object3D.traverse(obj => {
        if (obj.material && obj.material.emissive) {
          obj.material.emissive.setHex(0x000000);
        }
      });
    });
  }
}

// ---- 键盘快捷键 ----
function initKeyboard() {
  document.addEventListener('keydown', (e) => {
    switch (e.key) {
      case ' ':
      case 'Spacebar':
        e.preventDefault();
        if (AppState.trainingActive) {
          if (AppState.movementTimer) pauseTraining();
          else resumeTraining();
        }
        break;
      case 'ArrowRight':
        if (AppState.trainingActive) skipMovement();
        break;
      case 'Escape':
        if (AppState.trainingActive) exitTraining();
        break;
      case 'v':
      case 'V':
        const scene = document.querySelector('a-scene');
        if (scene) {
          if (scene.is('vr-mode')) scene.exitVR();
          else scene.enterVR();
        }
        break;
    }
  });
}

// ---- 入口 ----
function initApp() {
  // 等待 DOM 和 A-Frame 就绪
  const scene = document.querySelector('a-scene');
  if (scene && scene.hasLoaded) {
    onSceneReady();
  } else if (scene) {
    scene.addEventListener('loaded', onSceneReady);
  } else {
    // DOM 还没准备好
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.querySelector('a-scene');
      if (s) {
        if (s.hasLoaded) onSceneReady();
        else s.addEventListener('loaded', onSceneReady);
      }
    });
  }
}

function onSceneReady() {
  initLoading();

  // 先读取用户手动选择的节气；没有选择时按本机日期估算当前节气。
  let selectedName = null;
  try { selectedName = sessionStorage.getItem('selectedTerm'); } catch (e) {}
  let initialIndex = -1;
  if (selectedName) initialIndex = SOLAR_TERMS.findIndex(t => t.name === selectedName);
  if (initialIndex < 0 && window.SolarTermAgent) {
    initialIndex = SolarTermAgent.approxIndex(new Date());
  }
  if (initialIndex >= 0) AppState.currentTermIndex = initialIndex;
  try {
    const savedPlan = JSON.parse(sessionStorage.getItem('agentPlan') || 'null');
    const selected = SOLAR_TERMS[AppState.currentTermIndex];
    if (savedPlan && selected && savedPlan.termName !== selected.name) sessionStorage.removeItem('agentPlan');
  } catch (e) {}

  initSolarTermWheel();
  initStepDots();
  initInteractions();
  initKeyboard();
  initVRMode();
  initBillboardTracking();

  if ('speechSynthesis' in window) {
    speechSynthesis.getVoices();
    speechSynthesis.onvoiceschanged = () => { speechSynthesis.getVoices(); };
  }

  const scene = document.querySelector('a-scene');
  if (scene) scene.setAttribute('solar-env', `termIndex: ${AppState.currentTermIndex}`);

  const girl = document.querySelector('#girl-guide');
  if (girl && girl.components['girl-3d-figure']) {
    girl.components['girl-3d-figure'].baseY = 0;
    girl.setAttribute('clickable', '');
  }

  // 在首页标题屏同步显示“当前节气”并播报。
  setTimeout(() => {
    if (AppState.assetsLoaded && !AppState.trainingActive) {
      const term = SOLAR_TERMS[AppState.currentTermIndex];
      speak(`欢迎来到二十四节气八段锦。当前节气为${term.name}，${term.desc}。请选择节气并开始训练。`);
    }
  }, 3000);

  console.log('[App] 节序·生息 VR application initialized; current term:', SOLAR_TERMS[AppState.currentTermIndex].name);
}

// 启动
initApp();
