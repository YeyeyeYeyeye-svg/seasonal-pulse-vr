/* ============================================
   二十四节气·八段锦 VR - A-Frame 自定义组件
   适配 Pico 4 Pro WebXR
   ============================================ */

// ---- 中文文字 Canvas 纹理工具 ----
function createTextTexture(text, options = {}) {
  const {
    fontSize = 64,
    color = '#FFD700',
    bgColor = 'rgba(20, 12, 8, 0.85)',
    fontFamily = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif',
    maxWidth = 512,
    padding = 30,
  } = options;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = `bold ${fontSize}px ${fontFamily}`;

  // 测量文字宽度
  const metrics = ctx.measureText(text);
  const textWidth = Math.ceil(metrics.width);
  const textHeight = fontSize + padding * 2;

  canvas.width = Math.max(textWidth + padding * 2, 64);
  canvas.height = textHeight;

  // 重新设置字体（canvas resize 会清除）
  ctx.font = `bold ${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 背景
  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // 文字
  ctx.fillStyle = color;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  // 转为 dataURL
  return canvas.toDataURL('image/png');
}

// ---- 注册自定义组件 ----

/**
 * 中式亭子组件 - 生成详细的中式六角亭
 * 包含：石台基、红柱、横梁、双层飞檐屋顶、宝顶、灯笼、栏杆
 */
AFRAME.registerComponent('chinese-pavilion', {
  init: function () {
    const el = this.el;
    const sceneEl = el.sceneEl;

    // ---- 石台基（两层） ----
    const base1 = document.createElement('a-cylinder');
    base1.setAttribute('radius', '4.2');
    base1.setAttribute('height', '0.3');
    base1.setAttribute('position', '0 0.15 0');
    base1.setAttribute('color', '#8B8382');
    base1.setAttribute('material', 'roughness: 0.9; metalness: 0');
    base1.setAttribute('shadow', 'receive: true');
    el.appendChild(base1);

    const base2 = document.createElement('a-cylinder');
    base2.setAttribute('radius', '3.8');
    base2.setAttribute('height', '0.25');
    base2.setAttribute('position', '0 0.42 0');
    base2.setAttribute('color', '#7A7268');
    base2.setAttribute('material', 'roughness: 0.9');
    el.appendChild(base2);

    const floor = document.createElement('a-cylinder');
    floor.setAttribute('radius', '3.6');
    floor.setAttribute('height', '0.08');
    floor.setAttribute('position', '0 0.58 0');
    floor.setAttribute('color', '#9B8B7B');
    floor.setAttribute('material', 'roughness: 0.85');
    el.appendChild(floor);

    // ---- 六根红柱 ----
    const pillarRadius = 3.2;
    const pillarHeight = 5.5;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const px = Math.cos(angle) * pillarRadius;
      const pz = Math.sin(angle) * pillarRadius;

      const pillar = document.createElement('a-cylinder');
      pillar.setAttribute('radius', '0.22');
      pillar.setAttribute('height', pillarHeight);
      pillar.setAttribute('position', `${px} ${pillarHeight/2 + 0.62} ${pz}`);
      pillar.setAttribute('color', '#8B2500');
      pillar.setAttribute('material', 'roughness: 0.6; metalness: 0.1');
      pillar.setAttribute('shadow', 'cast: true');
      el.appendChild(pillar);

      // 柱础（石础）
      const pillarBase = document.createElement('a-cylinder');
      pillarBase.setAttribute('radius', '0.32');
      pillarBase.setAttribute('height', '0.2');
      pillarBase.setAttribute('position', `${px} 0.72 ${pz}`);
      pillarBase.setAttribute('color', '#6B6258');
      pillarBase.setAttribute('material', 'roughness: 0.9');
      el.appendChild(pillarBase);

      // 柱顶斗拱装饰
      const cap = document.createElement('a-box');
      cap.setAttribute('width', '0.5');
      cap.setAttribute('height', '0.15');
      cap.setAttribute('depth', '0.5');
      cap.setAttribute('position', `${px} ${pillarHeight + 0.62} ${pz}`);
      cap.setAttribute('color', '#6B1A0A');
      cap.setAttribute('material', 'roughness: 0.6');
      el.appendChild(cap);
    }

    // ---- 横梁（连接柱顶） ----
    for (let i = 0; i < 6; i++) {
      const angle1 = (i / 6) * Math.PI * 2;
      const angle2 = ((i + 1) / 6) * Math.PI * 2;
      const x1 = Math.cos(angle1) * pillarRadius;
      const z1 = Math.sin(angle1) * pillarRadius;
      const x2 = Math.cos(angle2) * pillarRadius;
      const z2 = Math.sin(angle2) * pillarRadius;

      const midX = (x1 + x2) / 2;
      const midZ = (z1 + z2) / 2;
      const beamLength = Math.sqrt((x2-x1)**2 + (z2-z1)**2);
      const beamAngle = Math.atan2(z2-z1, x2-x1) * 180 / Math.PI;

      const beam = document.createElement('a-box');
      beam.setAttribute('width', beamLength);
      beam.setAttribute('height', '0.18');
      beam.setAttribute('depth', '0.18');
      beam.setAttribute('position', `${midX} ${pillarHeight + 0.7} ${midZ}`);
      beam.setAttribute('rotation', `0 ${-beamAngle} 0`);
      beam.setAttribute('color', '#5C1505');
      beam.setAttribute('material', 'roughness: 0.6');
      el.appendChild(beam);
    }

    // ---- 屋顶：两层飞檐 ----
    // 第一层（下层屋檐）
    const roof1 = document.createElement('a-cone');
    roof1.setAttribute('height', '1.8');
    roof1.setAttribute('radius-bottom', '4.8');
    roof1.setAttribute('radius-top', '3.2');
    roof1.setAttribute('position', `0 ${pillarHeight + 1.55} 0`);
    roof1.setAttribute('color', '#2B2B2B');
    roof1.setAttribute('material', 'roughness: 0.7; metalness: 0.1');
    roof1.setAttribute('segments-radial', '6');
    roof1.setAttribute('shadow', 'cast: true');
    el.appendChild(roof1);

    // 飞檐翘角装饰（每角一片翘起的薄板）
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const ex = Math.cos(angle) * 4.6;
      const ez = Math.sin(angle) * 4.6;
      const eaveAngle = angle * 180 / Math.PI;

      const eave = document.createElement('a-box');
      eave.setAttribute('width', '0.6');
      eave.setAttribute('height', '0.06');
      eave.setAttribute('depth', '0.8');
      eave.setAttribute('position', `${ex} ${pillarHeight + 0.85} ${ez}`);
      eave.setAttribute('rotation', `${20} ${-eaveAngle} 0`);
      eave.setAttribute('color', '#1C1C1C');
      eave.setAttribute('material', 'roughness: 0.7');
      el.appendChild(eave);
    }

    // 第二层（上层屋顶）
    const roof2 = document.createElement('a-cone');
    roof2.setAttribute('height', '1.5');
    roof2.setAttribute('radius-bottom', '3.0');
    roof2.setAttribute('radius-top', '0.4');
    roof2.setAttribute('position', `0 ${pillarHeight + 3.1} 0`);
    roof2.setAttribute('color', '#333333');
    roof2.setAttribute('material', 'roughness: 0.7; metalness: 0.1');
    roof2.setAttribute('segments-radial', '6');
    el.appendChild(roof2);

    // ---- 宝顶 ----
    const finialBase = document.createElement('a-sphere');
    finialBase.setAttribute('radius', '0.25');
    finialBase.setAttribute('position', `0 ${pillarHeight + 3.9} 0`);
    finialBase.setAttribute('color', '#FFD700');
    finialBase.setAttribute('material', 'metalness: 0.8; roughness: 0.2');
    el.appendChild(finialBase);

    const finialTop = document.createElement('a-cone');
    finialTop.setAttribute('height', '0.6');
    finialTop.setAttribute('radius-bottom', '0.12');
    finialTop.setAttribute('radius-top', '0');
    finialTop.setAttribute('position', `0 ${pillarHeight + 4.3} 0`);
    finialTop.setAttribute('color', '#FFD700');
    finialTop.setAttribute('material', 'metalness: 0.8; roughness: 0.2');
    el.appendChild(finialTop);

    // ---- 六盏灯笼 ----
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const lx = Math.cos(angle) * 3.0;
      const lz = Math.sin(angle) * 3.0;

      // 灯笼绳
      const cord = document.createElement('a-cylinder');
      cord.setAttribute('radius', '0.015');
      cord.setAttribute('height', '0.8');
      cord.setAttribute('position', `${lx} ${pillarHeight + 0.3} ${lz}`);
      cord.setAttribute('color', '#3B2000');
      el.appendChild(cord);

      // 灯笼主体
      const lantern = document.createElement('a-sphere');
      lantern.setAttribute('radius', '0.22');
      lantern.setAttribute('position', `${lx} ${pillarHeight - 0.25} ${lz}`);
      lantern.setAttribute('scale', '1 1.3 1');
      lantern.setAttribute('color', '#DC143C');
      lantern.setAttribute('material', 'emissive: #FF4500; emissiveIntensity: 0.6; roughness: 0.4');
      el.appendChild(lantern);

      // 灯笼穗
      const tassel = document.createElement('a-cylinder');
      tassel.setAttribute('radius', '0.04');
      tassel.setAttribute('height', '0.2');
      tassel.setAttribute('position', `${lx} ${pillarHeight - 0.55} ${lz}`);
      tassel.setAttribute('color', '#FFD700');
      tassel.setAttribute('material', 'emissive: #FFD700; emissiveIntensity: 0.3');
      el.appendChild(tassel);

      // 点光源
      const light = document.createElement('a-light');
      light.setAttribute('type', 'point');
      light.setAttribute('color', '#FFA500');
      light.setAttribute('intensity', '0.4');
      light.setAttribute('distance', '4');
      light.setAttribute('position', `${lx} ${pillarHeight - 0.25} ${lz}`);
      el.appendChild(light);
    }

    // ---- 栏杆（低矮围栏） ----
    for (let i = 0; i < 6; i++) {
      const angle1 = (i / 6) * Math.PI * 2;
      const angle2 = ((i + 1) / 6) * Math.PI * 2;
      const r = 3.5;
      const x1 = Math.cos(angle1) * r;
      const z1 = Math.sin(angle1) * r;
      const x2 = Math.cos(angle2) * r;
      const z2 = Math.sin(angle2) * r;

      const midX = (x1 + x2) / 2;
      const midZ = (z1 + z2) / 2;
      const len = Math.sqrt((x2-x1)**2 + (z2-z1)**2);
      const rotY = Math.atan2(z2-z1, x2-x1) * 180 / Math.PI;

      // 扶手
      const rail = document.createElement('a-box');
      rail.setAttribute('width', len);
      rail.setAttribute('height', '0.06');
      rail.setAttribute('depth', '0.08');
      rail.setAttribute('position', `${midX} 1.1 ${midZ}`);
      rail.setAttribute('rotation', `0 ${-rotY} 0`);
      rail.setAttribute('color', '#5C1505');
      rail.setAttribute('material', 'roughness: 0.6');
      el.appendChild(rail);
    }

    // ---- 匾额（正面，Canvas 文字纹理） ----
    const plaqueTexture = createTextTexture('养心亭', {
      fontSize: 80, color: '#FFD700', bgColor: 'rgba(59, 32, 0, 0.95)', padding: 25
    });
    const plaque = document.createElement('a-plane');
    plaque.setAttribute('width', '1.5');
    plaque.setAttribute('height', '0.6');
    plaque.setAttribute('position', `0 ${pillarHeight + 0.8 + 0.62} 3.8`);
    plaque.setAttribute('rotation', '0 180 0');
    plaque.setAttribute('material', `src: url(${plaqueTexture}); transparent: true; shader: flat`);
    el.appendChild(plaque);
  }
});

/**
 * 假山组件 - 生成太湖石风格假山
 * 包含：多层不规则岩石、植物点缀、水池
 */
AFRAME.registerComponent('rockery', {
  init: function () {
    const el = this.el;
    const rockColors = ['#4A4A4A', '#555555', '#3D3D3D', '#4F4F4F', '#6B6B6B'];
    const mossColors = ['#3A5F3A', '#4A6F4A', '#2F5F2F'];

    // 主假山岩石群
    const rocks = [
      // {x, y, z, rx, ry, rz, scale, colorIdx, shape}
      { x: 0,    y: 0.5,  z: 0,    rx: 15, ry: 30,  rz: 10, scale: 2.0, colorIdx: 0, shape: 'dodecahedron' },
      { x: 1.2,  y: 0.3,  z: 0.5,  rx: 20, ry: 60,  rz: 5,  scale: 1.5, colorIdx: 1, shape: 'icosahedron' },
      { x: -1.0, y: 0.2,  z: 0.8,  rx: 10, ry: 45,  rz: 15, scale: 1.3, colorIdx: 2, shape: 'dodecahedron' },
      { x: 0.5,  y: 1.5,  z: -0.3, rx: 25, ry: 15,  rz: 20, scale: 1.4, colorIdx: 3, shape: 'icosahedron' },
      { x: -0.8, y: 1.2,  z: 0.3,  rx: 15, ry: 90,  rz: 10, scale: 1.1, colorIdx: 4, shape: 'dodecahedron' },
      { x: 1.5,  y: 1.0,  z: -0.5, rx: 30, ry: 120, rz: 5,  scale: 0.9, colorIdx: 1, shape: 'icosahedron' },
      { x: -1.5, y: 0.3,  z: -0.8, rx: 20, ry: 180, rz: 15, scale: 1.2, colorIdx: 2, shape: 'dodecahedron' },
      { x: 0.2,  y: 2.2,  z: 0.1,  rx: 10, ry: 45,  rz: 0,  scale: 0.8, colorIdx: 0, shape: 'icosahedron' },
      { x: -0.3, y: 2.0,  z: 0.8,  rx: 15, ry: 200, rz: 10, scale: 0.7, colorIdx: 3, shape: 'dodecahedron' },
      // 小石头散落
      { x: 2.0,  y: 0.15, z: 1.0,  rx: 0,  ry: 0,   rz: 0,  scale: 0.5, colorIdx: 4, shape: 'dodecahedron' },
      { x: -2.0, y: 0.12, z: 0.5,  rx: 0,  ry: 90,  rz: 0,  scale: 0.4, colorIdx: 1, shape: 'icosahedron' },
      { x: 0.8,  y: 0.1,  z: 1.5,  rx: 0,  ry: 45,  rz: 0,  scale: 0.35, colorIdx: 2, shape: 'dodecahedron' },
      { x: -1.2, y: 0.1,  z: -1.2, rx: 0,  ry: 180, rz: 0,  scale: 0.45, colorIdx: 0, shape: 'icosahedron' },
      { x: 1.8,  y: 0.08, z: -1.0, rx: 0,  ry: 270, rz: 0,  scale: 0.3, colorIdx: 3, shape: 'dodecahedron' },
    ];

    rocks.forEach((r, idx) => {
      const rock = document.createElement('a-entity');
      let geomType;
      if (r.shape === 'dodecahedron') {
        geomType = 'dodecahedron';
      } else {
        geomType = 'icosahedron';
      }
      rock.setAttribute('geometry', `primitive: ${geomType}; radius: ${r.scale * 0.6}`);
      rock.setAttribute('position', `${r.x} ${r.y} ${r.z}`);
      rock.setAttribute('rotation', `${r.rx} ${r.ry} ${r.rz}`);
      rock.setAttribute('scale', `${r.scale} ${r.scale} ${r.scale}`);
      const color = rockColors[r.colorIdx];
      rock.setAttribute('material', `color: ${color}; roughness: 0.95; metalness: 0`);
      rock.setAttribute('shadow', 'cast: true; receive: true');
      el.appendChild(rock);

      // 部分岩石上的苔藓
      if (idx < 5 && Math.random() > 0.3) {
        const moss = document.createElement('a-sphere');
        moss.setAttribute('geometry', `primitive: ${r.shape === 'dodecahedron' ? 'dodecahedron' : 'icosahedron'}; radius: ${r.scale * 0.25}`);
        moss.setAttribute('position', `${r.x + (Math.random()-0.5)*0.5} ${r.y + r.scale*0.3} ${r.z + (Math.random()-0.5)*0.5}`);
        moss.setAttribute('scale', `${r.scale*0.5} ${r.scale*0.2} ${r.scale*0.5}`);
        moss.setAttribute('material', `color: ${mossColors[Math.floor(Math.random()*mossColors.length)]}; roughness: 0.9`);
        el.appendChild(moss);
      }
    });

    // 小植物点缀（松树/灌木简化几何）
    const bushPositions = [
      { x: 0.3, y: 2.5, z: 0.2, scale: 0.3 },
      { x: -0.5, y: 1.8, z: 0.6, scale: 0.25 },
      { x: 1.0, y: 2.0, z: -0.2, scale: 0.2 },
    ];
    bushPositions.forEach(b => {
      const bush = document.createElement('a-cone');
      bush.setAttribute('height', b.scale * 3);
      bush.setAttribute('radius-bottom', b.scale);
      bush.setAttribute('radius-top', '0');
      bush.setAttribute('position', `${b.x} ${b.y + b.scale} ${b.z}`);
      bush.setAttribute('color', '#2D5F2D');
      bush.setAttribute('material', 'roughness: 0.9');
      el.appendChild(bush);
    });

    // 水池（假山底部倒影池）
    const pool = document.createElement('a-cylinder');
    pool.setAttribute('radius', '3');
    pool.setAttribute('height', '0.05');
    pool.setAttribute('position', '0 0.06 0');
    pool.setAttribute('color', '#2F4F6F');
    pool.setAttribute('material', 'metalness: 0.6; roughness: 0.1; opacity: 0.75; transparent: true');
    el.appendChild(pool);

    // 倒影池边缘
    const poolRim = document.createElement('a-ring');
    poolRim.setAttribute('radius-inner', '2.95');
    poolRim.setAttribute('radius-outer', '3.15');
    poolRim.setAttribute('rotation', '-90 0 0');
    poolRim.setAttribute('position', '0 0.08 0');
    poolRim.setAttribute('color', '#5A5A5A');
    poolRim.setAttribute('material', 'roughness: 0.8');
    el.appendChild(poolRim);
  }
});

/**
 * 粒子系统组件 - 花瓣/落叶/雪花/雨滴/尘埃
 */
AFRAME.registerComponent('particle-system', {
  schema: {
    type: { default: 'petal' },
    color: { default: '#FFB6C1' },
    count: { default: 80 },
    areaSize: { default: 30 },
    height: { default: 15 },
  },
  init: function () {
    const data = this.data;
    const el = this.el;
    this.particles = [];
    this.createParticles();
  },
  createParticles: function () {
    const el = this.el;
    const data = this.data;

    // 清除旧粒子
    this.particles.forEach(p => p.remove());
    this.particles = [];

    for (let i = 0; i < data.count; i++) {
      const particle = document.createElement('a-entity');

      let geomAttr;
      const size = 0.08 + Math.random() * 0.08;

      if (data.type === 'snow') {
        geomAttr = `primitive: sphere; radius: ${size * 0.6}`;
        particle.setAttribute('material', `color: ${data.color}; opacity: 0.8; transparent: true; emissive: ${data.color}; emissiveIntensity: 0.2`);
      } else if (data.type === 'rain') {
        geomAttr = `primitive: cylinder; radius: 0.015; height: 0.4`;
        particle.setAttribute('material', `color: ${data.color}; opacity: 0.5; transparent: true`);
      } else if (data.type === 'leaf') {
        geomAttr = `primitive: plane; width: ${size * 1.5}; height: ${size * 0.8}`;
        particle.setAttribute('material', `color: ${data.color}; side: double; opacity: 0.85; transparent: true`);
      } else if (data.type === 'dust') {
        geomAttr = `primitive: sphere; radius: ${size * 0.3}`;
        particle.setAttribute('material', `color: ${data.color}; opacity: 0.4; transparent: true; emissive: ${data.color}; emissiveIntensity: 0.3`);
      } else {
        // petal
        geomAttr = `primitive: plane; width: ${size}; height: ${size * 0.7}`;
        particle.setAttribute('material', `color: ${data.color}; side: double; opacity: 0.85; transparent: true`);
      }

      particle.setAttribute('geometry', geomAttr);

      const x = (Math.random() - 0.5) * data.areaSize;
      const y = Math.random() * data.height;
      const z = (Math.random() - 0.5) * data.areaSize;
      particle.setAttribute('position', `${x} ${y} ${z}`);

      // 随机旋转
      particle.setAttribute('rotation', `${Math.random()*360} ${Math.random()*360} ${Math.random()*360}`);

      // 存储运动参数
      particle.userData = {
        fallSpeed: 0.01 + Math.random() * 0.03,
        swaySpeed: 0.5 + Math.random() * 1.5,
        swayAmount: 0.3 + Math.random() * 0.8,
        rotSpeed: (Math.random() - 0.5) * 2,
        baseX: x,
        baseZ: z,
        time: Math.random() * 100,
      };

      el.appendChild(particle);
      this.particles.push(particle);
    }
  },
  tick: function (time, delta) {
    if (!this.particles || this.particles.length === 0) return;
    const dt = (delta || 16) / 1000;
    const data = this.data;

    this.particles.forEach(p => {
      const ud = p.userData;
      ud.time += dt;

      const pos = p.getAttribute('position');
      let newY = pos.y - ud.fallSpeed;

      let newX = pos.x;
      let newZ = pos.z;

      if (data.type === 'rain') {
        newY = pos.y - ud.fallSpeed * 4; // 雨下落更快
      } else if (data.type !== 'dust') {
        newX = ud.baseX + Math.sin(ud.time * ud.swaySpeed) * ud.swayAmount;
        newZ = ud.baseZ + Math.cos(ud.time * ud.swaySpeed * 0.7) * ud.swayAmount;
      } else {
        // dust 缓慢漂浮
        newY = pos.y + Math.sin(ud.time * 0.5) * 0.005;
        newX = pos.x + Math.sin(ud.time * 0.3) * 0.01;
      }

      // 重置到顶部
      if (newY < 0) {
        newY = data.height;
        newX = (Math.random() - 0.5) * data.areaSize;
        newZ = (Math.random() - 0.5) * data.areaSize;
        ud.baseX = newX;
        ud.baseZ = newZ;
      }

      p.setAttribute('position', `${newX} ${newY} ${newZ}`);

      // 旋转
      const rot = p.getAttribute('rotation');
      if (data.type !== 'rain' && data.type !== 'dust') {
        p.setAttribute('rotation', `${rot.x + ud.rotSpeed * dt * 30} ${rot.y + ud.rotSpeed * dt * 20} ${rot.z + ud.rotSpeed * dt * 15}`);
      }
    });
  },
  update: function (oldData) {
    if (oldData && (
      oldData.type !== this.data.type ||
      oldData.color !== this.data.color ||
      oldData.count !== this.data.count ||
      oldData.areaSize !== this.data.areaSize ||
      oldData.height !== this.data.height
    )) {
      this.createParticles();
    }
  },
  remove: function () {
    this.particles.forEach(p => p.remove());
    this.particles = [];
  }
});

/**
 * 漂浮动画组件 - 轻微上下浮动
 */
AFRAME.registerComponent('float-anim', {
  schema: {
    amplitude: { default: 0.15 },
    speed: { default: 1.0 },
  },
  init: function () {
    this.time = 0;
    this.baseY = this.el.getAttribute('position').y;
  },
  tick: function (time, delta) {
    this.time += (delta || 16) / 1000;
    const offset = Math.sin(this.time * this.data.speed) * this.data.amplitude;
    const pos = this.el.getAttribute('position');
    this.el.setAttribute('position', `${pos.x} ${this.baseY + offset} ${pos.z}`);
  }
});

/**
 * 女孩引导组件 - 管理女孩的位置、动画、交互
 */
AFRAME.registerComponent('girl-3d-figure', {
  schema: {
    state: { default: 'idle' }, // idle, demonstrating, transitioning
  },
  init: function () {
    const el = this.el;
    this.time = 0;
    this.currentTarget = { x: 0, y: 0, z: -3 };
    this.animStartTime = 0;
    this.isMoving = false;
    this.billboardAngle = 0;

    // 使用 P4 正面透明角色图建立轻量 2.5D 引导角色。
    // 真实肢体动作由对应示范视频承担；此角色负责站位、待机与节奏反馈。
    const sprite = document.createElement('a-plane');
    sprite.setAttribute('width', '1.28');
    sprite.setAttribute('height', '2.18');
    sprite.setAttribute('position', '0 1.09 0.045');
    sprite.setAttribute('material', 'src: #girl-front; transparent: true; alphaTest: 0.04; side: double; shader: flat');
    sprite.setAttribute('class', 'girl-sprite');
    el.appendChild(sprite);
    this.sprite = sprite;

    // 创建发光光柱（女孩脚下）
    const beam = document.createElement('a-cylinder');
    beam.setAttribute('radius', '0.8');
    beam.setAttribute('height', '4');
    beam.setAttribute('position', '0 2 0');
    beam.setAttribute('material', 'color: #FFD700; opacity: 0.08; transparent: true; emissive: #FFD700; emissiveIntensity: 0.1');
    beam.setAttribute('class', 'girl-beam');
    el.appendChild(beam);
    this.beam = beam;

    // 创建浮动光点
    for (let i = 0; i < 5; i++) {
      const spark = document.createElement('a-sphere');
      spark.setAttribute('radius', '0.04');
      spark.setAttribute('color', '#FFD700');
      spark.setAttribute('material', 'emissive: #FFD700; emissiveIntensity: 0.8; opacity: 0.7; transparent: true');
      const angle = (i / 5) * Math.PI * 2;
      spark.setAttribute('position', `${Math.cos(angle) * 0.6} ${1 + Math.random() * 2} ${Math.sin(angle) * 0.6}`);
      spark.userData = { angle, speed: 0.5 + Math.random(), baseY: 1 + Math.random() * 2 };
      el.appendChild(spark);
      if (!this.sparks) this.sparks = [];
      this.sparks.push(spark);
    }

    // 对话气泡
    this.speechBubble = null;
  },
  tick: function (time, delta) {
    this.time += (delta || 16) / 1000;
    const el = this.el;

    // 漂浮效果（移动动画进行中时不覆盖 y）
    if (!this.isMoving) {
      const pos = el.getAttribute('position');
      const floatOffset = Math.sin(this.time * 1.2) * 0.12;
      el.setAttribute('position', `${pos.x} ${this.currentTarget.y + floatOffset} ${pos.z}`);
    }

    // 光柱脉冲
    if (this.beam) {
      const beamPulse = 0.06 + Math.sin(this.time * 2) * 0.03;
      this.beam.setAttribute('material', `color: #FFD700; opacity: ${beamPulse}; transparent: true; emissive: #FFD700; emissiveIntensity: 0.15`);
    }

    // 光点旋转
    if (this.sparks) {
      this.sparks.forEach(s => {
        const ud = s.userData;
        const angle = ud.angle + this.time * ud.speed;
        const yPos = ud.baseY + Math.sin(this.time * 2 + ud.angle) * 0.2;
        s.setAttribute('position', `${Math.cos(angle) * 0.7} ${yPos} ${Math.sin(angle) * 0.7}`);
        s.setAttribute('scale', `${0.8 + Math.sin(this.time * 3 + ud.angle) * 0.3} ${0.8 + Math.sin(this.time * 3 + ud.angle) * 0.3} ${0.8 + Math.sin(this.time * 3 + ud.angle) * 0.3}`);
      });
    }

    // 演示动画（缩放/旋转脉冲）
    if (this.data.state === 'demonstrating' && this.animData) {
      const t = (this.time - this.animStartTime) % 2;
      const phase = t / 2;
      const wave = Math.sin(phase * Math.PI * 2);

      const plane = el.querySelector('.girl-sprite');
      if (plane) {
        const ad = this.animData || { scale: [1, 1.04, 1], rotation: 0 };
        const scale = Array.isArray(ad.scale) ? ad.scale : [1, 1.04, 1];
        const scaleX = 1 + ((scale[0] || 1) - 1) * Math.abs(wave);
        const scaleY = 1 + ((scale[1] || 1) - 1) * Math.abs(wave);
        const rotZ = (Number(ad.rotation) || 0) * wave;
        plane.setAttribute('scale', `${scaleX} ${scaleY} 1`);
        plane.setAttribute('rotation', `0 ${this.billboardAngle || 0} ${rotZ}`);
      }
    }
  },
  moveTo: function (x, y, z) {
    this.currentTarget = { x, y, z };
    this.isMoving = true;
    const el = this.el;
    const startPos = el.getAttribute('position');
    const targetPos = { x, y, z };
    const duration = 800;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(elapsed / duration, 1);
      const easeT = 1 - Math.pow(1 - t, 3); // ease-out

      const cx = startPos.x + (targetPos.x - startPos.x) * easeT;
      const cy = startPos.y + (targetPos.y - startPos.y) * easeT;
      const cz = startPos.z + (targetPos.z - startPos.z) * easeT;
      el.setAttribute('position', `${cx} ${cy} ${cz}`);

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isMoving = false;
      }
    };
    animate();
  },
  demonstrateMovement: function (animData) {
    this.animData = animData;
    this.animStartTime = this.time;
    this.data.state = 'demonstrating';
  },
  setIdle: function () {
    this.data.state = 'idle';
    const plane = this.el.querySelector('.girl-sprite');
    if (plane) {
      plane.setAttribute('scale', '1 1 1');
      plane.setAttribute('rotation', '0 0 0');
    }
  },
  setBillboardAngle: function (angle) {
    this.billboardAngle = angle;
    const plane = this.el.querySelector('.girl-sprite');
    if (plane && this.data.state !== 'demonstrating') {
      plane.setAttribute('rotation', `0 ${angle} 0`);
    }
  }
});

