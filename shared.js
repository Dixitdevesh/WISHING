// Shared configuration, multilingual presets, and state synchronization

export const STORAGE_KEY = 'typo_portrait_config_v1';
export const CHANNEL_NAME = 'typo_portrait_sync';

export const PRESET_PHRASES = {
  new_year: {
    id: 'new_year',
    label: 'Happy New Year ✨',
    hudTitle: 'NEW YEAR 2027 ✨',
    captions: [
      'every word, a different language...',
      '...till the wishes became you.',
      'every glow says "Happy New Year" in another tongue.',
      'wishing you light, love & new beginnings ✨'
    ],
    phrases: [
      { lang: 'ENGLISH', text: 'Happy New Year' },
      { lang: 'HINDI', text: 'नया साल मुबारक' },
      { lang: 'SPANISH', text: 'Feliz Año Nuevo' },
      { lang: 'FRENCH', text: 'Bonne Année' },
      { lang: 'GERMAN', text: 'Frohes Neues Jahr' },
      { lang: 'ITALIAN', text: 'Buon Anno' },
      { lang: 'PORTUGUESE', text: 'Feliz Ano Novo' },
      { lang: 'JAPANESE', text: 'あけましておめでとう' },
      { lang: 'KOREAN', text: '새해 복 많이 받으세요' },
      { lang: 'CHINESE', text: '新年快乐' },
      { lang: 'ARABIC', text: 'سنة جديدة سعيدة' },
      { lang: 'RUSSIAN', text: 'С Новым Годом' },
      { lang: 'GUJARATI', text: 'નૂતન વર્ષાભિનંદન' },
      { lang: 'TELUGU', text: 'నూతన సంవత్సర శుభాకాంక్షలు' },
      { lang: 'TAMIL', text: 'புத்தாண்டு நல்வாழ்த்துக்கள்' },
      { lang: 'BENGALI', text: 'শুভ নববর্ষ' },
      { lang: 'MARATHI', text: 'नवीन वर्षाच्या शुभेच्छा' },
      { lang: 'PUNJABI', text: 'ਨਵਾਂ ਸਾਲ ਮੁਬਾਰਕ' },
      { lang: 'URDU', text: 'نیا سال مبارک' },
      { lang: 'TURKISH', text: 'Mutlu Yıllar' },
      { lang: 'DUTCH', text: 'Gelukkig Nieuwjaar' },
      { lang: 'GREEK', text: 'Καλή Χρονιά' },
      { lang: 'POLISH', text: 'Szczęśliwego Nowego Roku' },
      { lang: 'SWEDISH', text: 'Gott Nytt År' },
      { lang: 'NORWEGIAN', text: 'Godt Nytt År' },
      { lang: 'DANISH', text: 'Godt Nytår' },
      { lang: 'FINNISH', text: 'Hyvää Uutta Vuotta' },
      { lang: 'HEBREW', text: 'שנה טובה' },
      { lang: 'THAI', text: 'สวัสดีปีใหม่' },
      { lang: 'VIETNAMESE', text: 'Chúc Mừng Năm Mới' },
      { lang: 'INDONESIAN', text: 'Selamat Tahun Baru' },
      { lang: 'FILIPINO', text: 'Manigong Bagong Taon' },
      { lang: 'SWAHILI', text: 'Heri ya Mwaka Mpya' },
      { lang: 'PERSIAN', text: 'سال نو مبارک' },
      { lang: 'UKRAINIAN', text: 'З Новим Роком' },
      { lang: 'CZECH', text: 'Šťastný Nový Rok' },
      { lang: 'ROMANIAN', text: 'La Mulți Ani' },
      { lang: 'HUNGARIAN', text: 'Boldog Új Évet' },
      { lang: 'IRISH', text: 'Athbhliain faoi Mhaise' },
      { lang: 'ALBANIAN', text: 'Gëzuar Vitin e Ri' },
      { lang: 'LATIN', text: 'Felix Annus Novus' },
      { lang: 'MALAY', text: 'Selamat Tahun Baru' },
      { lang: 'NEPALI', text: 'नयाँ वर्षको शुभकामना' },
      { lang: 'SINHALA', text: 'සුභ අලුත් අවුරුද්දක්' }
    ]
  },
  love: {
    id: 'love',
    label: 'I Love You ♥',
    hudTitle: 'LOVE LETTER ♥',
    captions: [
      'every word, a different language...',
      '...till the letter became you.',
      'every glow says "I love you" in another language.',
      '6,400 words, one heart ♥'
    ],
    phrases: [
      { lang: 'ENGLISH', text: 'I love you' },
      { lang: 'FRENCH', text: "Je t'aime" },
      { lang: 'SPANISH', text: 'Te quiero' },
      { lang: 'ITALIAN', text: 'Ti amo' },
      { lang: 'GERMAN', text: 'Ich liebe dich' },
      { lang: 'PORTUGUESE', text: 'Eu te amo' },
      { lang: 'HINDI', text: 'मैं तुमसे प्यार करता हूँ' },
      { lang: 'GUJARATI', text: 'હું તને પ્રેમ કરું છું' },
      { lang: 'TELUGU', text: 'నేను నిన్ను ప్రేమిస్తున్నాను' },
      { lang: 'TAMIL', text: 'நான் உன்னை காதலிக்கிறேன்' },
      { lang: 'BENGALI', text: 'আমি তোমাকে ভালোবাসি' },
      { lang: 'MARATHI', text: 'माझं तुझ्यावर प्रेम आहे' },
      { lang: 'URDU', text: 'میں تم سے پیار کرتا ہوں' },
      { lang: 'JAPANESE', text: '愛してる' },
      { lang: 'KOREAN', text: '사랑해' },
      { lang: 'CHINESE', text: '我爱你' },
      { lang: 'ARABIC', text: 'أحبك' },
      { lang: 'RUSSIAN', text: 'Я тебя люблю' },
      { lang: 'TURKISH', text: 'Seni seviyorum' },
      { lang: 'DUTCH', text: 'Ik hou van jou' },
      { lang: 'GREEK', text: "Σ'αγαπώ" },
      { lang: 'HEBREW', text: 'אני אוהב אותך' },
      { lang: 'FILIPINO', text: 'Mahal kita' },
      { lang: 'ALBANIAN', text: 'Të dua' },
      { lang: 'POLISH', text: 'Kocham cię' },
      { lang: 'SWEDISH', text: 'Jag älskar dig' },
      { lang: 'NORWEGIAN', text: 'Jeg elsker deg' },
      { lang: 'FINNISH', text: 'Rakastan sinua' },
      { lang: 'HUNGARIAN', text: 'Szeretlek' },
      { lang: 'VIETNAMESE', text: 'Anh yêu em' },
      { lang: 'THAI', text: 'ฉันรักคุณ' },
      { lang: 'INDONESIAN', text: 'Aku cinta kamu' },
      { lang: 'SWAHILI', text: 'Nakupenda' },
      { lang: 'PERSIAN', text: 'دوستت دارم' },
      { lang: 'IRISH', text: 'Tá grá agam duit' },
      { lang: 'WELSH', text: "Rwy'n dy garu di" },
      { lang: 'LATIN', text: 'Te amo' },
      { lang: 'CZECH', text: 'Miluji tě' },
      { lang: 'ROMANIAN', text: 'Te iubesc' },
      { lang: 'HAWAIIAN', text: 'Aloha au iā ʻoe' }
    ]
  },
  birthday: {
    id: 'birthday',
    label: 'Happy Birthday 🎂',
    hudTitle: 'HAPPY BIRTHDAY 🎂',
    captions: [
      'every wish, a different language...',
      '...all gathered to celebrate you.',
      'wishing you a radiant year ahead 🎂'
    ],
    phrases: [
      { lang: 'ENGLISH', text: 'Happy Birthday' },
      { lang: 'SPANISH', text: 'Feliz Cumpleaños' },
      { lang: 'FRENCH', text: 'Joyeux Anniversaire' },
      { lang: 'GERMAN', text: 'Alles Gute zum Geburtstag' },
      { lang: 'ITALIAN', text: 'Buon Compleanno' },
      { lang: 'PORTUGUESE', text: 'Feliz Aniversário' },
      { lang: 'HINDI', text: 'जन्मदिन मुबारक' },
      { lang: 'GUJARATI', text: 'જન્મદિવસની શુભેच्छा' },
      { lang: 'JAPANESE', text: 'お誕生日おめでとう' },
      { lang: 'KOREAN', text: '생일 축하해' },
      { lang: 'CHINESE', text: '生日快乐' },
      { lang: 'ARABIC', text: 'عيد ميلاد سعيد' },
      { lang: 'RUSSIAN', text: 'С Днём Рождения' },
      { lang: 'TURKISH', text: 'Doğum Günün Kutlu Olsun' },
      { lang: 'DUTCH', text: 'Gefeliciteerd' },
      { lang: 'GREEK', text: 'Χρόνια Πολλά' },
      { lang: 'FILIPINO', text: 'Maligayang Kaarawan' },
      { lang: 'VIETNAMESE', text: 'Chúc Mừng Sinh Nhật' },
      { lang: 'THAI', text: 'สุขสันต์วันเกิด' },
      { lang: 'SWAHILI', text: 'Heri ya Siku ya Kuzaliwa' }
    ]
  }
};

