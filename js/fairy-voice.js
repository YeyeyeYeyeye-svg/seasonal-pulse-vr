/* 节气小仙 · 讲解与语音导引
   Uses the device's built-in Chinese speech voice; no API key or network call required.
*/
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const enabled = () => localStorage.getItem('solar24.speech') !== 'off';
  const autoEnabled = () => localStorage.getItem('solar24.fairy.auto') !== 'off';
  let currentText = '你好呀，我是节气小仙。跟我一起认识二十四节气，再用轻柔的八段锦舒展身体吧！';
  let currentQuestion = '二十四节气一共有多少个？';
  let currentAnswer = '二十四个。春、夏、秋、冬四季各有六个节气。';
  let utterance = null;
  let voices = [];
  let speaking = false;
  let widgetOpen = false;

  const moveLessons = {
    1: {
      title:'两手托天理三焦',
      script:'第一式，两手托天理三焦。小仙邀请你像托起一片春日天空。双脚自然分开，十指轻轻交叉，吸气时慢慢向上托，呼气时从两侧缓缓落下。肩膀记得放松，不要耸肩，也不要憋气。小知识：三焦是传统中医对身体功能活动的一种整体概括，并不是一个单独的器官。动作舒适就好，我们一起慢慢来！',
      short:'十指交叉，吸气上托；呼气落下。肩膀放松，不要憋气。',
      q:'“三焦”是身体里的一个独立器官吗？',
      a:'不是。它是传统中医理论中对身体功能活动和部位关系的整体概括。'
    },
    2: {
      title:'左右开弓似射雕',
      script:'第二式，左右开弓似射雕！想象小仙手里有一张轻轻的弓：一手向旁边推出，另一手像拉弓弦一样收向肩前，左右轮流。目光跟着推出的手走，膝盖微微弯曲，肩膀别紧张。小知识：这个动作借用了古人骑射的姿态，名字里的“射雕”是形象的比喻。来猜猜，为什么要左右都练呢？因为身体两侧都要得到均衡的舒展呀！',
      short:'一手推出、一手拉弦，左右交替；目光跟随推出的手。',
      q:'“左右开弓”为什么要左右交替？',
      a:'让身体两侧都参与动作，练习左右协调与平衡。'
    },
    3: {
      title:'调理脾胃须单举',
      script:'第三式，调理脾胃须单举。小仙要把天地轻轻分开啦！一只手掌心向上托，另一只手掌心向下按，两边方向相反，再慢慢交换。身体保持正直，不要歪向一边。小知识：这式的传统名称强调一升一降、上下对举的动作意象。我们练的是舒展和协调，不需要用力硬撑。',
      short:'一手向上托，一手向下按；身体保持中正，再交换。',
      q:'这一式最明显的动作特点是什么？',
      a:'双手一上一下、方向相反，形成上下对举的舒展。'
    },
    4: {
      title:'五劳七伤往后瞧',
      script:'第四式，五劳七伤往后瞧。先站稳，双肩自然下沉，头部慢慢向左后方转，回到中间，再向右后方转。只转到舒服的位置，不要猛扭脖子哦。小知识：“五劳七伤”是传统文化中描述劳倦与身体不适的一种说法，不是现代医学诊断。今天我们重点练习温和转头和放松肩颈。',
      short:'肩膀下沉，头部缓慢左右转动；只转到舒服的位置。',
      q:'转头时，最需要避免什么？',
      a:'避免突然猛转或强行追求幅度；动作要慢，颈部保持舒适。'
    },
    5: {
      title:'摇头摆尾去心火',
      script:'第五式，摇头摆尾去心火。小仙要变成一条在云边轻轻游动的小龙啦！双脚站稳，膝盖微屈，头和尾椎向相反方向轻柔摆动。初学时幅度小一点，腰膝不舒服就减少下蹲。小知识：“心火”是传统养生语境里的概念，不是身体里真的有火。记住，动作灵活但不勉强。',
      short:'站稳、膝微屈，头与尾椎向相反方向轻柔摆动。',
      q:'“去心火”是把身体里的真实火焰去掉吗？',
      a:'不是。这是传统养生的表达方式，描述身心调和的理念。'
    },
    6: {
      title:'两手攀足固肾腰',
      script:'第六式，两手攀足固肾腰。先向上舒展，再从髋部慢慢向前折叠，双手沿着腿向下滑。小仙提醒你：不用一定碰到脚尖，膝盖可以微微弯曲，腰背不舒服就缩小幅度。小知识：这式重在躯干和腿后侧的温和伸展，千万不要为了做得漂亮而勉强自己。',
      short:'从髋部缓缓前屈，双手沿腿下滑；不必勉强碰脚尖。',
      q:'做前屈时，一定要碰到脚尖才算标准吗？',
      a:'不需要。以舒适为准，可以屈膝、缩小幅度，避免拉扯疼痛。'
    },
    7: {
      title:'攒拳怒目增气力',
      script:'第七式，攒拳怒目增气力！双脚站稳，两手轻轻握拳，慢慢向前推出，再收回。眼神专注有神就好，不用真的凶巴巴，也不要猛力击打。小知识：“攒拳”就是把手指收拢成拳，“怒目”强调精神专注。我们要练出稳稳的力量，而不是比谁出拳更快。',
      short:'轻轻握拳，缓慢推出再收回；眼神专注，肩膀放松。',
      q:'“攒拳”是什么意思？',
      a:'把手指自然收拢成拳；动作要可控，不是用力击打。'
    },
    8: {
      title:'背后七颠百病消',
      script:'第八式，背后七颠百病消，也是八段锦的收势。双脚平行站稳，脚跟轻轻提起，再平稳落下，像小仙轻点庭院石阶。膝盖保持放松，不要用力震地。小知识：传统名称中的“七颠”指反复提踵、轻轻颠动的练习意象；“百病消”是传统修辞，不代表可以治愈疾病。做完后自然站立，慢慢呼吸，我们完成啦！',
      short:'脚跟轻轻提起，再平稳落下；膝盖放松，不要猛震。',
      q:'“七颠”主要描述哪种动作？',
      a:'反复轻轻提起脚跟、再平稳落下的提踵动作。'
    }
  };

  const termFacts = {
    '立春':'立春是春季的第一个节气，表示春天开始，但天气不一定马上变暖。古人会迎春、探春，感受草木萌动。',
    '雨水':'雨水节气后，降水通常逐渐增多。名字提醒我们观察雨水滋养土地，也要留意早春天气变化。',
    '惊蛰':'惊蛰描绘春雷渐起、万物萌动的时节意象。古人用雷声与虫鸣，记录自然从冬藏走向春生。',
    '春分':'春分时太阳直射赤道附近，昼夜长短大致相等。它也是春季中段，适合观察昼夜与季节的平衡。',
    '清明':'清明既是节气，也承载踏青、祭祖等传统文化。此时常见草木青绿、天气清朗的春日景象。',
    '谷雨':'谷雨是春季最后一个节气，名称来自雨水滋养百谷的农事经验，也常与采茶文化相连。',
    '立夏':'立夏标志夏季开始，万物进入生长旺盛的阶段。不过不同地区气温变化并不完全相同。',
    '小满':'小满常用来描述麦类等作物籽粒逐渐饱满、还未完全成熟。古人用“满而未盈”提醒人们留有余地。',
    '芒种':'芒种与有芒作物的收种农事有关，常被概括为“忙种”。它体现了节气与传统农业生活的紧密联系。',
    '夏至':'夏至前后，北半球白昼时间较长。它并不一定是一年最热的一天，最热时段通常还会稍后到来。',
    '小暑':'小暑表示炎热开始增强，但还未到最盛。民间常用荷风、蝉鸣等意象描绘初夏转盛夏的景象。',
    '大暑':'大暑通常处于一年中较热的时段。不同地区会有避暑、饮食调养等地方习俗。',
    '立秋':'立秋表示秋季开始，但不代表马上凉爽。古人观察梧桐、凉风与暑气变化来感受秋意。',
    '处暑':'处暑有暑气渐止的意思，天气逐渐从盛夏转向凉爽，但各地仍可能有高温天气。',
    '白露':'白露得名于清晨露水增多、在光线下显得晶莹。它反映了夜间气温下降后水汽凝结的自然现象。',
    '秋分':'秋分时太阳再次直射赤道附近，昼夜长短大致相等。它是秋季中段，也常与丰收、赏月文化相连。',
    '寒露':'寒露表示气温进一步下降，清晨露水更凉。它提醒人们秋意渐深，注意昼夜温差。',
    '霜降':'霜降意味着天气渐冷、出现霜冻的可能性增加。是否见霜还要看当地气候和地理条件。',
    '立冬':'立冬标志冬季开始，传统文化常用“收藏”来形容万物逐渐进入休养状态。',
    '小雪':'小雪表示降雪的时节条件逐渐出现，但不代表每个地方都会下雪，南北气候差异很大。',
    '大雪':'大雪描述降雪可能增多的时节意象。北方常见积雪，南方则可能只是气温转冷或阴雨。',
    '冬至':'冬至前后，北半球白昼较短、夜晚较长。民间有吃饺子、汤圆等不同地域习俗。',
    '小寒':'小寒表示寒冷进一步增强，常处于一年中较冷的时段。它与大寒共同构成隆冬的节气体验。',
    '大寒':'大寒是二十四节气中的最后一个节气，之后迎来立春。它常被视作岁末寒意最深的时节之一。'
  };

  const termQuiz = {
    '立春':['立春到了，天气一定马上变暖吗？','不一定。立春表示春季开始，气温还会受到地区和冷空气影响。'],
    '雨水':['雨水这个名字主要提醒我们观察什么？','观察降水变化，以及雨水对土地和草木的滋养。'],
    '惊蛰':['惊蛰的自然意象是什么？','春雷渐起、昆虫与草木开始活跃，象征万物萌动。'],
    '春分':['春分时，昼夜有什么特点？','昼夜长短大致相等。'],
    '清明':['清明只是一个节气吗？','它既是节气，也承载踏青、祭祖等传统文化。'],
    '谷雨':['谷雨为什么与农事有关？','春雨滋养百谷，反映了节气与农业生产的关系。'],
    '立夏':['立夏当天全国都会进入炎热天气吗？','不会。立夏是季节节点，各地气候差异很大。'],
    '小满':['小满的“满”代表已经完全成熟吗？','不是，更多指籽粒渐趋饱满、尚未完全成熟。'],
    '芒种':['芒种与什么传统生活有关？','与有芒作物的收种农事有关。'],
    '夏至':['夏至一定是一年最热的一天吗？','不是。它通常是白昼较长的一天，最热时段常在之后。'],
    '小暑':['小暑表示暑热已经达到顶峰吗？','不是，它表示暑热开始增强，还未到最盛。'],
    '大暑':['大暑通常有什么气候特点？','通常处在一年中较热的时段，但各地体感不同。'],
    '立秋':['立秋当天就会立刻凉快吗？','不一定。立秋是秋季节点，之后仍可能有高温天气。'],
    '处暑':['处暑的“处”有什么意思？','有暑气渐止、暑热逐渐退去的意思。'],
    '白露':['白露名字来自什么自然现象？','夜间降温后水汽凝结，清晨可见晶莹露珠。'],
    '秋分':['秋分时昼夜有什么特点？','昼夜长短大致相等。'],
    '寒露':['寒露说明露水有什么变化？','露水更凉，反映气温进一步下降。'],
    '霜降':['霜降当天每个地方都会下霜吗？','不会。是否出现霜冻取决于当地气候条件。'],
    '立冬':['立冬在传统文化里常用什么词概括？','“收藏”，指万物渐入休养、收敛的时节意象。'],
    '小雪':['小雪时节所有地区都会下雪吗？','不会。南北方气候差异很大。'],
    '大雪':['大雪这个节气一定会有大雪吗？','不一定。它描述时节与物候趋势，不是天气预报。'],
    '冬至':['冬至前后北半球昼夜如何变化？','白昼较短、夜晚较长。'],
    '小寒':['小寒和大寒哪个更接近隆冬寒冷时段？','两者都在隆冬，小寒之后通常还有大寒。'],
    '大寒':['大寒之后接下来是什么节气？','立春，二十四节气由此进入新一轮。']
  };

  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    voices = speechSynthesis.getVoices() || [];
    const chinese = voices.filter(v => /^zh/i.test(v.lang || ''));
    return chinese.find(v => /xiaoxiao|tingting|huihui|meijia|female|女声|女/i.test(v.name))
      || chinese.find(v => /mandarin|普通话|中文/i.test(v.name))
      || chinese[0] || null;
  }

  function updateStatus(text) {
    const el = $('fairy-voice-status');
    if (el) el.textContent = text;
  }

  function render() {
    const line = $('fairy-voice-line');
    const q = $('fairy-quiz-question');
    const answer = $('fairy-quiz-answer');
    if (line) line.textContent = currentText;
    if (q) q.textContent = currentQuestion;
    if (answer) { answer.textContent = currentAnswer; answer.hidden = true; }
    const auto = $('fairy-auto');
    if (auto) auto.textContent = '自动讲解：' + (autoEnabled() ? '开' : '关');
    window.dispatchEvent(new Event('fairyvoicechange'));
  }

  function say(text, force=false) {
    currentText = text || currentText;
    render();
    if (!enabled() || (!force && !autoEnabled())) {
      updateStatus(enabled() ? '自动讲解已关闭' : '语音已关闭');
      return false;
    }
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      updateStatus('当前设备没有可用的中文语音，请查看文字讲解');
      return false;
    }
    try {
      speechSynthesis.cancel();
      utterance = new SpeechSynthesisUtterance(currentText);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.93;
      utterance.pitch = 1.28;
      utterance.volume = 0.96;
      const voice = pickVoice();
      if (voice) utterance.voice = voice;
      utterance.onstart = () => { speaking = true; window.AudioExperience?.setNarration?.(true); updateStatus('小仙正在讲解…'); };
      utterance.onend = () => { speaking = false; window.AudioExperience?.setNarration?.(false); updateStatus('讲解完成，点我可以再听一次'); };
      utterance.onerror = () => { speaking = false; window.AudioExperience?.setNarration?.(false); updateStatus('语音播放受设备限制，可阅读下方字幕'); };
      speechSynthesis.speak(utterance);
      return true;
    } catch (e) {
      updateStatus('语音暂不可用，请阅读文字讲解');
      return false;
    }
  }

  function showTerm(name, options={}) {
    const terms = window.SOLAR_TERMS || [];
    const term = terms.find(t => t.name === name) || terms[0];
    if (!term) return;
    const fact = termFacts[term.name] || term.desc || '';
    const quiz = termQuiz[term.name] || ['这个节气属于哪个季节？', term.season || ''];
    currentQuestion = quiz[0]; currentAnswer = quiz[1];
    const text = `你好呀，我是节气小仙！现在来到${term.name}。${term.desc}。${fact}跟我一起观察身边的风、花、雨、雪，发现四时变化的小秘密吧！`;
    expand();
    say(text, !!options.force);
  }

  function showMovement(id, termName, options={}) {
    const m = moveLessons[Number(id)] || moveLessons[1];
    const term = termName || sessionStorage.getItem('selectedTerm') || '立春';
    currentQuestion = m.q; currentAnswer = m.a;
    expand();
    say(`现在是${term}时节。${m.script}`, !!options.force);
  }

  function showHome(options={}) {
    currentQuestion = '二十四节气一共有多少个？';
    currentAnswer = '二十四个。春、夏、秋、冬四季各有六个节气。';
    expand();
    say('你好呀！我是住在四时花园里的节气小仙。这里有二十四节气的自然故事，也有八段锦的舒展练习。你可以先挑选一个节气，再跟我一起观察物候、学习动作。准备好了吗？', !!options.force);
  }

  function showPlan(plan, options={}) {
    const term = plan?.termName || sessionStorage.getItem('selectedTerm') || '立春';
    const text = plan?.coachScript || `欢迎来到${term}。我们会把节气的自然节律，变成轻柔的动作练习。`;
    const quiz = termQuiz[term] || ['二十四节气一共有多少个？','二十四个。'];
    currentQuestion = quiz[0]; currentAnswer = quiz[1];
    expand();
    say(text, !!options.force);
  }

  function showClosing() {
    currentQuestion = '八段锦练习结束后，最重要的是什么？';
    currentAnswer = '自然站立，平稳呼吸，感受身体状态；不追求次数和幅度。';
    expand();
    say('今天的练习到这里啦！你已经和我一起走过八式。请自然站立，轻轻活动双手，感受呼吸慢慢平稳。记住，八段锦贵在持之以恒、量力而行。下次我们再跟着二十四节气，发现四时的新故事！');
  }

  function showGuideMovement(id, options={}) {
    const m = moveLessons[Number(id)] || moveLessons[1];
    currentQuestion = m.q; currentAnswer = m.a;
    expand();
    say(`${m.title}。${m.script}`, !!options.force);
  }

  function stop() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    window.AudioExperience?.setNarration?.(false);
    speaking = false;
    updateStatus('讲解已暂停');
  }

  function expand() {
    // Keep the training HUD clear; voice continues while the compact fairy button stays visible.
    // The learner can open the transcript manually at any time.
    if (document.body.classList.contains('training') && !widgetOpen) return;
    widgetOpen = true;
    const panel = $('fairy-voice-panel');
    if (panel) panel.hidden = false;
    const toggle = $('fairy-widget-toggle');
    if (toggle) toggle.setAttribute('aria-expanded','true');
  }

  function collapse() {
    widgetOpen = false;
    const panel = $('fairy-voice-panel');
    if (panel) panel.hidden = true;
    const toggle = $('fairy-widget-toggle');
    if (toggle) toggle.setAttribute('aria-expanded','false');
  }

  function mount() {
    if ($('fairy-voice-widget')) return;
    const root = document.createElement('aside');
    root.id = 'fairy-voice-widget';
    root.innerHTML = `
      <button id="fairy-widget-toggle" type="button" aria-expanded="false" aria-controls="fairy-voice-panel">
        <img src="assets/girl-front.png" alt="" /><span>小仙讲解</span><b>⌃</b>
      </button>
      <section id="fairy-voice-panel" hidden>
        <header><strong>节气小仙 · 讲解时间</strong><button id="fairy-widget-close" type="button" aria-label="收起">×</button></header>
        <p id="fairy-voice-line"></p>
        <div class="fairy-quiz"><span>✿ 小仙考考你</span><p id="fairy-quiz-question"></p><button id="fairy-reveal" type="button">揭晓答案</button><p id="fairy-quiz-answer" hidden></p></div>
        <div class="fairy-controls">
          <button id="fairy-play" type="button">▶ 听小仙讲解</button>
          <button id="fairy-stop" type="button">Ⅱ 暂停</button>
          <button id="fairy-auto" type="button">自动讲解：开</button>
        </div>
        <small id="fairy-voice-status" aria-live="polite">中文配音 · 可随时重听</small>
      </section>`;
    document.body.append(root);
    $('fairy-widget-toggle').addEventListener('click', () => widgetOpen ? collapse() : expand());
    $('fairy-widget-close').addEventListener('click', collapse);
    $('fairy-play').addEventListener('click', () => say(currentText, true));
    $('fairy-stop').addEventListener('click', stop);
    $('fairy-auto').addEventListener('click', () => {
      localStorage.setItem('solar24.fairy.auto', autoEnabled() ? 'off' : 'on');
      render();
    });
    $('fairy-reveal').addEventListener('click', () => {
      $('fairy-quiz-answer').hidden = !$('fairy-quiz-answer').hidden;
      $('fairy-reveal').textContent = $('fairy-quiz-answer').hidden ? '揭晓答案' : '收起答案';
    });
    const page = location.pathname.split('/').pop();
    if (page === 'home.html' || page === '' || page === 'index.html') {
      currentText = '你好呀！我是住在四时花园里的节气小仙。跟我一起认识二十四节气，学习八段锦吧！';
    } else if (page === 'solar-term-select.html') {
      const term = sessionStorage.getItem('selectedTerm') || '立春';
      const selected = (window.SOLAR_TERMS || []).find(t => t.name === term) || (window.SOLAR_TERMS || [])[0];
      const fact = termFacts[term] || selected?.desc || '';
      const quiz = termQuiz[term] || ['二十四节气一共有多少个？','二十四个，四季各六个。'];
      currentText = `你好呀，我是节气小仙！现在来到${term}。${selected?.desc || ''}。${fact}点选转盘上的其他节气，还能发现更多四时小秘密。`;
      currentQuestion = quiz[0]; currentAnswer = quiz[1];
    } else if (page === 'index.html') {
      const m = moveLessons[1];
      currentText = `欢迎来到${sessionStorage.getItem('selectedTerm') || '立春'}的庭院跟练。${m.short}`;
      currentQuestion = m.q; currentAnswer = m.a;
    } else {
      currentText = '你好呀，我是节气小仙。选一个节气或动作，我来为你讲解其中的小知识。';
    }
    render();
    if ('speechSynthesis' in window) {
      voices = speechSynthesis.getVoices() || [];
      speechSynthesis.onvoiceschanged = () => { voices = speechSynthesis.getVoices() || []; };
    }
  }

  window.FairyVoice = {
    say, stop, showHome, showTerm, showMovement, showPlan, showClosing, showGuideMovement,
    get currentText(){ return currentText; },
    shortText(){ return currentText.length > 24 ? currentText.slice(0,24)+'…' : currentText; },
    isSpeaking(){ return speaking; },
    isAutoEnabled: autoEnabled
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();