/**
 * 传送移动组件 - VR 中通过控制器传送
 */
AFRAME.registerComponent('teleport-loc', {
  init: function () {
    const el = this.el;
    const sceneEl = el.sceneEl;

    // 传送指示环
    const ring = document.createElement('a-ring');
    ring.setAttribute('radius-inner', '0.25');
    ring.setAttribute('radius-outer', '0.35');
    ring.setAttribute('rotation', '-90 0 0');
    ring.setAttribute('position', '0 0.02 0');
    ring.setAttribute('material', 'color: #00BFFF; opacity: 0.5; transparent: true; emissive: #00BFFF; emissiveIntensity: 0.3');
    ring.setAttribute('class', 'teleport-ring');
    el.appendChild(ring);

    // 中心点光柱
    const beam = document.createElement('a-cylinder');
    beam.setAttribute('radius', '0.05');
    beam.setAttribute('height', '3');
    beam.setAttribute('position', '0 1.5 0');
    beam.setAttribute('material', 'color: #00BFFF; opacity: 0.15; transparent: true; emissive: #00BFFF; emissiveIntensity: 0.2');
    el.appendChild(beam);

    // 传送交互
    el.addEventListener('click', () => {
      const camera = sceneEl.querySelector('[camera]');
      if (camera) {
        const targetPos = el.getAttribute('position');
        const rig = sceneEl.querySelector('#camera-rig') || camera;
        rig.setAttribute('position', `${targetPos.x} 0 ${targetPos.z}`);
      }
    });
  }
});