// Generates a rich, high-contrast artistic portrait SVG/Canvas data URL as a built-in default
// so the app looks great immediately before the user uploads their own photo.
export function generateDefaultPortraitDataUrl(variant = 'silhouette_glow') {
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 800;
  const ctx = c.getContext('2d');

  // Deep dark background
  ctx.fillStyle = '#07060b';
  ctx.fillRect(0, 0, c.width, c.height);

  // Warm ambient aura behind subject
  const aura = ctx.createRadialGradient(300, 340, 30, 300, 360, 340);
  if (variant === 'golden_new_year') {
    aura.addColorStop(0, 'rgba(255, 215, 110, 0.55)');
    aura.addColorStop(0.45, 'rgba(255, 120, 60, 0.25)');
    aura.addColorStop(1, 'rgba(7, 6, 11, 0)');
  } else {
    aura.addColorStop(0, 'rgba(255, 170, 200, 0.45)');
    aura.addColorStop(0.5, 'rgba(180, 110, 255, 0.22)');
    aura.addColorStop(1, 'rgba(7, 6, 11, 0)');
  }
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, c.width, c.height);

  // Artistic stylized portrait silhouette + illuminated face features
  // Shoulders / Torso
  const torsoGrad = ctx.createLinearGradient(160, 500, 440, 800);
  torsoGrad.addColorStop(0, '#d8b4a0');
  torsoGrad.addColorStop(0.5, '#7a5a68');
  torsoGrad.addColorStop(1, '#2a1f2d');
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(90, 800);
  ctx.quadraticCurveTo(130, 540, 255, 515);
  ctx.lineTo(345, 515);
  ctx.quadraticCurveTo(470, 540, 510, 800);
  ctx.closePath();
  ctx.fill();

  // Neck
  const neckGrad = ctx.createLinearGradient(260, 430, 340, 540);
  neckGrad.addColorStop(0, '#e8beac');
  neckGrad.addColorStop(1, '#b88878');
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.roundRect(262, 420, 76, 120, 30);
  ctx.fill();

  // Hair back volume
  const hairGrad = ctx.createRadialGradient(300, 300, 60, 300, 320, 220);
  hairGrad.addColorStop(0, '#3a2d36');
  hairGrad.addColorStop(0.7, '#1d161c');
  hairGrad.addColorStop(1, '#0e0b10');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.ellipse(300, 310, 148, 195, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face oval with soft studio lighting
  const faceGrad = ctx.createRadialGradient(285, 290, 20, 300, 315, 130);
  faceGrad.addColorStop(0, '#ffe6d8');
  faceGrad.addColorStop(0.55, '#f0bda8');
  faceGrad.addColorStop(1, '#b07868');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(300, 315, 96, 126, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle cheek blush
  const blushL = ctx.createRadialGradient(252, 342, 4, 252, 342, 32);
  blushL.addColorStop(0, 'rgba(255, 110, 130, 0.45)');
  blushL.addColorStop(1, 'rgba(255, 110, 130, 0)');
  ctx.fillStyle = blushL;
  ctx.fillRect(215, 305, 75, 75);

  const blushR = ctx.createRadialGradient(348, 342, 4, 348, 342, 32);
  blushR.addColorStop(0, 'rgba(255, 110, 130, 0.45)');
  blushR.addColorStop(1, 'rgba(255, 110, 130, 0)');
  ctx.fillStyle = blushR;
  ctx.fillRect(310, 305, 75, 75);

  // Eyes
  const drawEye = (cx, cy) => {
    ctx.fillStyle = '#fff5f0';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2d1c18';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 3, cy - 3, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Brow
    ctx.strokeStyle = '#241816';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 17);
    ctx.quadraticCurveTo(cx, cy - 24, cx + 22, cy - 16);
    ctx.stroke();
  };
  drawEye(260, 298);
  drawEye(340, 298);

  // Nose highlight
  ctx.strokeStyle = 'rgba(255, 240, 230, 0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(300, 302);
  ctx.lineTo(298, 345);
  ctx.stroke();

  // Lips
  ctx.fillStyle = '#d95868';
  ctx.beginPath();
  ctx.moveTo(274, 382);
  ctx.quadraticCurveTo(300, 372, 326, 382);
  ctx.quadraticCurveTo(300, 402, 274, 382);
  ctx.fill();

  // Hair front framing waves
  ctx.fillStyle = '#1b141a';
  ctx.beginPath();
  ctx.moveTo(200, 280);
  ctx.quadraticCurveTo(215, 195, 300, 185);
  ctx.quadraticCurveTo(385, 195, 400, 280);
  ctx.quadraticCurveTo(360, 215, 300, 222);
  ctx.quadraticCurveTo(240, 215, 200, 280);
  ctx.fill();

  // Sparkles around portrait
  const sparkles = [
    [130, 170, 5], [475, 190, 6], [115, 420, 4], [490, 450, 5], [300, 95, 6]
  ];
  for (const [sx, sy, sr] of sparkles) {
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 5);
    sg.addColorStop(0, 'rgba(255, 235, 160, 0.95)');
    sg.addColorStop(1, 'rgba(255, 235, 160, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, sr * 5, 0, Math.PI * 2);
    ctx.fill();
  }

  return c.toDataURL('image/jpeg', 0.9);
}

