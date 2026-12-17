/* ============================================
   二十四节气·八段锦 VR - 动作系统
   3D骨架人物动画 + VR玩家姿态追踪评分
   ============================================ */

// ---- 八段锦八式 3D 姿态定义 ----
// 每式定义关键帧：各关节角度（度）
// 关节: head(头), torso(躯干), lShoulder/rShoulder(肩), lElbow/rElbow(肘), lHip/rHip(髋), lKnee/rKnee(膝)
const POSE_KEYFRAMES = {
  // 第一式：两手托天理三焦 —— 双臂上举过头
  1: {
    name: '托天',
    frames: [
      { head:0, torso:0, lShoulder:170, rShoulder:170, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:180, rShoulder:180, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:170, rShoulder:170, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
    ],
    // 玩家检测参数：双手高度(相对头部)、手间距、头部仰角
    playerCheck: { handHeightMin: 0.3, handSpreadMax: 0.8, headPitchMin: -10, type: 'arms_up' },
  },
  // 第二式：左右开弓似射雕 —— 马步拉弓
  2: {
    name: '开弓',
    frames: [
      { head:0, torso:0, lShoulder:90, rShoulder:90, lElbow:0, rElbow:90, lHip:0, rHip:0, lKnee:30, rKnee:30 },
      { head:-10, torso:0, lShoulder:90, rShoulder:80, lElbow:0, rElbow:100, lHip:0, rHip:0, lKnee:35, rKnee:35 },
      { head:0, torso:0, lShoulder:90, rShoulder:90, lElbow:0, rElbow:90, lHip:0, rHip:0, lKnee:30, rKnee:30 },
    ],
    playerCheck: { handSpreadMin: 0.6, handHeightRange: [0.8, 1.4], headYawMin: 10, type: 'bow_draw' },
  },
  // 第三式：调理脾胃须单举 —— 一手上托一手下按
  3: {
    name: '单举',
    frames: [
      { head:0, torso:0, lShoulder:180, rShoulder:0, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:180, rShoulder:0, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:0, rShoulder:180, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
    ],
    playerCheck: { handHeightDiffMin: 0.6, type: 'one_up_one_down' },
  },
  // 第四式：五劳七伤往后瞧 —— 转头后看
  4: {
    name: '后瞧',
    frames: [
      { head:0, torso:0, lShoulder:10, rShoulder:10, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:-80, torso:0, lShoulder:10, rShoulder:10, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:10, rShoulder:10, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:80, torso:0, lShoulder:10, rShoulder:10, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:10, rShoulder:10, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
    ],
    playerCheck: { headYawMin: 45, type: 'head_turn' },
  },
  // 第五式：摇头摆尾去心火 —— 马步摇头摆尾
  5: {
    name: '摇头',
    frames: [
      { head:0, torso:5, lShoulder:30, rShoulder:30, lElbow:60, rElbow:60, lHip:0, rHip:0, lKnee:45, rKnee:45 },
      { head:25, torso:-5, lShoulder:30, rShoulder:30, lElbow:60, rElbow:60, lHip:5, rHip:-5, lKnee:45, rKnee:45 },
      { head:-25, torso:5, lShoulder:30, rShoulder:30, lElbow:60, rElbow:60, lHip:-5, rHip:5, lKnee:45, rKnee:45 },
      { head:0, torso:0, lShoulder:30, rShoulder:30, lElbow:60, rElbow:60, lHip:0, rHip:0, lKnee:45, rKnee:45 },
    ],
    playerCheck: { headTiltMin: 15, bodyHeightDropMin: 0.2, type: 'head_sway' },
  },
  // 第六式：两手攀足固肾腰 —— 弯腰攀足
  6: {
    name: '攀足',
    frames: [
      { head:0, torso:0, lShoulder:20, rShoulder:20, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:70, lShoulder:70, rShoulder:70, lElbow:10, rElbow:10, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:85, lShoulder:85, rShoulder:85, lElbow:20, rElbow:20, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:70, lShoulder:70, rShoulder:70, lElbow:10, rElbow:10, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:20, rShoulder:20, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
    ],
    playerCheck: { headHeightDropMin: 0.4, type: 'bend_forward' },
  },
  // 第七式：攒拳怒目增气力 —— 马步冲拳
  7: {
    name: '攒拳',
    frames: [
      { head:0, torso:0, lShoulder:90, rShoulder:0, lElbow:0, rElbow:90, lHip:0, rHip:0, lKnee:45, rKnee:45 },
      { head:0, torso:0, lShoulder:0, rShoulder:90, lElbow:90, rElbow:0, lHip:0, rHip:0, lKnee:45, rKnee:45 },
      { head:0, torso:0, lShoulder:90, rShoulder:0, lElbow:0, rElbow:90, lHip:0, rHip:0, lKnee:45, rKnee:45 },
    ],
    playerCheck: { handExtendMin: 0.3, bodyHeightDropMin: 0.15, type: 'punch' },
  },
  // 第八式：背后七颠百病消 —— 提踵颠足
  8: {
    name: '七颠',
    frames: [
      { head:0, torso:0, lShoulder:5, rShoulder:5, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:5, rShoulder:5, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:15, rKnee:15 },
      { head:0, torso:0, lShoulder:5, rShoulder:5, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
      { head:0, torso:0, lShoulder:5, rShoulder:5, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:5, rKnee:5 },
      { head:0, torso:0, lShoulder:5, rShoulder:5, lElbow:0, rElbow:0, lHip:0, rHip:0, lKnee:0, rKnee:0 },
    ],
    playerCheck: { bodyHeightRiseMin: 0.05, type: 'heel_raise' },
  },
};

/* ============================================================
   3D 骨架人物组件 —— 小女孩关节式动画
   ============================================================ */
AFRAME.registerComponent('girl-3d-figure', {
  schema: {
    movementId: { default: 0 },
    animSpeed: { default: 1.0 },
    state: { default: 'idle' },
  },

  init: function () {
    const el = this.el;
    this.time = 0;
    this.currentFrame = 0;
    this.frameTime = 0;
    this.poseData = null;

    // 颜色定义
    const skinColor = '#F8DCC8';
    const hairColor = '#241714';
    const clothColor = '#EFA9B7';
    const clothAccent = '#E8C98A';
    const limbColor = '#F1D1B8';

    // === 骨架结构（从下往上构建） ===

    // 髋部基座
    this.hips = this.createJoint('hips', { x: 0, y: 0.9, z: 0 }, '0 0 0');
    el.appendChild(this.hips);

    // 躯干（从髋部向上）
    this.torso = this.createBone('torso', 0.12, 0.6, clothColor, { x: 0, y: 0.35, z: 0 });
    this.hips.appendChild(this.torso);

    // 颈部
    this.neck = this.createJoint('neck', { x: 0, y: 0.35, z: 0 }, '0 0 0');
    this.torso.appendChild(this.neck);

    // 头部
    this.head = document.createElement('a-sphere');
    this.head.setAttribute('radius', '0.15');
    this.head.setAttribute('position', '0 0.18 0');
    this.head.setAttribute('material', `color: ${skinColor}; roughness: 0.6`);
    this.neck.appendChild(this.head);

    // 头发（丸子头）
    const hairTop = document.createElement('a-sphere');
    hairTop.setAttribute('radius', '0.08');
    hairTop.setAttribute('position', '0 0.12 0');
    hairTop.setAttribute('material', `color: ${hairColor}; roughness: 0.8`);
    this.head.appendChild(hairTop);

    // 眼睛
    const lEye = document.createElement('a-sphere');
    lEye.setAttribute('radius', '0.02');
    lEye.setAttribute('position', '-0.05 0.02 0.13');
    lEye.setAttribute('material', 'color: #1a1a2e');
    this.head.appendChild(lEye);
    const rEye = document.createElement('a-sphere');
    rEye.setAttribute('radius', '0.02');
    rEye.setAttribute('position', '0.05 0.02 0.13');
    rEye.setAttribute('material', 'color: #1a1a2e');
    this.head.appendChild(rEye);

    // ===== 节气小仙外观细化：发髻、刘海、瞳孔、花钿 =====
    this.head.setAttribute('radius', '0.19');
    this.head.setAttribute('scale', '1 1.05 0.92');
    // 后脑长发与双丸子头
    const hairCap = document.createElement('a-sphere');
    hairCap.setAttribute('radius', '0.17');
    hairCap.setAttribute('scale', '1.08 0.86 0.72');
    hairCap.setAttribute('position', '0 0.12 -0.065');
    hairCap.setAttribute('material', `color: ${hairColor}; roughness: 0.82`);
    this.head.appendChild(hairCap);
    [-1,1].forEach((side) => {
      const bun = document.createElement('a-sphere');
      bun.setAttribute('radius', '0.09');
      bun.setAttribute('position', `${side*0.15} 0.18 -0.035`);
      bun.setAttribute('material', `color: ${hairColor}; roughness: 0.78`);
      this.head.appendChild(bun);
      const flower = document.createElement('a-entity');
      flower.setAttribute('position', `${side*0.17} 0.22 0.005`);
      for (let petal=0; petal<5; petal++) {
        const a = petal*Math.PI*2/5;
        const p = document.createElement('a-sphere');
        p.setAttribute('radius','0.025');
        p.setAttribute('scale','1 1.35 0.45');
        p.setAttribute('position',`${Math.cos(a)*0.035} ${Math.sin(a)*0.035} 0`);
        p.setAttribute('material','color: #F7A9B8; roughness: 0.55');
        flower.appendChild(p);
      }
      const core = document.createElement('a-sphere');
      core.setAttribute('radius','0.018');
      core.setAttribute('material','color: #F5D78E; metalness: 0.25');
      flower.appendChild(core);
      this.head.appendChild(flower);
    });
    // 刘海发束
    [-0.075,0,0.075].forEach((x,idx) => {
      const bang = document.createElement('a-sphere');
      bang.setAttribute('radius','0.055');
      bang.setAttribute('scale','0.8 0.7 0.55');
      bang.setAttribute('position',`${x} 0.105 0.105`);
      bang.setAttribute('material',`color: ${hairColor}; roughness: 0.82`);
      this.head.appendChild(bang);
    });
    // 大眼睛增加虹膜与高光
    [-1,1].forEach((side) => {
      const iris = document.createElement('a-sphere');
      iris.setAttribute('radius','0.014');
      iris.setAttribute('position',`${side*0.05} 0.02 0.151`);
      iris.setAttribute('material','color: #6B3B2B; roughness: 0.3');
      this.head.appendChild(iris);
      const glint = document.createElement('a-sphere');
      glint.setAttribute('radius','0.005');
      glint.setAttribute('position',`${side*0.05-0.004} 0.027 0.163`);
      glint.setAttribute('material','color: #FFFFFF; emissive: #FFFFFF; emissiveIntensity: 0.25');
      this.head.appendChild(glint);
    });
    const mouth = document.createElement('a-sphere');
    mouth.setAttribute('radius','0.012');
    mouth.setAttribute('scale','1.3 0.55 0.4');
    mouth.setAttribute('position','0 -0.055 0.17');
    mouth.setAttribute('material','color: #B85D65');
    this.head.appendChild(mouth);

    // 左肩 → 左臂
    this.lShoulder = this.createJoint('lShoulder', { x: -0.18, y: 0.3, z: 0 }, '0 0 0');
    this.torso.appendChild(this.lShoulder);
    this.lUpperArm = this.createBone('lUpperArm', 0.05, 0.3, clothAccent, { x: 0, y: -0.17, z: 0 });
    this.lShoulder.appendChild(this.lUpperArm);
    this.lElbow = this.createJoint('lElbow', { x: 0, y: -0.18, z: 0 }, '0 0 0');
    this.lUpperArm.appendChild(this.lElbow);
    this.lForearm = this.createBone('lForearm', 0.045, 0.28, limbColor, { x: 0, y: -0.15, z: 0 });
    this.lElbow.appendChild(this.lForearm);
    const lHand = document.createElement('a-sphere');
    lHand.setAttribute('radius', '0.05');
    lHand.setAttribute('position', '0 -0.16 0');
    lHand.setAttribute('material', `color: ${skinColor}`);
    this.lForearm.appendChild(lHand);

    // 右肩 → 右臂
    this.rShoulder = this.createJoint('rShoulder', { x: 0.18, y: 0.3, z: 0 }, '0 0 0');
    this.torso.appendChild(this.rShoulder);
    this.rUpperArm = this.createBone('rUpperArm', 0.05, 0.3, clothAccent, { x: 0, y: -0.17, z: 0 });
    this.rShoulder.appendChild(this.rUpperArm);
    this.rElbow = this.createJoint('rElbow', { x: 0, y: -0.18, z: 0 }, '0 0 0');
    this.rUpperArm.appendChild(this.rElbow);
    this.rForearm = this.createBone('rForearm', 0.045, 0.28, limbColor, { x: 0, y: -0.15, z: 0 });
    this.rElbow.appendChild(this.rForearm);
    const rHand = document.createElement('a-sphere');
    rHand.setAttribute('radius', '0.05');
    rHand.setAttribute('position', '0 -0.16 0');
    rHand.setAttribute('material', `color: ${skinColor}`);
    this.rForearm.appendChild(rHand);

    // 宽袖汉服：跟随肩关节运动，保留原有骨骼关节驱动
    [this.lShoulder, this.rShoulder].forEach((shoulder, idx) => {
      const sleeve = document.createElement('a-cone');
      sleeve.setAttribute('height','0.42');
      sleeve.setAttribute('radius-bottom','0.16');
      sleeve.setAttribute('radius-top','0.075');
      sleeve.setAttribute('position','0 -0.18 0');
      sleeve.setAttribute('rotation','0 0 0');
      sleeve.setAttribute('material','color: #F4C4CB; roughness: 0.78; side: double');
      shoulder.appendChild(sleeve);
      const cuff = document.createElement('a-torus');
      cuff.setAttribute('radius','0.12');
      cuff.setAttribute('radius-tubular','0.012');
      cuff.setAttribute('rotation','90 0 0');
      cuff.setAttribute('position','0 -0.37 0');
      cuff.setAttribute('material','color: #E8D39A; metalness: 0.18');
      shoulder.appendChild(cuff);
    });

    // 左腿
    this.lHip = this.createJoint('lHip', { x: -0.1, y: -0.05, z: 0 }, '0 0 0');
    this.hips.appendChild(this.lHip);
    this.lThigh = this.createBone('lThigh', 0.06, 0.4, clothColor, { x: 0, y: -0.22, z: 0 });
    this.lHip.appendChild(this.lThigh);
    this.lKnee = this.createJoint('lKnee', { x: 0, y: -0.22, z: 0 }, '0 0 0');
    this.lThigh.appendChild(this.lKnee);
    this.lShin = this.createBone('lShin', 0.05, 0.38, limbColor, { x: 0, y: -0.2, z: 0 });
    this.lKnee.appendChild(this.lShin);
    const lFoot = document.createElement('a-box');
    lFoot.setAttribute('width', '0.08');
    lFoot.setAttribute('height', '0.04');
    lFoot.setAttribute('depth', '0.15');
    lFoot.setAttribute('position', '0 -0.22 0.03');
    lFoot.setAttribute('material', `color: ${hairColor}`);
    this.lShin.appendChild(lFoot);

    // 右腿
    this.rHip = this.createJoint('rHip', { x: 0.1, y: -0.05, z: 0 }, '0 0 0');
    this.hips.appendChild(this.rHip);
    this.rThigh = this.createBone('rThigh', 0.06, 0.4, clothColor, { x: 0, y: -0.22, z: 0 });
    this.rHip.appendChild(this.rThigh);
    this.rKnee = this.createJoint('rKnee', { x: 0, y: -0.22, z: 0 }, '0 0 0');
    this.rThigh.appendChild(this.rKnee);
    this.rShin = this.createBone('rShin', 0.05, 0.38, limbColor, { x: 0, y: -0.2, z: 0 });
    this.rKnee.appendChild(this.rShin);
    const rFoot = document.createElement('a-box');
    rFoot.setAttribute('width', '0.08');
    rFoot.setAttribute('height', '0.04');
    rFoot.setAttribute('depth', '0.15');
    rFoot.setAttribute('position', '0 -0.22 0.03');
    rFoot.setAttribute('material', `color: ${hairColor}`);
    this.rShin.appendChild(rFoot);

    // 裙摆装饰
    const skirt = document.createElement('a-cone');
    skirt.setAttribute('height', '0.68');
    skirt.setAttribute('radius-bottom', '0.39');
    skirt.setAttribute('radius-top', '0.17');
    skirt.setAttribute('position', '0 -0.2 0');
    skirt.setAttribute('material', 'color: #A8CDAE; roughness: 0.82; side: double');
    this.hips.appendChild(skirt);
    const overskirt = document.createElement('a-cone');
    overskirt.setAttribute('height','0.58');
    overskirt.setAttribute('radius-bottom','0.34');
    overskirt.setAttribute('radius-top','0.16');
    overskirt.setAttribute('position','0 -0.18 0.015');
    overskirt.setAttribute('material','color: #F4D9A2; roughness: 0.78; transparent: true; opacity: 0.88; side: double');
    this.hips.appendChild(overskirt);
    const belt = document.createElement('a-torus');
    belt.setAttribute('radius','0.17');
    belt.setAttribute('radius-tubular','0.025');
    belt.setAttribute('rotation','90 0 0');
    belt.setAttribute('position','0 0.12 0.015');
    belt.setAttribute('material','color: #E7C77F; metalness: 0.25');
    this.hips.appendChild(belt);
    const jade = document.createElement('a-sphere');
    jade.setAttribute('radius','0.055');
    jade.setAttribute('scale','0.72 1.25 0.35');
    jade.setAttribute('position','0.02 -0.02 0.18');
    jade.setAttribute('material','color: #6C9E87; metalness: 0.25; roughness: 0.3');
    this.hips.appendChild(jade);
    // 飘带与裙摆花纹点缀
    [-1,1].forEach(side => {
      const ribbon = document.createElement('a-box');
      ribbon.setAttribute('width','0.035');
      ribbon.setAttribute('height','0.55');
      ribbon.setAttribute('depth','0.012');
      ribbon.setAttribute('position',`${side*0.22} -0.12 -0.02`);
      ribbon.setAttribute('rotation',`0 0 ${side*8}`);
      ribbon.setAttribute('material','color: #DDEBCB; transparent: true; opacity: 0.82');
      this.hips.appendChild(ribbon);
    });

    // 关节映射表
    this.joints = {
      head: this.neck,
      torso: this.torso,
      lShoulder: this.lShoulder,
      rShoulder: this.rShoulder,
      lElbow: this.lElbow,
      rElbow: this.rElbow,
      lHip: this.lHip,
      rHip: this.rHip,
      lKnee: this.lKnee,
      rKnee: this.rKnee,
    };

    // 底部光环
    const ring = document.createElement('a-ring');
    ring.setAttribute('radius-inner', '0.5');
    ring.setAttribute('radius-outer', '0.65');
    ring.setAttribute('rotation', '-90 0 0');
    ring.setAttribute('position', '0 0.02 0');
    ring.setAttribute('material', 'color: #FFD700; transparent: true; opacity: 0.3; emissive: #FFD700; emissiveIntensity: 0.2');
    el.appendChild(ring);

    // 光柱
    const beam = document.createElement('a-cylinder');
    beam.setAttribute('radius', '0.6');
    beam.setAttribute('height', '3');
    beam.setAttribute('position', '0 1.5 0');
    beam.setAttribute('material', 'color: #FFD700; opacity: 0.06; transparent: true; emissive: #FFD700; emissiveIntensity: 0.08');
    el.appendChild(beam);
    this.beam = beam;

    // 应用初始姿态（站立）
    this.applyPose(POSE_KEYFRAMES[1].frames[0]);
  },

  // 创建关节（空 entity）
  createJoint: function (name, pos, rot) {
    const joint = document.createElement('a-entity');
    joint.setAttribute('position', `${pos.x} ${pos.y} ${pos.z}`);
    joint.setAttribute('rotation', rot);
    joint.className = 'joint-' + name;
    return joint;
  },

  // 创建骨骼（圆柱体）
  createBone: function (name, radius, length, color, pos) {
    const bone = document.createElement('a-cylinder');
    bone.setAttribute('radius', radius);
    bone.setAttribute('height', length);
    bone.setAttribute('position', `${pos.x} ${pos.y} ${pos.z}`);
    bone.setAttribute('material', `color: ${color}; roughness: 0.7`);
    bone.className = 'bone-' + name;
    return bone;
  },

  tick: function (time, delta) {
    this.time += (delta || 16) / 1000;

    // 光柱脉冲
    if (this.beam) {
      const pulse = 0.04 + Math.sin(this.time * 2) * 0.02;
      this.beam.setAttribute('material', `color: #FFD700; opacity: ${pulse}; transparent: true; emissive: #FFD700; emissiveIntensity: 0.12`);
    }

    // 漂浮效果
    const pos = this.el.getAttribute('position');
    if (!this.isMoving) {
      const floatOffset = Math.sin(this.time * 1.2) * 0.05;
      this.el.setAttribute('position', `${pos.x} ${this.baseY + floatOffset} ${pos.z}`);
    }

    // 动画播放
    if (this.data.state === 'demonstrating' && this.poseData) {
      this.frameTime += (delta || 16) / 1000 * this.data.animSpeed;
      const frameDuration = 1.2; // 每帧 1.2 秒
      const totalFrames = this.poseData.frames.length;

      const frameFloat = this.frameTime / frameDuration;
      const frameIdx = Math.floor(frameFloat) % totalFrames;
      const nextIdx = (frameIdx + 1) % totalFrames;
      const t = frameFloat % 1;
      const easeT = 0.5 - 0.5 * Math.cos(t * Math.PI); // ease-in-out

      // 插值两帧之间
      const frame0 = this.poseData.frames[frameIdx];
      const frame1 = this.poseData.frames[nextIdx];
      const interpolated = {};
      for (let key in frame0) {
        interpolated[key] = frame0[key] + (frame1[key] - frame0[key]) * easeT;
      }
      this.applyPose(interpolated);
    }
  },

  // 应用姿态到关节
  applyPose: function (pose) {
    if (!pose) return;
    // 头部：绕 Y 轴旋转（转头）+ 绕 X 轴（点头/仰头）+ 绕 Z 轴（侧倾）
    if (this.joints.head) {
      const headYaw = pose.head || 0;
      this.joints.head.setAttribute('rotation', `0 ${headYaw} 0`);
    }
    // 躯干：绕 X 轴弯曲（前弯）
    if (this.joints.torso) {
      const torsoX = pose.torso || 0;
      this.joints.torso.setAttribute('rotation', `${torsoX} 0 0`);
    }
    // 左肩：绕 X 轴抬起（0=下垂，90=平举，180=上举）
    if (this.joints.lShoulder) {
      const angle = pose.lShoulder || 0;
      this.joints.lShoulder.setAttribute('rotation', `${180 - angle} 0 0`);
    }
    // 右肩
    if (this.joints.rShoulder) {
      const angle = pose.rShoulder || 0;
      this.joints.rShoulder.setAttribute('rotation', `${180 - angle} 0 0`);
    }
    // 左肘：弯曲角度
    if (this.joints.lElbow) {
      const angle = pose.lElbow || 0;
      this.joints.lElbow.setAttribute('rotation', `${angle} 0 0`);
    }
    // 右肘
    if (this.joints.rElbow) {
      const angle = pose.rElbow || 0;
      this.joints.rElbow.setAttribute('rotation', `${angle} 0 0`);
    }
    // 左髋
    if (this.joints.lHip) {
      const angle = pose.lHip || 0;
      this.joints.lHip.setAttribute('rotation', `0 ${angle} 0`);
    }
    // 右髋
    if (this.joints.rHip) {
      const angle = pose.rHip || 0;
      this.joints.rHip.setAttribute('rotation', `0 ${angle} 0`);
    }
    // 左膝：弯曲（马步/蹲）
    if (this.joints.lKnee) {
      const angle = pose.lKnee || 0;
      this.joints.lKnee.setAttribute('rotation', `${-angle} 0 0`);
    }
    // 右膝
    if (this.joints.rKnee) {
      const angle = pose.rKnee || 0;
      this.joints.rKnee.setAttribute('rotation', `${-angle} 0 0`);
    }
  },

  // 播放指定动作
  demonstrateMovement: function (movementId) {
    const id = typeof movementId === 'object' ? movementId.id : movementId;
    this.poseData = POSE_KEYFRAMES[id];
    this.frameTime = 0;
    this.data.state = 'demonstrating';
    this.data.movementId = id;
  },

  // 恢复站立
  setIdle: function () {
    this.data.state = 'idle';
    this.poseData = null;
    this.applyPose(POSE_KEYFRAMES[1].frames[0]);
  },

  // 移动
  moveTo: function (x, y, z) {
    this.isMoving = true;
    const el = this.el;
    const startPos = el.getAttribute('position');
    const startTime = Date.now();
    const duration = 800;
    this.baseY = y;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(elapsed / duration, 1);
      const easeT = 1 - Math.pow(1 - t, 3);
      const cx = startPos.x + (x - startPos.x) * easeT;
      const cy = startPos.y + (y - startPos.y) * easeT;
      const cz = startPos.z + (z - startPos.z) * easeT;
      el.setAttribute('position', `${cx} ${cy} ${cz}`);
      if (t < 1) requestAnimationFrame(animate);
      else this.isMoving = false;
    };
    animate();
  },

  setBillboardAngle: function (angle) {
    // 3D 人物不需要 billboard
    this.el.setAttribute('rotation', `0 ${angle} 0`);
  },
});


/* ============================================================
   VR 玩家姿态追踪与评分组件
   ============================================================ */
AFRAME.registerComponent('pose-tracker', {
  schema: {
    enabled: { default: false },
    movementType: { default: '' },
    checkInterval: { default: 200 },
  },

  init: function () {
    this.lastCheck = 0;
    this.scoreHistory = [];
    this.totalScore = 0;
    this.bestScore = 0;
    this.currentMovementScores = [];
    this.practiceWindow = false;

    // 获取引用
    this.sceneEl = this.el.sceneEl;
  },

  tick: function (time, delta) {
    if (!this.data.enabled || !this.practiceWindow) return;

    if (time - this.lastCheck < this.data.checkInterval) return;
    this.lastCheck = time;

    // 获取玩家姿态数据
    const pose = this.capturePlayerPose();
    if (!pose) return;

    // 计算匹配度
    const score = this.calculateScore(pose, this.data.movementType);
    this.currentMovementScores.push(score);

    // 更新 UI
    this.updateScoreUI(score);

    // 更新最佳得分
    if (score > this.bestScore) this.bestScore = score;
  },

  // 捕获玩家姿态
  capturePlayerPose: function () {
    const camera = this.sceneEl.querySelector('#head, [camera]');
    const leftHand = this.sceneEl.querySelector('#left-hand');
    const rightHand = this.sceneEl.querySelector('#right-hand');
    const cameraRig = this.sceneEl.querySelector('#camera-rig');

    if (!camera) return null;

    // 头部位置和旋转
    const camPos = camera.getAttribute('position');
    const camRot = camera.getAttribute('rotation');

    // 头部高度（VR 中约 1.6m）
    const headHeight = camPos.y;

    // 手部位置（如果 VR 控制器可用）
    let leftHandPos = null, rightHandPos = null;
    if (leftHand && leftHand.object3D) {
      leftHandPos = leftHand.object3D.position;
    }
    if (rightHand && rightHand.object3D) {
      rightHandPos = rightHand.object3D.position;
    }

    // 如果没有 VR 控制器，使用鼠标位置模拟（桌面模式）
    if (!leftHandPos || !rightHandPos) {
      // 桌面模式：用头部旋转和位置模拟
      return {
        mode: 'desktop',
        headHeight: headHeight,
        headPitch: camRot.x || 0,  // 仰俯
        headYaw: camRot.y || 0,    // 左右转头
        headRoll: camRot.z || 0,   // 侧倾
        leftHandHeight: 0,
        rightHandHeight: 0,
        handSpread: 0,
        handHeightDiff: 0,
        handExtend: 0,
        bodyHeight: headHeight,
        hasControllers: false,
      };
    }

    // VR 模式：计算手部相对头部的数据
    const lHandRelY = leftHandPos.y - headHeight; // 左手相对头部高度差
    const rHandRelY = rightHandPos.y - headHeight; // 右手相对头部高度差
    const handSpread = Math.abs(leftHandPos.x - rightHandPos.x); // 手间距
    const handHeightDiff = Math.abs(lHandRelY - rHandRelY); // 两手高度差
    const handAvgHeight = (lHandRelY + rHandRelY) / 2; // 手平均高度
    const handForwardDist = ((leftHandPos.z + rightHandPos.z) / 2) - camPos.z; // 手前伸距离

    return {
      mode: 'vr',
      headHeight: headHeight,
      headPitch: camRot.x || 0,
      headYaw: camRot.y || 0,
      headRoll: camRot.z || 0,
      leftHandHeight: lHandRelY,
      rightHandHeight: rHandRelY,
      handAvgHeight: handAvgHeight,
      handSpread: handSpread,
      handHeightDiff: handHeightDiff,
      handExtend: Math.abs(handForwardDist),
      bodyHeight: headHeight,
      hasControllers: true,
    };
  },

  // 计算姿态匹配得分 (0-100)
  calculateScore: function (pose, movementType) {
    if (!pose || !movementType) return 0;

    let score = 0;
    let maxScore = 0;

    switch (movementType) {
      case 'arms_up': // 托天：双手高举过头
        if (pose.hasControllers) {
          // 双手高度大于 0（高于头部）
          maxScore += 40;
          if (pose.leftHandHeight > 0) score += Math.min(40, pose.leftHandHeight * 80);
          if (pose.rightHandHeight > 0) score += Math.min(40, pose.rightHandHeight * 80);
          // 手间距适中（不过宽）
          maxScore += 20;
          if (pose.handSpread < 0.6 && pose.handSpread > 0.1) score += 20;
        } else {
          // 桌面模式：检测头部上仰
          maxScore += 60;
          if (pose.headPitch < -5) score += 60;
        }
        break;

      case 'bow_draw': // 开弓：一手伸侧一手弯
        if (pose.hasControllers) {
          maxScore += 40;
          score += Math.min(40, pose.handSpread * 50);
          maxScore += 30;
          if (pose.handHeightDiff > 0.2) score += 30;
          maxScore += 30;
          if (Math.abs(pose.headYaw) > 5) score += 30;
        } else {
          maxScore += 60;
          if (Math.abs(pose.headYaw) > 10) score += 60;
        }
        break;

      case 'one_up_one_down': // 单举：一手高一手低
        if (pose.hasControllers) {
          maxScore += 60;
          score += Math.min(60, pose.handHeightDiff * 100);
          maxScore += 40;
          if (pose.leftHandHeight > 0.2 || pose.rightHandHeight > 0.2) score += 40;
        } else {
          maxScore += 60;
          if (Math.abs(pose.headPitch) > 5) score += 60;
        }
        break;

      case 'head_turn': // 后瞧：转头
        maxScore += 100;
        const yawAbs = Math.abs(pose.headYaw);
        if (yawAbs > 20) score += Math.min(100, yawAbs * 1.5);
        break;

      case 'head_sway': // 摇头摆尾：头侧倾+马步
        maxScore += 50;
        if (Math.abs(pose.headRoll) > 5) score += Math.min(50, Math.abs(pose.headRoll) * 5);
        if (pose.hasControllers) {
          maxScore += 50;
          if (pose.bodyHeight < 1.5) score += 50; // 蹲低
        } else {
          maxScore += 50;
          if (Math.abs(pose.headYaw) > 10) score += 50;
        }
        break;

      case 'bend_forward': // 攀足：弯腰
        maxScore += 100;
        if (pose.headPitch > 15) score += Math.min(100, pose.headPitch * 2);
        break;

      case 'punch': // 攒拳：马步冲拳
        if (pose.hasControllers) {
          maxScore += 50;
          score += Math.min(50, pose.handExtend * 80);
          maxScore += 30;
          if (pose.bodyHeight < 1.5) score += 30;
          maxScore += 20;
          if (pose.handHeightDiff > 0.1) score += 20;
        } else {
          maxScore += 60;
          if (Math.abs(pose.headPitch) > 5) score += 60;
        }
        break;

      case 'heel_raise': // 七颠：提踵
        maxScore += 100;
        // 检测身体上下起伏（通过高度变化）
        if (this.lastBodyHeight) {
          const heightChange = Math.abs(pose.bodyHeight - this.lastBodyHeight);
          if (heightChange > 0.03) score += Math.min(100, heightChange * 1000);
        }
        this.lastBodyHeight = pose.bodyHeight;
        break;

      default:
        // 通用：检测任何显著运动
        maxScore = 50;
        const totalMotion = Math.abs(pose.headPitch) + Math.abs(pose.headYaw) + Math.abs(pose.headRoll);
        score = Math.min(50, totalMotion * 2);
    }

    // 归一化到 0-100
    const finalScore = maxScore > 0 ? Math.min(100, Math.round((score / maxScore) * 100)) : 0;

    return finalScore;
  },

  // 更新得分 UI
  updateScoreUI: function (score) {
    // 实时得分
    const scoreEl = document.getElementById('hud-live-score');
    if (scoreEl) {
      scoreEl.textContent = score;
      // 颜色反馈
      let color = '#c44'; // 红
      if (score >= 70) color = '#ffd700'; // 金
      else if (score >= 40) color = '#6a9c6a'; // 绿
      scoreEl.style.color = color;
    }

    // 进度条
    const barEl = document.getElementById('hud-score-bar-fill');
    if (barEl) {
      barEl.style.width = score + '%';
      let bg = 'linear-gradient(90deg, #c44, #ff8888)';
      if (score >= 70) bg = 'linear-gradient(90deg, #d4af37, #ffd700)';
      else if (score >= 40) bg = 'linear-gradient(90deg, #4A7C4A, #6a9c6a)';
      barEl.style.background = bg;
    }

    // 反馈文字
    const feedbackEl = document.getElementById('hud-score-feedback');
    if (feedbackEl) {
      let text = '继续努力';
      if (score >= 80) text = '完美！';
      else if (score >= 60) text = '很好！';
      else if (score >= 40) text = '不错';
      else if (score >= 20) text = '加油';
      feedbackEl.textContent = text;
      feedbackEl.style.color = score >= 60 ? '#ffd700' : score >= 40 ? '#6a9c6a' : '#c44';
    }

    // 总分更新
    this.totalScore += score;
    const totalEl = document.getElementById('hud-total-score');
    if (totalEl) totalEl.textContent = this.totalScore;
  },

  // 开始练习窗口
  startPractice: function (movementType) {
    this.data.movementType = movementType;
    this.data.enabled = true;
    this.practiceWindow = true;
    this.currentMovementScores = [];
    this.lastBodyHeight = null;
  },

  // 结束练习窗口，计算本式最终得分
  endPractice: function () {
    this.practiceWindow = false;
    this.data.enabled = false;

    if (this.currentMovementScores.length === 0) return 0;

    // 取最高 3 次得分的平均值
    const sorted = [...this.currentMovementScores].sort((a, b) => b - a);
    const top3 = sorted.slice(0, Math.min(3, sorted.length));
    const avg = Math.round(top3.reduce((s, v) => s + v, 0) / top3.length);

    this.scoreHistory.push(avg);
    return avg;
  },

  // 重置
  reset: function () {
    this.totalScore = 0;
    this.bestScore = 0;
    this.scoreHistory = [];
    this.currentMovementScores = [];
    const totalEl = document.getElementById('hud-total-score');
    if (totalEl) totalEl.textContent = '0';
  },
});