/**
 * 节气环境组件 - 根据节气改变环境效果
 */
AFRAME.registerComponent('solar-env', {
  schema: {
    termIndex: { default: 3 }, // 默认春分
  },
  init: function () {
    const el = this.el;
    const sceneEl = el.sceneEl || el;

    // 场景物可能尚未就绪，等待 loaded 事件后再更新环境
    const doUpdate = () => this.updateEnvironment(this.data.termIndex);
    if (sceneEl.hasLoaded) {
      doUpdate();
    } else {
      sceneEl.addEventListener('loaded', doUpdate);
    }
  },
  update: function (oldData) {
    if (oldData.termIndex !== this.data.termIndex) {
      this.updateEnvironment(this.data.termIndex);
    }
  },
  updateEnvironment: function (index) {
    const sceneEl = this.el.sceneEl;
    const term = SOLAR_TERMS[index] || SOLAR_TERMS[0];
    const season = term.season || 'spring';
    const theme = (window.SolarTermAgent && SolarTermAgent.TERM_SCENES[term.name]) || {};
    const accent = theme.accent || term.color || '#b8c99a';

    // 以节气数据驱动雾、天空和环境光，而不是只切换季节标签。
    sceneEl.setAttribute('fog', `type: exponential; color: ${term.fog}; density: ${season === 'winter' ? 0.012 : 0.008}`);
    sceneEl.setAttribute('background', `color: ${term.fog}`);

    const ambient = sceneEl.querySelector('#ambient-light');
    if (ambient) {
      const ambientIntensity = season === 'winter' ? 0.42 : season === 'summer' ? 0.68 : 0.58;
      ambient.setAttribute('light', `type: ambient; color: ${term.light}; intensity: ${ambientIntensity}`);
    }

    const sun = sceneEl.querySelector('#sun-light');
    if (sun) {
      const intensity = season === 'summer' ? 0.88 : season === 'winter' ? 0.48 : 0.68;
      const sunPosition = season === 'winter' ? '6 13 5' : season === 'summer' ? '10 24 8' : '8 19 7';
      sun.setAttribute('position', sunPosition);
      sun.setAttribute('light', `type: directional; color: ${term.light}; intensity: ${intensity}`);
    }

    const fill = sceneEl.querySelector('#fill-light');
    if (fill) fill.setAttribute('light', `type: point; color: ${accent}; intensity: ${season === 'winter' ? 0.28 : 0.18}; distance: 22`);

    const particles = sceneEl.querySelector('#particle-system');
    if (particles) {
      const count = term.particle === 'snow' ? 78 : term.particle === 'rain' ? 96 : term.particle === 'dust' ? 48 : 62;
      particles.setAttribute('particle-system', `type: ${theme.particle || term.particle}; color: ${term.particleColor}; count: ${count}; areaSize: 28; height: 13`);
    }

    const ground = sceneEl.querySelector('#ground');
    if (ground) {
      const groundColor = season === 'spring' ? '#9B9382' : season === 'summer' ? '#8D826E' : season === 'autumn' ? '#8A7767' : '#AAB6BD';
      ground.setAttribute('color', groundColor);
      ground.setAttribute('material', `color: ${groundColor}; roughness: 0.94; metalness: 0`);
    }

    const sky = sceneEl.querySelector('#sky-tint');
    if (sky) {
      sky.setAttribute('color', term.fog);
      sky.setAttribute('material', `color: ${term.fog}; opacity: ${season === 'winter' ? 0.38 : 0.26}; transparent: true; shader: flat`);
    }
    const skyDome = sceneEl.querySelector('#sky-dome');
    if (skyDome) skyDome.setAttribute('material', `color: ${term.fog}; side: back; opacity: ${season === 'winter' ? 0.58 : 0.42}; transparent: true; shader: flat`);

    // 物候细节：桃花只在春季突出，落花/落叶地面装饰随时令变化。
    const peachTree = sceneEl.querySelector('#peach-tree');
    if (peachTree) peachTree.setAttribute('visible', season === 'spring');
    const groundPetals = sceneEl.querySelector('#ground-petals');
    if (groundPetals) groundPetals.setAttribute('visible', season === 'spring' || season === 'autumn');

    // 柳树冠层随季节变换色相，避免全年保持同一片春绿。
    ['#willow-1', '#willow-2'].forEach(id => {
      const tree = sceneEl.querySelector(id);
      if (!tree) return;
      const canopy = tree.querySelector('a-sphere');
      if (canopy) {
        const canopyColor = season === 'spring' ? '#78A66D' : season === 'summer' ? '#477A4E' : season === 'autumn' ? '#B18A54' : '#71858A';
        canopy.setAttribute('color', canopyColor);
      }
    });

    // 页面 HUD 主题色同步，桌面端与 VR 菜单保持一致。
    document.documentElement.style.setProperty('--season-accent', accent);
    document.documentElement.dataset.solarSeason = season;

    showTermInfo(term);
  }
});