// Interleave English and Hindi multiple times so they repeat more often than other languages
export function buildWeightedPhrases(phrases) {
  const en = phrases.find((p) => p.lang === 'ENGLISH');
  const hi = phrases.find((p) => p.lang === 'HINDI');
  const others = phrases.filter((p) => p.lang !== 'ENGLISH' && p.lang !== 'HINDI');
  const out = [];
  for (let i = 0; i < others.length; i++) {
    if (i % 3 === 0 && en) out.push({ ...en });
    if (i % 3 === 1 && hi) out.push({ ...hi });
    out.push({ ...others[i] });
  }
  if (en) out.push({ ...en });
  if (hi) out.push({ ...hi });
  return out;
}

export function getDefaultConfig() {
  const preset = PRESET_PHRASES.new_year;
  return {
    presetId: 'new_year',
    hudTitle: preset.hudTitle,
    captions: [...preset.captions],
    phrases: buildWeightedPhrases(preset.phrases),
    customSinglePhrase: 'Happy New Year 2027',
    useSinglePhraseOnly: false,
    imageDataUrl: 'default_portrait.jpg',
    audioSrc: 'new_year_2027.mp3',
    imageAdjustments: {
      brightness: 112,
      contrast: 120,
      saturation: 115,
      bgThreshold: 4,
      photoBlend: 42
    },
    engine: {
      wordCount: 6400,
      fontSizeMin: 6.5,
      fontSizeMax: 9,
      colorMode: 'original', // 'original' | 'gold' | 'rose' | 'aurora'
      spotlightRadius: 110,
      glowIntensity: 0.85,
      enableFireworks: true,
      enableBokeh: true,
      enableTooltip: true,
      startMode: 'gather' // 'gather' | 'portrait' | 'fireworks'
    },
    updatedAt: Date.now()
  };
}

export function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultConfig();
    const parsed = JSON.parse(raw);
    const def = getDefaultConfig();
    return {
      ...def,
      ...parsed,
      imageAdjustments: { ...def.imageAdjustments, ...(parsed.imageAdjustments || {}) },
      engine: { ...def.engine, ...(parsed.engine || {}) }
    };
  } catch {
    return getDefaultConfig();
  }
}

export function saveConfig(cfg) {
  const toSave = { ...cfg, updatedAt: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  try {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage({ type: 'CONFIG_UPDATED', config: toSave });
    bc.close();
  } catch {
    // BroadcastChannel optional
  }
  return toSave;
}
