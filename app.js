/* Clover: static, dependency-free learning packs.
 * UI copy lives in I18N; language-specific reading and TTS settings live in LANGUAGES.
 * Add another UI locale to I18N and call Clover.setLocale(code). No reading conversion
 * is guessed: packs supply reading as plain text (kana, pinyin, pronunciation, ...).
 */
(() => {
  'use strict';
  const I18N = { ko: {
    navigation: '학습 메뉴', modeFilter: '팩 모드 필터', heroEyebrow: 'A LITTLE EVERY DAY', playerEyebrow: 'LISTEN & DISCOVER', carEyebrow: 'JUST LISTEN, THEN SAY IT', reviewEyebrow: 'MAKE IT STICK',
    localBadge: '내 브라우저에 안전하게 저장', lightTheme: '☀ 라이트', darkTheme: '☾ 다크',
    library: '추천 팩 목록', player: '학습 플레이어', car: '차량 음성 모드', review: '복습 큐',
    heroTitle: '좋아하는 한 장면이,\n나의 언어가 되도록.', heroDesc: '노래 한 소절, 마음에 남은 대사 한 줄.\n듣고, 이해하고, 따라 말하며 조금씩 익혀보세요.',
    tagListen: '01 듣고', tagHint: '02 이해하고', tagSpeak: '03 말하기', yourLibrary: 'YOUR LEARNING COLLECTION', recommended: '오늘은 어떤 이야기로 배울까요?',
    export: '↓ JSON 내보내기', import: '↑ JSON 가져오기', all: '전체', song: '노래', dialogue: '영화·드라마', anime: '애니',
    addPack: '나만의 학습 팩 추가하기', yourYoutube: '좋아하는 YouTube 영상으로 시작하세요 ↗', youtubeUrl: 'YouTube URL', title: '팩 제목', mode: '학습 모드', languageCode: '언어 코드', createPack: '새 팩 만들기',
    newPackHelp: 'URL만으로 자막을 추출하지 않습니다. 팩을 만든 뒤 문장 편집기에서 원문·해석·구간을 입력하거나, 완성된 pack.json을 가져오세요.',
    sampleNote: '✳ 샘플 3종은 창작 문장과 기기 TTS로 바로 체험할 수 있어요. 실제 작품의 가사·대사 및 YouTube 영상과 연결되지 않습니다.',
    footerNote: '매일 한 문장, 당신의 속도로.', siteFooter: 'Listen, learn, repeat. · 빌드 없이, 가볍게.',
    startLearning: '학습 시작 ↗', sentenceCount: '{count}문장', level: '초급', ttsSample: '창작 TTS 샘플', youtubePack: 'YouTube 학습 팩',
    songDesc: '잔잔한 쇼와 팝의 정서를 담은 창작 후렴구', dialogueDesc: '포근한 시골의 하루를 그린 창작 일상 대화', animeDesc: '모험과 우정이 담긴 창작 구어체 리액션', customDesc: '좋아하는 영상으로 만드는 나만의 학습',
    choosePack: '학습 팩 선택', videoPlaceholder: '재생 버튼을 눌러 문장 듣기를 시작하세요', previous: '← 이전', next: '다음 →', play: '▶ 구간 재생', pause: 'Ⅱ 일시정지', loop: 'A–B 반복', speed: '재생 속도',
    saveReview: '＋ 복습 큐에 저장', savedReview: '✓ 복습 저장됨', audioOnly: '1단계: 음성만 듣기', hints: '2단계: 핵심 단어·문법 힌트', full: '3단계: 원문·읽기·해석 전체 공개',
    hiddenTitle: '먼저, 소리에 집중해 보세요.', hiddenDesc: '준비가 되면 위의 단계 버튼으로 힌트를 열어보세요.', rawText: '원문', readingGeneric: '읽기 · reading (선택)', translation: '한국어 해석', vocab: '핵심 단어', grammar: '문법 힌트', noHints: '등록된 힌트가 없습니다.',
    readingKana: '읽기 · 후리가나', readingEn: '읽기 · 발음', readingZh: '읽기 · 병음', readingOther: '읽기 · reading',
    editSegments: '문장 추가·편집', editorHelp: '문장 목록에서 선택하면 편집할 수 있어요. 시간은 영상 기준 초 단위입니다. 편집 내용은 이 브라우저에 저장됩니다.',
    startSeconds: '시작 (초)', endSeconds: '종료 (초)', speaker: '화자 (선택)', repeatCount: '차량 모드 반복 횟수 (1–10)', vocabInput: '핵심 단어 JSON · [{"word":"단어","meaning":"뜻"}]', ttsExplanation: '한국어 음성 설명 한 줄 (선택)', saveSegment: '문장 저장', newSegment: '새 문장 입력', deleteSegment: '선택 문장 삭제',
    emptyPack: '아직 문장이 없습니다. 아래 편집기에서 첫 문장을 추가해 주세요.', noPacks: '표시할 팩이 없습니다.',
    ready: '준비됐어요', listening: '듣는 중', explaining: '설명 중', translating: '해석 듣는 중', shadowing: '따라 말하기', complete: '학습 완료', stopped: '잠시 멈춤', startLoop: '▶ 자동 학습 시작', stop: '■ 정지',
    again: '다시', slower: '느리게', meaning: '해석', nextCommand: '다음', saveCommand: '복습 저장', enableVoice: '🎙 음성 명령 켜기', disableVoice: '🎙 음성 명령 끄기',
    carHelp: 'TTS 원문 반복 → 단어·문법 설명 → 해석 → 3초 따라 말하기 → 다음 문장. 출발 전에 설정하세요. 화면 잠금·백그라운드에서는 재생이 중단될 수 있어요.',
    voiceUnsupported: '이 브라우저는 음성 명령을 지원하지 않습니다. 큰 버튼을 사용해 주세요.', voiceOff: '음성 명령이 꺼져 있습니다.', voiceListening: '명령 대기: “다시”, “느리게”, “해석”, “다음”, “복습 저장”', voiceSpeaking: '음성 재생 중 · 따라 말하기 시간에 명령을 듣습니다.', voiceError: '마이크를 사용할 수 없습니다. 권한·네트워크를 확인하거나 버튼을 사용해 주세요.', voiceHeard: '인식: {text}',
    reviewSource: '복습 큐 · {count}문장', progress: '{current} / {total} 문장', listenReviews: '▶ 복습만 듣기', clearReviews: '전체 초기화', remove: '삭제', emptyReview: '아직 저장한 문장이 없어요. 학습 중 마음에 남는 한 문장을 저장해 보세요.',
    confirmClear: '저장한 복습 문장을 모두 삭제할까요?', confirmDelete: '선택한 문장을 팩에서 삭제할까요? 복습에 저장한 사본은 유지됩니다.',
    saved: '저장했습니다.', added: '새 팩을 만들었습니다. 첫 문장을 입력해 주세요.', reviewAdded: '복습 큐에 저장했습니다.', alreadySaved: '이미 복습 큐에 저장된 문장입니다.', imported: '{count}개 팩을 가져왔습니다.', importError: 'JSON을 확인해 주세요: {reason}', storageError: '브라우저 저장 공간을 사용할 수 없습니다. 변경을 적용하지 않았습니다. JSON을 내보내 백업해 주세요.', storageReadError: '저장 데이터를 읽지 못했습니다. 원본 데이터는 덮어쓰지 않습니다.', sampleError: '샘플을 불러오지 못했습니다. HTTP 서버 또는 GitHub Pages에서 열고 새로고침하거나 JSON을 가져와 주세요.',
    invalidUrl: '올바른 YouTube 영상 URL을 입력해 주세요.', invalidTime: '종료 시간은 시작 시간보다 커야 하며, 시간은 0 이상이어야 합니다.', invalidVocab: '단어 목록은 word, meaning 문자열을 가진 JSON 배열이어야 합니다.',
    loadingVideo: 'YouTube 플레이어 연결 중…', videoReady: 'YouTube 연결 완료 · 문장 구간 재생을 시작하세요.', videoFailed: 'YouTube에 연결하지 못했습니다. 네트워크·광고 차단 설정을 확인한 후 다시 재생해 주세요.', videoError: '영상을 재생할 수 없습니다 ({code}). 삭제·연령 제한·임베드 허용 여부를 확인해 주세요.', videoWaiting: '영상이 준비되지 않았습니다. 다시 재생 버튼을 눌러 주세요.',
    rateFallback: '요청한 속도를 지원하지 않아 {rate}x로 재생합니다.', ttsMode: '창작 TTS 샘플 · 영상 구간과 무관하며 TTS는 문장 단위로 반복합니다.', speechUnavailable: '이 브라우저는 음성 합성을 지원하지 않습니다.', speechFailed: '음성을 재생하지 못했습니다. 기기에 해당 언어 음성을 설치하거나 브라우저 설정을 확인해 주세요.', emptySelection: '먼저 학습할 문장을 추가해 주세요.', sentenceLabel: '문장 {number}', youtubeSource: 'YouTube', fileLimit: '파일은 2MB 이하만 가져올 수 있습니다.', reviewLimit: '복습 큐는 최대 1,000문장까지 저장할 수 있습니다.', uiLocaleError: '지원하지 않는 UI 언어입니다.',
  }};
  const LANGUAGES = {
    ja: { voice: 'ja-JP', readingKey: 'readingKana', label: '日本語' },
    en: { voice: 'en-US', readingKey: 'readingEn', label: 'English' },
    zh: { voice: 'zh-CN', readingKey: 'readingZh', label: '中文' },
  };
  let locale = 'ko';
  const t = (key, params = {}) => Object.entries(params).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), I18N[locale][key] ?? I18N.ko[key] ?? key);
  const profile = lang => LANGUAGES[lang.split('-')[0]] || { voice: lang, readingKey: 'readingOther', label: lang.toUpperCase() };
  const $ = id => document.getElementById(id);
  const MODES = ['song', 'dialogue', 'anime'];
  const KEYS = { packs: 'clover.packs.v1', reviews: 'clover.reviews.v1', theme: 'clover.theme.v1' };
  const state = { packs: [], custom: [], reviews: [], selected: '', index: 0, stage: 0, filter: 'all', tab: 'library', editingId: null, reviewMode: false, carIndex: 0, carItems: [], carRate: 1 };
  const unreadable = new Set();
  let toastTimer;
  function toast(message) {
    $('toast').textContent = message; $('toast').hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5500);
  }
  function loadStored(key, fallback) {
    try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
    catch { unreadable.add(key); setTimeout(() => toast(t('storageReadError')), 100); return fallback; }
  }
  function persist(key, value) {
    if (unreadable.has(key)) { toast(t('storageReadError')); return false; }
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { toast(t('storageError')); return false; }
  }
  function el(tag, className, content) {
    const node = document.createElement(tag); if (className) node.className = className;
    if (content !== undefined) node.textContent = content; return node;
  }
  function button(label, handler, className = '') {
    const node = el('button', className, label); node.type = 'button'; node.addEventListener('click', handler); return node;
  }
  function empty(message) { return el('div', 'empty-state', message); }
  function videoId(value) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
      const host = url.hostname.toLowerCase(); let id;
      if (host === 'youtu.be') id = url.pathname.split('/')[1];
      else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'www.youtube-nocookie.com', 'youtube-nocookie.com'].includes(host)) {
        const parts = url.pathname.split('/');
        id = url.pathname === '/watch' ? url.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(parts[1]) ? parts[2] : null;
      }
      return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
    } catch { return null; }
  }
  function textField(obj, key, max = 2000, optional = false) {
    if (optional && obj[key] === undefined) return '';
    if (typeof obj[key] !== 'string' || obj[key].length > max) throw new Error(`${key}: 문자열, 최대 ${max}자`);
    return obj[key];
  }
  function validateVocab(value) {
    if (!Array.isArray(value) || value.length > 100) throw new Error(t('invalidVocab'));
    return value.map(v => ({ word: textField(v, 'word', 200), meaning: textField(v, 'meaning', 500) }));
  }
  function validateSegment(s) {
    if (!s || typeof s !== 'object') throw new Error('segment');
    const id = textField(s, 'id', 100);
    if (!id || !Number.isSafeInteger(s.start_ms) || !Number.isSafeInteger(s.end_ms) || s.start_ms < 0 || s.end_ms <= s.start_ms || s.end_ms > 86400000) throw new Error(t('invalidTime'));
    if (!Number.isInteger(s.car_mode_repeat) || s.car_mode_repeat < 1 || s.car_mode_repeat > 10) throw new Error('car_mode_repeat: 1–10');
    const raw_text = textField(s, 'raw_text'); if (!raw_text.trim()) throw new Error('raw_text');
    return { id, start_ms: s.start_ms, end_ms: s.end_ms, speaker: textField(s, 'speaker', 100, true), raw_text,
      reading: textField(s, 'reading', 2000, true), ko_translation: textField(s, 'ko_translation'), key_vocab: validateVocab(s.key_vocab),
      grammar_note: textField(s, 'grammar_note'), tts_script_ko: textField(s, 'tts_script_ko'), car_mode_repeat: s.car_mode_repeat };
  }
  function validatePack(p) {
    if (!p || typeof p !== 'object') throw new Error('pack');
    const pack_id = textField(p, 'pack_id', 100), lang = textField(p, 'lang', 35), title = textField(p, 'title', 160);
    if (!pack_id || !title.trim() || !/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(lang) || !MODES.includes(p.mode)) throw new Error('pack_id / title / lang / mode');
    const youtube_url = textField(p, 'youtube_url', 2000), source_type = textField(p, 'source_type', 40);
    if (source_type !== 'original_tts' && source_type !== 'youtube') throw new Error('source_type: youtube | original_tts');
    if ((source_type === 'youtube' || youtube_url) && !videoId(youtube_url)) throw new Error(t('invalidUrl'));
    if (!Array.isArray(p.segments) || p.segments.length > 1000) throw new Error('segments: 최대 1000');
    const segments = p.segments.map(validateSegment);
    if (new Set(segments.map(s => s.id)).size !== segments.length) throw new Error('중복 segment id');
    return { pack_id, lang: lang.toLowerCase(), mode: p.mode, source_type, title, youtube_url, level: textField(p, 'level', 50), segments };
  }
  function validatePacks(data) {
    const list = Array.isArray(data) ? data : data && Array.isArray(data.packs) ? data.packs : [data];
    if (list.length > 100) throw new Error('최대 100개 팩');
    const packs = list.map(validatePack);
    if (new Set(packs.map(p => p.pack_id)).size !== packs.length) throw new Error('중복 pack_id');
    return packs;
  }
  const currentPack = () => state.packs.find(p => p.pack_id === state.selected);
  const currentSegment = () => currentPack()?.segments[state.index];
  const reviewKey = (pack, segment) => `${pack.pack_id}\u0000${segment.id}`;
  function isSaved(pack, segment) { return state.reviews.some(r => reviewKey(r.pack, r.segment) === reviewKey(pack, segment)); }
  function commitPack(pack) {
    const custom = [...state.custom.filter(p => p.pack_id !== pack.pack_id), pack];
    if (custom.length > 100) { toast('최대 100개 팩'); return false; }
    if (!persist(KEYS.packs, custom)) return false;
    state.custom = custom;
    const at = state.packs.findIndex(p => p.pack_id === pack.pack_id);
    if (at < 0) state.packs.push(pack); else state.packs[at] = pack;
    return true;
  }
  function saveReview(pack = currentPack(), segment = currentSegment()) {
    if (!pack || !segment) return toast(t('emptySelection'));
    if (isSaved(pack, segment)) return toast(t('alreadySaved'));
    if (state.reviews.length >= 1000) return toast(t('reviewLimit'));
    const reviews = [...state.reviews, { pack: { pack_id: pack.pack_id, lang: pack.lang, title: pack.title }, segment: JSON.parse(JSON.stringify(segment)) }];
    if (!persist(KEYS.reviews, reviews)) return;
    state.reviews = reviews; renderReviews(); updateSaveButton(); toast(t('reviewAdded'));
  }
  function applyCopy() {
    document.documentElement.lang = locale;
    document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach(n => { n.setAttribute('aria-label', t(n.dataset.i18nAria)); });
    updateThemeButton();
    $('new-mode').replaceChildren(...MODES.map(mode => { const o = el('option', '', t(mode)); o.value = mode; return o; }));
  }
  let theme = loadStored(KEYS.theme, 'dark');
  if (!['dark', 'light'].includes(theme)) theme = 'dark';
  document.documentElement.dataset.theme = theme;
  function updateThemeButton() { $('theme-toggle').textContent = t(theme === 'dark' ? 'lightTheme' : 'darkTheme'); }
  $('theme-toggle').addEventListener('click', () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    if (!persist(KEYS.theme, next)) return;
    theme = next; document.documentElement.dataset.theme = theme; updateThemeButton();
  });
  function renderLibrary() {
    $('mode-filters').replaceChildren(...['all', ...MODES].map(mode => {
      const node = button(t(mode), () => { state.filter = mode; renderLibrary(); }, `filter${state.filter === mode ? ' active' : ''}`);
      node.setAttribute('aria-pressed', String(mode === state.filter)); return node;
    }));
    const packs = state.packs.filter(p => state.filter === 'all' || p.mode === state.filter);
    const cards = packs.map((p, i) => {
      const card = el('article', 'pack-card');
      const art = el('div', `pack-art ${p.mode}`); art.setAttribute('aria-hidden', 'true');
      art.append(el('span', 'mode-label', t(p.mode)), el('span', 'art-symbol', { song: '♫', dialogue: '木', anime: '✦' }[p.mode]), el('span', 'art-number', `COLLECTION / ${String(i + 1).padStart(2, '0')}`));
      const body = el('div', 'pack-body');
      body.append(el('p', 'pack-meta', `${profile(p.lang).label} · ${p.level || t('level')}`), el('h3', '', p.title), el('p', 'pack-desc', t(p.source_type === 'original_tts' ? `${p.mode}Desc` : 'customDesc')));
      const bottom = el('div', 'pack-bottom');
      bottom.append(el('span', '', `${t('sentenceCount', {count: p.segments.length})} · ${t(p.source_type === 'original_tts' ? 'ttsSample' : 'youtubeSource')}`), button(t('startLearning'), () => { selectPack(p.pack_id); showTab('player'); }));
      body.append(bottom); card.append(art, body); return card;
    });
    $('pack-grid').replaceChildren(...(cards.length ? cards : [empty(t('noPacks'))]));
    renderPackOptions();
  }
  function renderPackOptions() {
    for (const id of ['player-pack', 'car-pack']) {
      const options = state.packs.map(p => { const o = el('option', '', p.title); o.value = p.pack_id; return o; });
      if (id === 'car-pack' && state.reviewMode) { const o = el('option', '', t('reviewSource', { count: state.reviews.length })); o.value = '__reviews__'; options.unshift(o); }
      $(id).replaceChildren(...options); $(id).value = id === 'car-pack' && state.reviewMode ? '__reviews__' : state.selected;
    }
  }
  function showTab(tab) {
    if (state.tab !== tab) { stopDesk(); stopCar(); disableMic(); }
    state.tab = tab;
    for (const name of ['library', 'player', 'car', 'review']) {
      $(`panel-${name}`).hidden = name !== tab;
      const node = $(`tab-${name}`); node.classList.toggle('active', name === tab);
      if (name === tab) node.setAttribute('aria-current', 'page'); else node.removeAttribute('aria-current');
    }
    if (tab === 'car') prepareCar();
  }
  document.querySelectorAll('[data-tab]').forEach(node => node.addEventListener('click', () => showTab(node.dataset.tab)));
  function selectPack(id) {
    stopDesk(); stopCar(); state.selected = id; state.index = 0; state.stage = 0; state.reviewMode = false; state.carIndex = 0;
    if (ytReady) { player.stopVideo(); $('video-shell').classList.remove('has-video'); }
    renderPackOptions(); renderPlayer(); prepareCar();
  }
  $('player-pack').addEventListener('change', e => selectPack(e.target.value));
  $('car-pack').addEventListener('change', e => { if (e.target.value !== '__reviews__') selectPack(e.target.value); });
  function selectSegment(index) {
    stopDesk(); const pack = currentPack(); if (!pack?.segments.length) return;
    state.index = Math.max(0, Math.min(index, pack.segments.length - 1)); state.stage = 0; renderPlayer();
  }
  function updateSaveButton() {
    const p = currentPack(), s = currentSegment();
    $('save-review').disabled = !s; $('save-review').textContent = t(p && s && isSaved(p, s) ? 'savedReview' : 'saveReview');
  }
  function renderPlayer() {
    const p = currentPack(), s = currentSegment();
    $('lesson-title').textContent = p?.title || t('choosePack');
    $('segment-position').textContent = s ? `SENTENCE ${String(state.index + 1).padStart(2, '0')} / ${String(p.segments.length).padStart(2, '0')}` : 'SENTENCE 00';
    for (const id of ['play-segment', 'pause-segment', 'previous-segment', 'next-segment']) $(id).disabled = !s;
    $('previous-segment').disabled = !s || state.index === 0;
    $('next-segment').disabled = !s || state.index >= p.segments.length - 1;
    updateSaveButton();
    $('video-status').textContent = p?.source_type === 'original_tts' ? t('ttsMode') : '';
    $('reveal-steps').replaceChildren(...['audioOnly', 'hints', 'full'].map((key, stage) => {
      const node = button(t(key), () => { state.stage = stage; renderLesson(); renderStepState(); }, stage === state.stage ? 'active' : '');
      node.disabled = !s; node.dataset.stage = stage; node.setAttribute('aria-pressed', String(stage === state.stage)); return node;
    }));
    $('segment-list').replaceChildren(...(p?.segments.map((segment, i) => {
      const row = button('', () => selectSegment(i), `segment-row${i === state.index ? ' active' : ''}`);
      row.append(el('span', 'number', String(i + 1).padStart(2, '0')), el('span', '', t('sentenceLabel', {number: i + 1})), el('span', 'segment-time', `${(segment.start_ms / 1000).toFixed(2)} – ${(segment.end_ms / 1000).toFixed(2)}s`)); return row;
    }) || []));
    renderLesson(); fillEditor(s);
    if (p && !s) $('segment-editor').open = true;
  }
  function renderStepState() { $('reveal-steps').querySelectorAll('button').forEach(n => { const active = Number(n.dataset.stage) === state.stage; n.classList.toggle('active', active); n.setAttribute('aria-pressed', String(active)); }); }
  function renderLesson() {
    const target = $('lesson-content'), s = currentSegment(); target.replaceChildren();
    if (!s) { target.append(empty(t('emptyPack'))); return; }
    if (!state.stage) {
      const hidden = el('div', 'hidden-lesson'); hidden.append(el('span', '', '♫'), el('p', '', t('hiddenTitle')), el('p', 'small', t('hiddenDesc'))); target.append(hidden); return;
    }
    if (state.stage === 2) {
      target.append(el('p', 'lesson-label', t('rawText')));
      const raw = el('p', 'raw-text', s.raw_text); raw.lang = currentPack().lang; target.append(raw);
      if (s.reading) { target.append(el('p', 'lesson-label', t(profile(currentPack().lang).readingKey))); const reading = el('p', 'reading', s.reading); reading.lang = currentPack().lang; target.append(reading); }
      target.append(el('p', 'lesson-label', t('translation')), el('p', 'translation', s.ko_translation));
    }
    target.append(el('p', 'lesson-label', t('vocab')));
    const vocab = el('div', 'vocab-list');
    vocab.append(...s.key_vocab.map(v => el('span', '', `${v.word} · ${v.meaning}`))); target.append(vocab);
    target.append(el('p', 'lesson-label', t('grammar')), el('p', 'small', s.grammar_note || t('noHints')));
  }
  function fillEditor(s) {
    state.editingId = s?.id || null;
    const f = $('segment-form'); f.reset();
    if (s) {
      for (const key of ['raw_text', 'reading', 'ko_translation', 'speaker', 'grammar_note', 'tts_script_ko', 'car_mode_repeat']) f.elements[key].value = s[key];
      f.elements.start.value = s.start_ms / 1000; f.elements.end.value = s.end_ms / 1000;
      f.elements.key_vocab.value = JSON.stringify(s.key_vocab, null, 2);
    }
    $('delete-segment').disabled = !s;
  }
  $('new-segment').addEventListener('click', () => { fillEditor(null); $('segment-form').elements.raw_text.focus(); });
  $('segment-form').addEventListener('submit', e => {
    e.preventDefault(); const pack = currentPack(); if (!pack) return toast(t('emptySelection'));
    try {
      const f = new FormData(e.target);
      const segment = validateSegment({ id: state.editingId || makeId('seg'), start_ms: Math.round(Number(f.get('start')) * 1000), end_ms: Math.round(Number(f.get('end')) * 1000), raw_text: f.get('raw_text'), reading: f.get('reading'), ko_translation: f.get('ko_translation'), speaker: f.get('speaker'), key_vocab: validateVocab(JSON.parse(f.get('key_vocab'))), grammar_note: f.get('grammar_note'), tts_script_ko: f.get('tts_script_ko'), car_mode_repeat: Number(f.get('car_mode_repeat')) });
      const segments = [...pack.segments]; let index = segments.findIndex(s => s.id === segment.id);
      if (index < 0) { index = segments.length; segments.push(segment); } else segments[index] = segment;
      const updated = validatePack({ ...pack, segments });
      if (!commitPack(updated)) return;
      stopCar(); state.index = index; state.stage = 0; stopDesk(); renderLibrary(); renderPlayer(); toast(t('saved'));
    } catch (err) { toast(t('importError', { reason: err.message })); }
  });
  $('delete-segment').addEventListener('click', () => {
    if (!state.editingId || !confirm(t('confirmDelete'))) return;
    const p = currentPack(), segments = p.segments.filter(s => s.id !== state.editingId);
    if (!commitPack({ ...p, segments })) return;
    stopCar(); stopDesk(); state.index = Math.max(0, Math.min(state.index, segments.length - 1)); state.stage = 0; renderLibrary(); renderPlayer();
  });
  function makeId(prefix) { return `${prefix}-${crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`}`; }
  $('pack-form').addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), id = videoId(f.get('youtube_url'));
    if (!id) return toast(t('invalidUrl'));
    try {
      const pack = validatePack({ pack_id: makeId('pack'), lang: f.get('lang'), mode: f.get('mode'), source_type: 'youtube', title: f.get('title'), youtube_url: `https://www.youtube.com/watch?v=${id}`, level: 'A1', segments: [] });
      if (!commitPack(pack)) return;
      renderLibrary(); selectPack(pack.pack_id); showTab('player'); $('segment-editor').open = true; e.target.reset(); toast(t('added'));
    } catch (err) { toast(err.message); }
  });
  $('export-packs').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.packs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), a = el('a'); a.href = url; a.download = 'pack.json'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('import-packs').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error(t('fileLimit'));
      const packs = validatePacks(JSON.parse(await file.text()));
      const incoming = new Set(packs.map(p => p.pack_id));
      const custom = [...state.custom.filter(p => !incoming.has(p.pack_id)), ...packs];
      if (custom.length > 100) throw new Error('최대 100개 팩');
      if (!persist(KEYS.packs, custom)) return;
      stopCar(); stopDesk(); state.custom = custom; state.packs = [...state.packs.filter(p => !incoming.has(p.pack_id)), ...packs];
      if (packs.length) state.selected = packs[0].pack_id;
      state.index = 0; state.stage = 0; state.reviewMode = false; state.carIndex = 0;
      if (ytReady) { player.stopVideo(); $('video-shell').classList.remove('has-video'); }
      renderLibrary(); renderPlayer(); prepareCar(); toast(t('imported', {count: packs.length}));
    } catch (err) { toast(t('importError', {reason: err.message})); } finally { e.target.value = ''; }
  });
  $('previous-segment').addEventListener('click', () => selectSegment(state.index - 1));
  $('next-segment').addEventListener('click', () => selectSegment(state.index + 1));
  $('save-review').addEventListener('click', () => saveReview());
  // YouTube is loaded only for real video packs. The visible iframe remains usable.
  let player = null, ytReady = false, ytPromise = null, ytCreating = false, ytFailed = false;
  let loadedVideo = '', deskRun = 0, deskActive = false, deskBusy = false, boundaryTimer;
  function loadYouTube() {
    if (ytReady) return Promise.resolve(player);
    if (ytPromise) return ytPromise;
    ytPromise = new Promise((resolve, reject) => {
      let timeout;
      const fail = () => {
        clearTimeout(timeout); ytFailed = true; ytCreating = false; ytReady = false;
        try { player?.destroy(); } catch { /* A half-loaded iframe can fail to destroy. */ }
        player = null; document.querySelector('script[data-youtube-api]')?.remove();
        $('video-shell').replaceChildren(el('div')); $('video-shell').firstChild.id = 'youtube-player';
        ytPromise = null; reject(new Error(t('videoFailed')));
      };
      const create = () => {
        if (ytCreating || ytReady) return;
        ytCreating = true;
        player = new window.YT.Player('youtube-player', {
          width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com',
          playerVars: { playsinline: 1, rel: 0, origin: location.origin },
          events: {
            onReady: () => { clearTimeout(timeout); ytReady = true; ytCreating = false; resolve(player); },
            onError: e => { ytFailed = true; deskActive = false; $('video-status').textContent = t('videoError', {code: e.data}); },
            onStateChange: e => {
              if (e.data === 0 && deskActive) {
                if ($('loop-toggle').checked) { player.seekTo(currentSegment().start_ms / 1000, true); player.playVideo(); }
                else deskActive = false;
              }
            },
            onPlaybackRateChange: e => { $('playback-rate').value = String(e.data); },
          },
        });
      };
      timeout = setTimeout(fail, 15000);
      window.onYouTubeIframeAPIReady = create;
      if (window.YT?.Player) create();
      else {
        const script = el('script'); script.src = 'https://www.youtube.com/iframe_api'; script.dataset.youtubeApi = 'true'; script.onerror = fail; document.head.append(script);
      }
    });
    return ytPromise;
  }
  function setVideoRate(requested = Number($('playback-rate').value)) {
    if (!ytReady) return;
    const rates = player.getAvailablePlaybackRates();
    const actual = rates.length ? rates.reduce((best, rate) => Math.abs(rate - requested) < Math.abs(best - requested) ? rate : best, rates[0]) : 1;
    player.setPlaybackRate(actual);
    if (![...$('playback-rate').options].some(o => Number(o.value) === actual)) {
      const option = el('option', '', `${actual}x`); option.value = actual; $('playback-rate').append(option);
    }
    $('playback-rate').value = String(actual);
    if (actual !== requested) toast(t('rateFallback', {rate: actual}));
  }
  function stopDesk() {
    deskRun++; deskActive = false; clearInterval(boundaryTimer);
    if (ytReady) player.pauseVideo();
    if (!carRunning) cancelAudio();
  }
  $('pause-segment').addEventListener('click', stopDesk);
  $('playback-rate').addEventListener('change', () => { if (currentPack()?.source_type === 'youtube') setVideoRate(); });
  $('play-segment').addEventListener('click', async () => {
    const p = currentPack(), s = currentSegment(); if (!s) return;
    stopCar(); stopDesk(); const run = deskRun; deskActive = true;
    const requestedRate = Number($('playback-rate').value);
    if (p.source_type === 'original_tts') {
      do {
        const success = await speak(s.raw_text, profile(p.lang).voice, Number($('playback-rate').value));
        if (run !== deskRun || !success) break;
      } while (deskActive && $('loop-toggle').checked);
      if (run === deskRun) deskActive = false;
      return;
    }
    if (deskBusy) { deskActive = false; return toast(t('videoWaiting')); }
    deskBusy = true; $('video-status').textContent = t('loadingVideo');
    try {
      await loadYouTube(); if (run !== deskRun) return;
      ytFailed = false; $('video-shell').classList.add('has-video');
      const id = videoId(p.youtube_url);
      if (loadedVideo !== id) {
        loadedVideo = id; player.loadVideoById({videoId: id, startSeconds: s.start_ms / 1000});
      } else { player.seekTo(s.start_ms / 1000, true); player.playVideo(); }
      // loadVideoById resets playbackRate; apply once playback begins.
      let appliedRate = false;
      boundaryTimer = setInterval(() => {
        if (run !== deskRun || !deskActive || !ytReady || ytFailed) { clearInterval(boundaryTimer); return; }
        if (player.getPlayerState() !== 1) return;
        if (!appliedRate) { setVideoRate(requestedRate); appliedRate = true; }
        const time = player.getCurrentTime() * 1000;
        if (time >= s.end_ms || time < s.start_ms - 250) {
          if ($('loop-toggle').checked) { player.seekTo(s.start_ms / 1000, true); player.playVideo(); }
          else { player.pauseVideo(); player.seekTo(s.end_ms / 1000, true); deskActive = false; clearInterval(boundaryTimer); }
        }
      }, 75);
      $('video-status').textContent = t('videoReady');
    } catch (err) { if (run === deskRun) { deskActive = false; $('video-status').textContent = err.message; } }
    finally { deskBusy = false; }
  });
  // Cancellation resolves pending promises before starting a new speech sequence.
  let pendingAudio = null, speaking = false;
  function cancelAudio() {
    if (pendingAudio) pendingAudio(false);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speaking = false;
  }
  function speak(text, lang, rate = 1) {
    if (!text.trim()) return Promise.resolve(true);
    if (!('speechSynthesis' in window)) { toast(t('speechUnavailable')); return Promise.resolve(false); }
    pauseRecognition(); speaking = true;
    return new Promise(resolve => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang; utterance.rate = rate;
      const voices = speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang.toLowerCase() === lang.toLowerCase()) || voices.find(v => v.lang.split('-')[0] === lang.split('-')[0]);
      if (voice) utterance.voice = voice;
      let done = false;
      const finish = success => {
        if (done) return; done = true;
        if (pendingAudio === finish) pendingAudio = null;
        speaking = false; resolve(success);
      };
      pendingAudio = finish;
      utterance.onend = () => finish(true);
      utterance.onerror = e => { finish(false); if (!['interrupted', 'canceled'].includes(e.error)) toast(t('speechFailed')); };
      try { speechSynthesis.speak(utterance); } catch { finish(false); toast(t('speechFailed')); }
    });
  }
  let carRunning = false, carRun = 0, waitTimer, waitResolve;
  function carWait(ms) {
    return new Promise(resolve => { waitResolve = resolve; waitTimer = setTimeout(() => { waitResolve = null; resolve(true); }, ms); });
  }
  function stopCar(status = 'stopped') {
    carRun++; carRunning = false; clearTimeout(waitTimer);
    if (waitResolve) { waitResolve(false); waitResolve = null; }
    cancelAudio(); pauseRecognition();
    document.querySelector('.car-card').classList.remove('running');
    $('car-status').textContent = t(status); $('car-start').disabled = false;
  }
  function prepareCar() {
    state.carItems = state.reviewMode ? [...state.reviews] : (currentPack()?.segments || []).map(segment => ({pack: currentPack(), segment}));
    state.carIndex = Math.max(0, Math.min(state.carIndex, state.carItems.length - 1));
    $('car-source').textContent = state.reviewMode ? t('reviewSource', { count: state.carItems.length }) : currentPack()?.title || t('choosePack');
    $('car-status').textContent = t('ready'); $('car-caption').textContent = '';
    $('car-progress').textContent = t('progress', {current: state.carItems.length ? state.carIndex + 1 : 0, total: state.carItems.length});
    $('car-start').disabled = !state.carItems.length;
    for (const b of $('car-commands').querySelectorAll('button')) b.disabled = !state.carItems.length;
    updateVoiceStatus();
  }
  function carPhase(key, caption = '') { $('car-status').textContent = t(key); $('car-caption').textContent = caption; }
  async function runCar(from = 'start') {
    stopDesk(); stopCar();
    if (!state.carItems.length) prepareCar();
    if (!state.carItems.length) return toast(t('emptySelection'));
    if (!('speechSynthesis' in window)) return toast(t('speechUnavailable'));
    const run = carRun; carRunning = true; $('car-start').disabled = true; document.querySelector('.car-card').classList.add('running');
    let first = true;
    while (carRunning && run === carRun && state.carIndex < state.carItems.length) {
      const {pack, segment} = state.carItems[state.carIndex];
      $('car-progress').textContent = t('progress', { current: state.carIndex + 1, total: state.carItems.length });
      if (!(first && from === 'translation')) {
        carPhase('listening');
        for (let repeat = 0; repeat < segment.car_mode_repeat; repeat++) {
          if (run !== carRun) return;
          const ok = await speak(segment.raw_text, profile(pack.lang).voice, state.carRate);
          if (run !== carRun) return;
          if (!ok) { stopCar(); return; }
        }
        carPhase('explaining', segment.tts_script_ko || segment.grammar_note);
        const ok = await speak(segment.tts_script_ko || segment.grammar_note, 'ko-KR');
        if (run !== carRun) return;
        if (!ok) { stopCar(); return; }
      }
      first = false;
      carPhase('translating', segment.ko_translation);
      const ok = await speak(segment.ko_translation, 'ko-KR');
      if (run !== carRun) return;
      if (!ok) { stopCar(); return; }
      carPhase('shadowing'); resumeRecognition();
      await carWait(3000);
      if (run !== carRun) return;
      pauseRecognition(); state.carIndex++;
    }
    if (run === carRun) { stopCar('complete'); state.carIndex = 0; }
  }
  const commands = [ ['again', '다시'], ['slower', '느리게'], ['meaning', '해석'], ['nextCommand', '다음'], ['saveCommand', '복습 저장'] ];
  function carCommand(command) {
    if (!state.carItems.length) return toast(t('emptySelection'));
    if (command === 'saveCommand') { const item = state.carItems[state.carIndex]; saveReview(item.pack, item.segment); return; }
    if (command === 'nextCommand') {
      if (state.carIndex >= state.carItems.length - 1) { stopCar('complete'); state.carIndex = 0; return; }
      state.carIndex++;
    }
    if (command === 'slower') state.carRate = 0.75;
    void runCar(command === 'meaning' ? 'translation' : 'start');
  }
  function renderCommands() { $('car-commands').replaceChildren(...commands.map(([key]) => button(t(key), () => carCommand(key)))); }
  $('car-start').addEventListener('click', () => { void runCar(); });
  $('car-stop').addEventListener('click', () => { stopCar(); disableMic(); });
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null, micEnabled = false, recognitionActive = false, micTimer;
  function updateVoiceStatus() {
    $('voice-toggle').disabled = !Recognition;
    $('voice-toggle').textContent = t(micEnabled ? 'disableVoice' : 'enableVoice');
    $('voice-status').textContent = t(!Recognition ? 'voiceUnsupported' : micEnabled ? (speaking ? 'voiceSpeaking' : 'voiceListening') : 'voiceOff');
  }
  function pauseRecognition() {
    clearTimeout(micTimer);
    if (recognitionActive) { try { recognition.abort(); } catch { /* Already stopped. */ } }
  }
  function resumeRecognition() {
    if (!micEnabled || recognitionActive || speaking || state.tab !== 'car') return;
    try { recognition.start(); recognitionActive = true; updateVoiceStatus(); }
    catch { /* onend will permit another start when the previous session closes. */ }
  }
  function disableMic() { micEnabled = false; pauseRecognition(); updateVoiceStatus(); }
  $('voice-toggle').addEventListener('click', () => {
    if (!Recognition) return;
    if (micEnabled) { disableMic(); return; }
    if (!recognition) {
      recognition = new Recognition(); recognition.lang = 'ko-KR'; recognition.continuous = true; recognition.interimResults = false;
      recognition.onresult = event => {
        if (!micEnabled || speaking) return;
        const text = event.results[event.resultIndex][0].transcript.trim().replace(/[.!?\s]/g, '');
        const command = commands.find(([, spoken]) => spoken.replaceAll(' ', '') === text);
        $('voice-status').textContent = t('voiceHeard', {text});
        if (command) carCommand(command[0]);
      };
      recognition.onend = () => {
        recognitionActive = false;
        if (micEnabled && !speaking && state.tab === 'car') micTimer = setTimeout(resumeRecognition, 350);
      };
      recognition.onerror = event => {
        recognitionActive = false;
        if (['no-speech', 'aborted'].includes(event.error)) return;
        disableMic(); $('voice-status').textContent = t('voiceError');
      };
    }
    micEnabled = true; updateVoiceStatus(); resumeRecognition();
  });
  function renderReviews() {
    $('review-count').textContent = state.reviews.length;
    $('listen-reviews').disabled = !state.reviews.length; $('clear-reviews').disabled = !state.reviews.length;
    const rows = state.reviews.map((r, index) => {
      const row = el('article', 'review-row'), text = el('div');
      text.append(el('p', 'review-meta', `${r.pack.title} · ${r.pack.lang.toUpperCase()}`), el('p', 'raw-text', r.segment.raw_text), el('p', 'translation', r.segment.ko_translation));
      row.append(text, button(t('remove'), () => {
        const reviews = state.reviews.filter((_, i) => i !== index);
        if (!persist(KEYS.reviews, reviews)) return;
        state.reviews = reviews; if (state.reviewMode) { stopCar(); state.carItems = []; } renderReviews(); updateSaveButton();
      }, 'danger')); return row;
    });
    $('review-list').replaceChildren(...(rows.length ? rows : [empty(t('emptyReview'))]));
  }
  $('clear-reviews').addEventListener('click', () => {
    if (!confirm(t('confirmClear')) || !persist(KEYS.reviews, [])) return;
    state.reviews = []; if (state.reviewMode) { stopCar(); state.carItems = []; } renderReviews(); updateSaveButton();
  });
  $('listen-reviews').addEventListener('click', () => {
    if (!state.reviews.length) return;
    state.reviewMode = true; state.carIndex = 0; renderPackOptions(); showTab('car'); void runCar();
  });
  // Hidden tabs suspend the sequence instead of silently skipping content.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopDesk(); stopCar(); disableMic(); }
  });
  window.addEventListener('pagehide', () => { stopDesk(); stopCar(); disableMic(); });
  window.Clover = Object.freeze({
    setLocale(code) {
      if (!I18N[code]) throw new Error(t('uiLocaleError'));
      locale = code; applyCopy(); renderCommands(); renderLibrary(); renderPlayer(); renderReviews(); prepareCar();
    },
  });
  async function init() {
    applyCopy(); renderCommands();
    let samples = [];
    try {
      const response = await fetch('./data/sample_packs.json');
      if (!response.ok) throw new Error(response.status);
      samples = validatePacks(await response.json());
    } catch { toast(t('sampleError')); }
    try { state.custom = validatePacks(loadStored(KEYS.packs, [])); }
    catch { unreadable.add(KEYS.packs); toast(t('storageReadError')); }
    const merged = new Map(samples.map(p => [p.pack_id, p])); state.custom.forEach(p => merged.set(p.pack_id, p)); state.packs = [...merged.values()];
    try {
      const saved = loadStored(KEYS.reviews, []);
      if (!Array.isArray(saved) || saved.length > 1000) throw new Error('reviews');
      state.reviews = saved.map(r => {
        const pack = { pack_id: textField(r.pack, 'pack_id', 100), title: textField(r.pack, 'title', 160), lang: textField(r.pack, 'lang', 35) };
        if (!/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(pack.lang)) throw new Error('lang');
        return {pack, segment: validateSegment(r.segment)};
      });
    } catch { unreadable.add(KEYS.reviews); toast(t('storageReadError')); }
    state.selected = state.packs[0]?.pack_id || '';
    renderLibrary(); renderPlayer(); renderReviews(); prepareCar();
  }
  void init();
})();