/**
 * VR 世界空间文字组件 - 在3D空间显示中文文字面板
 */
AFRAME.registerComponent('world-label', {
  schema: {
    text: { default: '' },
    color: { default: '#FFD700' },
    bgColor: { default: '#1a0f0a' },
    width: { default: 2 },
    height: { default: 0.6 },
  },
  init: function () {
    const el = this.el;
    const data = this.data;
    this.updateLabel();
  },
  update: function () {
    this.updateLabel();
  },
  updateLabel: function () {
    const el = this.el;
    const data = this.data;

    // 清除旧内容
    while (el.firstChild) el.removeChild(el.firstChild);

    // 使用 Canvas 纹理渲染中文文字
    const bgRgba = data.bgColor.startsWith('#') ? hexToRgba(data.bgColor, 0.88) : data.bgColor;
    const texUrl = createTextTexture(data.text, {
      fontSize: 72,
      color: data.color,
      bgColor: bgRgba,
      padding: 20,
    });

    const plane = document.createElement('a-plane');
    plane.setAttribute('width', data.width);
    plane.setAttribute('height', data.height);
    plane.setAttribute('material', `src: url(${texUrl}); transparent: true; shader: flat; side: double`);
    el.appendChild(plane);
  }
});

// ---- 颜色转换辅助 ----
function hexToRgba(hex, alpha = 1) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// ================================================================
// 新增园林模型组件
// ================================================================

/**
 * 月洞门 - 中式园林圆形门洞
 */
AFRAME.registerComponent('moon-gate', {
  init: function () {
    const el = this.el;

    // 两侧围墙
    const wallL = document.createElement('a-box');
    wallL.setAttribute('width', '2.5'); wallL.setAttribute('height', '4'); wallL.setAttribute('depth', '0.4');
    wallL.setAttribute('position', '-2.75 2 0'); wallL.setAttribute('color', '#E8E0D8');
    wallL.setAttribute('material', 'roughness: 0.9');
    el.appendChild(wallL);

    const wallR = document.createElement('a-box');
    wallR.setAttribute('width', '2.5'); wallR.setAttribute('height', '4'); wallR.setAttribute('depth', '0.4');
    wallR.setAttribute('position', '2.75 2 0'); wallR.setAttribute('color', '#E8E0D8');
    wallR.setAttribute('material', 'roughness: 0.9');
    el.appendChild(wallR);

    // 上方半圆（用圆柱侧切）
    const arch = document.createElement('a-cylinder');
    arch.setAttribute('radius', '1.5'); arch.setAttribute('height', '0.4'); arch.setAttribute('open-ended', 'true');
    arch.setAttribute('theta-length', '180'); arch.setAttribute('theta-start', '0');
    arch.setAttribute('rotation', '90 0 0'); arch.setAttribute('position', '0 3.5 0');
    arch.setAttribute('color', '#E8E0D8'); arch.setAttribute('material', 'roughness: 0.9; side: double');
    el.appendChild(arch);

    // 门框装饰（深色边框）
    const frameL = document.createElement('a-box');
    frameL.setAttribute('width', '0.15'); frameL.setAttribute('height', '3.5'); frameL.setAttribute('depth', '0.45');
    frameL.setAttribute('position', '-1.5 1.75 0'); frameL.setAttribute('color', '#5C4033');
    el.appendChild(frameL);

    const frameR = document.createElement('a-box');
    frameR.setAttribute('width', '0.15'); frameR.setAttribute('height', '3.5'); frameR.setAttribute('depth', '0.45');
    frameR.setAttribute('position', '1.5 1.75 0'); frameR.setAttribute('color', '#5C4033');
    el.appendChild(frameR);

    // 梅花纹窗（左墙上）
    const windowL = document.createElement('a-circle');
    windowL.setAttribute('radius', '0.5'); windowL.setAttribute('position', '-2.75 2.8 0.21');
    windowL.setAttribute('color', '#3B2F2F'); windowL.setAttribute('material', 'opacity: 0.6; transparent: true');
    el.appendChild(windowL);

    // 门槛
    const threshold = document.createElement('a-box');
    threshold.setAttribute('width', '3'); threshold.setAttribute('height', '0.12'); threshold.setAttribute('depth', '0.45');
    threshold.setAttribute('position', '0 0.06 0'); threshold.setAttribute('color', '#5C4033');
    el.appendChild(threshold);
  }
});

/**
 * 石灯 - 日式/中式石灯笼
 */
AFRAME.registerComponent('stone-lantern', {
  init: function () {
    const el = this.el;

    // 基座
    const base = document.createElement('a-box');
    base.setAttribute('width', '0.5'); base.setAttribute('height', '0.2'); base.setAttribute('depth', '0.5');
    base.setAttribute('position', '0 0.1 0'); base.setAttribute('color', '#6B6258');
    base.setAttribute('material', 'roughness: 0.95');
    el.appendChild(base);

    // 灯柱
    const post = document.createElement('a-cylinder');
    post.setAttribute('radius', '0.12'); post.setAttribute('height', '0.8');
    post.setAttribute('position', '0 0.6 0'); post.setAttribute('color', '#7A7268');
    post.setAttribute('material', 'roughness: 0.95');
    el.appendChild(post);

    // 灯笼室（中空方框）
    const room = document.createElement('a-box');
    room.setAttribute('width', '0.45'); room.setAttribute('height', '0.45'); room.setAttribute('depth', '0.45');
    room.setAttribute('position', '0 1.25 0');
    room.setAttribute('material', 'color: #DC143C; emissive: #FF4500; emissiveIntensity: 0.5; opacity: 0.85; transparent: true');
    el.appendChild(room);

    // 灯室框
    const frame = document.createElement('a-box');
    frame.setAttribute('width', '0.5'); frame.setAttribute('height', '0.5'); frame.setAttribute('depth', '0.5');
    frame.setAttribute('position', '0 1.25 0'); frame.setAttribute('color', '#5C4033');
    frame.setAttribute('material', 'roughness: 0.8; opacity: 0; transparent: true');
    // 用 wireframe 方式做框
    const fEdge = document.createElement('a-box');
    fEdge.setAttribute('width', '0.52'); fEdge.setAttribute('height', '0.52'); fEdge.setAttribute('depth', '0.52');
    fEdge.setAttribute('position', '0 1.25 0'); fEdge.setAttribute('color', '#3B2000');
    fEdge.setAttribute('material', 'roughness: 0.7; wireframe: true; wireframeLinewidth: 2');
    el.appendChild(fEdge);

    // 顶盖
    const cap = document.createElement('a-cone');
    cap.setAttribute('height', '0.25'); cap.setAttribute('radius-bottom', '0.4'); cap.setAttribute('radius-top', '0.15');
    cap.setAttribute('position', '0 1.65 0'); cap.setAttribute('color', '#6B6258');
    cap.setAttribute('material', 'roughness: 0.95');
    el.appendChild(cap);

    // 顶尖
    const finial = document.createElement('a-sphere');
    finial.setAttribute('radius', '0.08'); finial.setAttribute('position', '0 1.85 0');
    finial.setAttribute('color', '#5C4033');
    el.appendChild(finial);

    // 点光源
    const light = document.createElement('a-light');
    light.setAttribute('type', 'point'); light.setAttribute('color', '#FFA500');
    light.setAttribute('intensity', '0.3'); light.setAttribute('distance', '3');
    light.setAttribute('position', '0 1.25 0');
    el.appendChild(light);
  }
});

/**
 * 竹林 - 一组竹子
 */
AFRAME.registerComponent('bamboo-grove', {
  schema: {
    count: { default: 8 },
    areaSize: { default: 4 },
  },
  init: function () {
    const el = this.el;
    const data = this.data;

    for (let i = 0; i < data.count; i++) {
      const x = (Math.random() - 0.5) * data.areaSize;
      const z = (Math.random() - 0.5) * data.areaSize;
      const h = 4 + Math.random() * 3;
      const r = 0.06 + Math.random() * 0.04;

      // 竹竿（分段）
      const segments = Math.floor(h / 1.2);
      for (let s = 0; s < segments; s++) {
        const seg = document.createElement('a-cylinder');
        seg.setAttribute('radius', r); seg.setAttribute('height', '1.15');
        seg.setAttribute('position', `${x} ${0.6 + s * 1.2} ${z}`);
        seg.setAttribute('color', s % 2 === 0 ? '#4A7C4A' : '#5A8C5A');
        seg.setAttribute('material', 'roughness: 0.6; metalness: 0.1');
        el.appendChild(seg);

        // 竹节环
        const node = document.createElement('a-torus');
        node.setAttribute('radius', r + 0.01); node.setAttribute('radius-tubular', '0.015');
        node.setAttribute('rotation', '90 0 0');
        node.setAttribute('position', `${x} ${0.6 + s * 1.2 + 0.58} ${z}`);
        node.setAttribute('color', '#3A6A3A');
        el.appendChild(node);
      }

      // 竹叶（顶部散开的小平面）
      for (let l = 0; l < 5; l++) {
        const leaf = document.createElement('a-plane');
        leaf.setAttribute('width', '0.08'); leaf.setAttribute('height', '0.35');
        const lx = x + (Math.random() - 0.5) * 0.5;
        const lz = z + (Math.random() - 0.5) * 0.5;
        const ly = h + Math.random() * 0.8;
        leaf.setAttribute('position', `${lx} ${ly} ${lz}`);
        leaf.setAttribute('rotation', `${Math.random() * 60} ${Math.random() * 360} 0`);
        leaf.setAttribute('color', '#3A6A3A');
        leaf.setAttribute('material', 'side: double; transparent: true; opacity: 0.85');
        el.appendChild(leaf);
      }
    }
  }
});

/**
 * 茶桌 - 亭内圆桌+圆凳
 */
AFRAME.registerComponent('tea-table', {
  init: function () {
    const el = this.el;

    // 桌面
    const top = document.createElement('a-cylinder');
    top.setAttribute('radius', '0.7'); top.setAttribute('height', '0.08');
    top.setAttribute('position', '0 0.75 0'); top.setAttribute('color', '#5C3010');
    top.setAttribute('material', 'roughness: 0.5; metalness: 0.1');
    el.appendChild(top);

    // 桌柱
    const leg = document.createElement('a-cylinder');
    leg.setAttribute('radius', '0.12'); leg.setAttribute('height', '0.7');
    leg.setAttribute('position', '0 0.35 0'); leg.setAttribute('color', '#3B1F0A');
    leg.setAttribute('material', 'roughness: 0.6');
    el.appendChild(leg);

    // 桌基
    const base = document.createElement('a-cylinder');
    base.setAttribute('radius', '0.3'); base.setAttribute('height', '0.06');
    base.setAttribute('position', '0 0.03 0'); base.setAttribute('color', '#6B6258');
    el.appendChild(base);

    // 茶壶（简化）
    const pot = document.createElement('a-sphere');
    pot.setAttribute('radius', '0.12'); pot.setAttribute('scale', '1 0.7 1');
    pot.setAttribute('position', '0 0.83 0'); pot.setAttribute('color', '#3B2000');
    pot.setAttribute('material', 'roughness: 0.3; metalness: 0.2');
    el.appendChild(pot);

    // 壶嘴
    const spout = document.createElement('a-cylinder');
    spout.setAttribute('radius', '0.03'); spout.setAttribute('height', '0.15');
    spout.setAttribute('rotation', '0 0 70'); spout.setAttribute('position', '0.13 0.85 0');
    spout.setAttribute('color', '#3B2000');
    el.appendChild(spout);

    // 茶杯×2
    for (let i = 0; i < 2; i++) {
      const cup = document.createElement('a-cylinder');
      cup.setAttribute('radius', '0.05'); cup.setAttribute('height', '0.06');
      const ang = i * Math.PI;
      cup.setAttribute('position', `${Math.cos(ang) * 0.35} 0.83 ${Math.sin(ang) * 0.35}`);
      cup.setAttribute('color', '#F5F5DC'); cup.setAttribute('material', 'roughness: 0.3');
      el.appendChild(cup);
    }

    // 圆凳×3
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const sx = Math.cos(ang) * 1.2;
      const sz = Math.sin(ang) * 1.2;

      const stool = document.createElement('a-cylinder');
      stool.setAttribute('radius', '0.25'); stool.setAttribute('height', '0.45');
      stool.setAttribute('position', `${sx} 0.22 ${sz}`); stool.setAttribute('color', '#5C3010');
      stool.setAttribute('material', 'roughness: 0.6');
      el.appendChild(stool);
    }
  }
});

/**
 * 天灯 - 浮空灯笼
 */
AFRAME.registerComponent('sky-lantern', {
  schema: {
    color: { default: '#FF6B35' },
    height: { default: 8 },
  },
  init: function () {
    const el = this.el;
    this.time = 0;
    this.baseY = this.data.height;

    // 灯笼体（四面体形）
    const body = document.createElement('a-entity');
    body.setAttribute('class', 'sky-lantern-body');

    // 顶面
    const top = document.createElement('a-cone');
    top.setAttribute('height', '0.3'); top.setAttribute('radius-bottom', '0.35'); top.setAttribute('radius-top', '0.1');
    top.setAttribute('position', '0 0.5 0'); top.setAttribute('color', '#DC143C');
    top.setAttribute('material', 'emissive: #FF4500; emissiveIntensity: 0.3; opacity: 0.8; transparent: true');
    body.appendChild(top);

    // 主体（四面棱柱）
    const main = document.createElement('a-box');
    main.setAttribute('width', '0.6'); main.setAttribute('height', '0.7'); main.setAttribute('depth', '0.6');
    main.setAttribute('position', '0 0 0');
    main.setAttribute('material', `color: ${this.data.color}; emissive: ${this.data.color}; emissiveIntensity: 0.4; opacity: 0.75; transparent: true`);
    body.appendChild(main);

    // 底面
    const bottom = document.createElement('a-cone');
    bottom.setAttribute('height', '0.2'); bottom.setAttribute('radius-bottom', '0.35'); bottom.setAttribute('radius-top', '0.15');
    bottom.setAttribute('position', '0 -0.45 0'); bottom.setAttribute('rotation', '180 0 0');
    bottom.setAttribute('color', '#DC143C');
    bottom.setAttribute('material', 'emissive: #FF4500; emissiveIntensity: 0.2; opacity: 0.7; transparent: true');
    body.appendChild(bottom);

    // 灯笼穗
    const tassel = document.createElement('a-cylinder');
    tassel.setAttribute('radius', '0.02'); tassel.setAttribute('height', '0.25');
    tassel.setAttribute('position', '0 -0.65 0'); tassel.setAttribute('color', '#FFD700');
    tassel.setAttribute('material', 'emissive: #FFD700; emissiveIntensity: 0.3');
    body.appendChild(tassel);

    // 光源
    const light = document.createElement('a-light');
    light.setAttribute('type', 'point'); light.setAttribute('color', '#FFA500');
    light.setAttribute('intensity', '0.35'); light.setAttribute('distance', '5');
    light.setAttribute('position', '0 0 0');
    body.appendChild(light);

    el.appendChild(body);
    this.body = body;
  },
  tick: function (time, delta) {
    this.time += (delta || 16) / 1000;
    if (this.body) {
      const y = this.baseY + Math.sin(this.time * 0.5) * 0.4;
      const x = Math.sin(this.time * 0.3) * 0.3;
      const rotY = this.time * 8;
      this.body.setAttribute('position', `${x} ${y - this.baseY} 0`);
      this.body.setAttribute('rotation', `0 ${rotY} 0`);
      // 摇曳
      const rotZ = Math.sin(this.time * 1.5) * 3;
      this.body.setAttribute('rotation', `0 ${rotY} ${rotZ}`);
    }
  }
});

/**
 * 梅花树 - 冬季梅花
 */
AFRAME.registerComponent('plum-tree', {
  init: function () {
    const el = this.el;

    // 主干
    const trunk = document.createElement('a-cylinder');
    trunk.setAttribute('radius', '0.18'); trunk.setAttribute('height', '3.5');
    trunk.setAttribute('position', '0 1.75 0'); trunk.setAttribute('color', '#3B2000');
    trunk.setAttribute('material', 'roughness: 0.9');
    el.appendChild(trunk);

    // 分枝
    const branches = [
      { pos: [0.3, 3, 0.2], rot: [0, 30, 50], len: 1.5 },
      { pos: [-0.25, 3.2, -0.15], rot: [0, -40, -45], len: 1.2 },
      { pos: [0.1, 2.8, 0.35], rot: [50, 0, 20], len: 1.0 },
    ];
    branches.forEach(b => {
      const br = document.createElement('a-cylinder');
      br.setAttribute('radius', '0.06'); br.setAttribute('height', b.len);
      br.setAttribute('position', `${b.pos[0]} ${b.pos[1]} ${b.pos[2]}`);
      br.setAttribute('rotation', `${b.rot[0]} ${b.rot[1]} ${b.rot[2]}`);
      br.setAttribute('color', '#2B1500');
      el.appendChild(br);
    });

    // 梅花簇（多个小花球）
    const flowerPositions = [
      [0.5, 4.2, 0.3], [-0.4, 4.5, 0.1], [0.2, 4.0, 0.5], [-0.1, 3.8, -0.3],
      [0.6, 3.5, 0.1], [-0.5, 3.8, 0.2], [0.3, 4.3, -0.2], [0, 4.1, 0.4],
    ];
    flowerPositions.forEach((fp, i) => {
      const cluster = document.createElement('a-sphere');
      cluster.setAttribute('radius', '0.25');
      cluster.setAttribute('position', `${fp[0]} ${fp[1]} ${fp[2]}`);
      cluster.setAttribute('color', i % 2 === 0 ? '#FFC0CB' : '#FFB6C1');
      cluster.setAttribute('material', 'roughness: 0.5; emissive: #FFB6C1; emissiveIntensity: 0.06');
      el.appendChild(cluster);

      // 散落小花
      for (let j = 0; j < 3; j++) {
        const flower = document.createElement('a-sphere');
        flower.setAttribute('radius', '0.06');
        flower.setAttribute('position', `${fp[0] + (Math.random()-0.5)*0.4} ${fp[1] + (Math.random()-0.5)*0.4} ${fp[2] + (Math.random()-0.5)*0.4}`);
        flower.setAttribute('color', '#FFE4E1');
        el.appendChild(flower);
      }
    });
  }
});

/**
 * 石凳 - 园林石凳
 */
AFRAME.registerComponent('stone-bench', {
  init: function () {
    const el = this.el;

    // 凳面
    const seat = document.createElement('a-box');
    seat.setAttribute('width', '1.2'); seat.setAttribute('height', '0.1'); seat.setAttribute('depth', '0.4');
    seat.setAttribute('position', '0 0.45 0'); seat.setAttribute('color', '#8B8382');
    seat.setAttribute('material', 'roughness: 0.95');
    el.appendChild(seat);

    // 两条凳腿
    for (let i = 0; i < 2; i++) {
      const leg = document.createElement('a-box');
      leg.setAttribute('width', '0.15'); leg.setAttribute('height', '0.4'); leg.setAttribute('depth', '0.35');
      const x = i === 0 ? -0.5 : 0.5;
      leg.setAttribute('position', `${x} 0.2 0`); leg.setAttribute('color', '#7A7268');
      leg.setAttribute('material', 'roughness: 0.95');
      el.appendChild(leg);
    }
  }
});

/**
 * 风铃 - 悬挂在亭檐下
 */
AFRAME.registerComponent('wind-chimes', {
  init: function () {
    const el = this.el;
    this.time = 0;

    // 悬挂绳
    const cord = document.createElement('a-cylinder');
    cord.setAttribute('radius', '0.008'); cord.setAttribute('height', '0.5');
    cord.setAttribute('position', '0 -0.25 0'); cord.setAttribute('color', '#3B2000');
    el.appendChild(cord);

    // 顶帽
    const cap = document.createElement('a-cylinder');
    cap.setAttribute('radius', '0.1'); cap.setAttribute('height', '0.05');
    cap.setAttribute('position', '0 -0.55 0'); cap.setAttribute('color', '#5C3010');
    el.appendChild(cap);

    // 五根音管
    this.tubes = [];
    const tubeLengths = [0.3, 0.35, 0.4, 0.45, 0.5];
    tubeLengths.forEach((len, i) => {
      const angle = (i / 5) * Math.PI * 2;
      const r = 0.08;
      const tube = document.createElement('a-cylinder');
      tube.setAttribute('radius', '0.015'); tube.setAttribute('height', len);
      tube.setAttribute('position', `${Math.cos(angle) * r} ${-0.6 - len/2} ${Math.sin(angle) * r}`);
      tube.setAttribute('color', '#B8860B');
      tube.setAttribute('material', 'metalness: 0.7; roughness: 0.3');
      el.appendChild(tube);
      this.tubes.push({ el: tube, baseAngle: angle, baseY: -0.6 - len/2 });
    });

    // 风舌（中心下垂物）
    const tongue = document.createElement('a-cylinder');
    tongue.setAttribute('radius', '0.02'); tongue.setAttribute('height', '0.4');
    tongue.setAttribute('position', '0 -0.8 0'); tongue.setAttribute('color', '#DAA520');
    tongue.setAttribute('material', 'metalness: 0.6; roughness: 0.3');
    tongue.setAttribute('class', 'wind-tongue');
    el.appendChild(tongue);
    this.tongue = tongue;
  },
  tick: function (time, delta) {
    this.time += (delta || 16) / 1000;
    const sway = Math.sin(this.time * 1.5) * 2;
    const sway2 = Math.cos(this.time * 1.2) * 1.5;

    if (this.tubes) {
      this.tubes.forEach((t, i) => {
        const swayAmount = Math.sin(this.time * 1.5 + i * 0.5) * 0.02;
        t.el.setAttribute('rotation', `${swayAmount * 20} 0 ${sway * 0.5}`);
      });
    }
    if (this.tongue) {
      this.tongue.setAttribute('rotation', `${sway} 0 ${sway2}`);
    }
  }
});

/**
 * 锦鲤池 - 池塘+游动的锦鲤
 */
AFRAME.registerComponent('koi-pond', {
  schema: {
    radius: { default: 6 },
    fishCount: { default: 5 },
  },
  init: function () {
    const el = this.el;
    this.time = 0;
    this.fish = [];

    // 池水面
    const water = document.createElement('a-circle');
    water.setAttribute('radius', this.data.radius);
    water.setAttribute('rotation', '-90 0 0');
    water.setAttribute('position', '0 0.05 0');
    water.setAttribute('material', 'color: #2F4F6F; metalness: 0.7; roughness: 0.1; opacity: 0.65; transparent: true');
    el.appendChild(water);

    // 池边石圈
    const rim = document.createElement('a-ring');
    rim.setAttribute('radius-inner', this.data.radius - 0.1);
    rim.setAttribute('radius-outer', this.data.radius + 0.3);
    rim.setAttribute('rotation', '-90 0 0');
    rim.setAttribute('position', '0 0.08 0');
    rim.setAttribute('color', '#5A5A5A');
    rim.setAttribute('material', 'roughness: 0.9');
    el.appendChild(rim);

    // 锦鲤
    const colors = ['#FF4500', '#FFD700', '#FFFFFF', '#FF6347', '#FFA500'];
    for (let i = 0; i < this.data.fishCount; i++) {
      const fish = document.createElement('a-entity');
      const body = document.createElement('a-sphere');
      body.setAttribute('radius', '0.12');
      body.setAttribute('scale', '1 0.5 0.4');
      body.setAttribute('color', colors[i % colors.length]);
      body.setAttribute('material', 'metalness: 0.3; roughness: 0.4');
      fish.appendChild(body);

      // 尾鳍
      const tail = document.createElement('a-cone');
      tail.setAttribute('height', '0.15'); tail.setAttribute('radius-bottom', '0.08');
      tail.setAttribute('position', '-0.1 0 0'); tail.setAttribute('rotation', '0 90 0');
      tail.setAttribute('color', colors[i % colors.length]);
      fish.appendChild(tail);

      fish.userData = {
        angle: (i / this.data.fishCount) * Math.PI * 2,
        radius: 1 + Math.random() * (this.data.radius - 2),
        speed: 0.3 + Math.random() * 0.4,
        bobOffset: Math.random() * Math.PI * 2,
      };

      el.appendChild(fish);
      this.fish.push(fish);
    }
  },
  tick: function (time, delta) {
    this.time += (delta || 16) / 1000;
    if (!this.fish) return;
    this.fish.forEach(f => {
      const ud = f.userData;
      ud.angle += ud.speed * (delta || 16) / 1000;
      const x = Math.cos(ud.angle) * ud.radius;
      const z = Math.sin(ud.angle) * ud.radius;
      const y = 0.04 + Math.sin(this.time * 2 + ud.bobOffset) * 0.02;
      f.setAttribute('position', `${x} ${y} ${z}`);
      // 鱼头朝向运动方向
      const rotY = -ud.angle * 180 / Math.PI + 90;
      f.setAttribute('rotation', `0 ${rotY} 0`);
    });
  }
});
