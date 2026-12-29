import {
  PRESET_PHRASES,
  buildWeightedPhrases,
  getDefaultConfig,
  loadConfig,
  saveConfig
} from './shared.js';
import { TypographicMosaicEngine } from './mosaic-engine.js';

const ADMIN_USER = 'dixitdevesh';
const ADMIN_PASS = 'dixitdevesh';
const AUTH_KEY = 'typo_admin_auth_v1';

const loginGate = document.getElementById('loginGate');
const loginForm = document.getElementById('loginForm');
const loginUser = document.getElementById('loginUser');
const loginPass = document.getElementById('loginPass');
const loginErr = document.getElementById('loginErr');
const adminShell = document.getElementById('adminShell');

let previewEngine = null;
let cfg = loadConfig();

function unlockAdmin() {
  loginGate.classList.add('hidden');
  adminShell.style.display = 'block';
  if (!previewEngine) {
    const previewCanvas = document.getElementById('previewCanvas');
    previewEngine = new TypographicMosaicEngine(previewCanvas, { isPreview: true });
    previewEngine.start();
    populateUI();
    previewEngine.loadConfig(cfg);
  }
}

if (sessionStorage.getItem(AUTH_KEY) === '1') {
  unlockAdmin();
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (loginUser.value.trim() === ADMIN_USER && loginPass.value === ADMIN_PASS) {
    sessionStorage.setItem(AUTH_KEY, '1');
    loginErr.textContent = '';
    unlockAdmin();
  } else {
    loginErr.textContent = 'Invalid username or password.';
  }
});

document.getElementById('btnLogout').addEventListener('click', () => {
  sessionStorage.removeItem(AUTH_KEY);
  window.location.reload();
});

// DOM Elements
const dropzone = document.getElementById('dropzone');
const photoInput = document.getElementById('photoInput');
const btnUseSample = document.getElementById('btnUseSample');

const adjPhotoBlend = document.getElementById('adjPhotoBlend');
const engFontSize = document.getElementById('engFontSize');
const adjBrightness = document.getElementById('adjBrightness');
const adjContrast = document.getElementById('adjContrast');
const adjSaturation = document.getElementById('adjSaturation');

const valPhotoBlend = document.getElementById('valPhotoBlend');
const valFontSize = document.getElementById('valFontSize');
const valBrightness = document.getElementById('valBrightness');
const valContrast = document.getElementById('valContrast');
const valSaturation = document.getElementById('valSaturation');

const useSinglePhrase = document.getElementById('useSinglePhrase');
const customSinglePhrase = document.getElementById('customSinglePhrase');
const phrasesEditor = document.getElementById('phrasesEditor');
const hudTitleInput = document.getElementById('hudTitleInput');
const captionsEditor = document.getElementById('captionsEditor');

const engColorMode = document.getElementById('engColorMode');
const engSpotlight = document.getElementById('engSpotlight');
const valSpotlight = document.getElementById('valSpotlight');
const engStartMode = document.getElementById('engStartMode');
const engFireworks = document.getElementById('engFireworks');
const engBokeh = document.getElementById('engBokeh');
const engTooltip = document.getElementById('engTooltip');

const shareBox = document.getElementById('shareBox');
const shareUrlInput = document.getElementById('shareUrlInput');
const btnCopyUrl = document.getElementById('btnCopyUrl');
const btnOpenUrl = document.getElementById('btnOpenUrl');
const toast = document.getElementById('toast');

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function populateUI() {
  adjPhotoBlend.value = cfg.imageAdjustments.photoBlend ?? 28;
  engFontSize.value = cfg.engine.fontSizeMin ?? 7.5;
  adjBrightness.value = cfg.imageAdjustments.brightness ?? 105;
  adjContrast.value = cfg.imageAdjustments.contrast ?? 118;
  adjSaturation.value = cfg.imageAdjustments.saturation ?? 112;

  valPhotoBlend.textContent = `${adjPhotoBlend.value}%`;
  valFontSize.textContent = `${engFontSize.value}px`;
  valBrightness.textContent = `${adjBrightness.value}%`;
  valContrast.textContent = `${adjContrast.value}%`;
  valSaturation.textContent = `${adjSaturation.value}%`;

  document.querySelectorAll('#presetPills .pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === cfg.presetId);
  });

  useSinglePhrase.checked = Boolean(cfg.useSinglePhraseOnly);
  customSinglePhrase.value = cfg.customSinglePhrase || '';
  phrasesEditor.value = (cfg.phrases || []).map((p) => `${p.lang} | ${p.text}`).join('\n');

  hudTitleInput.value = cfg.hudTitle || '';
  captionsEditor.value = (cfg.captions || []).join('\n');

  engColorMode.value = cfg.engine.colorMode;
  engSpotlight.value = cfg.engine.spotlightRadius;
  valSpotlight.textContent = `${cfg.engine.spotlightRadius}px`;
  engStartMode.value = cfg.engine.startMode;
  engFireworks.checked = Boolean(cfg.engine.enableFireworks);
  engBokeh.checked = Boolean(cfg.engine.enableBokeh);
  engTooltip.checked = cfg.engine.enableTooltip !== false;
}

function readUIToConfig() {
  cfg.imageAdjustments = {
    ...cfg.imageAdjustments,
    photoBlend: Number(adjPhotoBlend.value),
    brightness: Number(adjBrightness.value),
    contrast: Number(adjContrast.value),
    saturation: Number(adjSaturation.value)
  };

  cfg.useSinglePhraseOnly = useSinglePhrase.checked;
  cfg.customSinglePhrase = customSinglePhrase.value;

  const parsedPhrases = phrasesEditor.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|');
      if (parts.length >= 2) {
        return { lang: parts[0].trim().toUpperCase(), text: parts.slice(1).join('|').trim() };
      }
      return { lang: 'CUSTOM', text: line };
    });
  if (parsedPhrases.length) cfg.phrases = parsedPhrases;

  cfg.hudTitle = hudTitleInput.value.trim() || 'NEW YEAR 2027 ✨';
  cfg.captions = captionsEditor.value.split('\n').map((l) => l.trim()).filter(Boolean);

  cfg.engine = {
    ...cfg.engine,
    fontSizeMin: Number(engFontSize.value),
    colorMode: engColorMode.value,
    spotlightRadius: Number(engSpotlight.value),
    startMode: engStartMode.value,
    enableFireworks: engFireworks.checked,
    enableBokeh: engBokeh.checked,
    enableTooltip: engTooltip.checked
  };
}

let previewDebounce = null;
function schedulePreview() {
  readUIToConfig();
  clearTimeout(previewDebounce);
  previewDebounce = setTimeout(() => {
    if (previewEngine) previewEngine.loadConfig(cfg);
  }, 140);
}

function handleImageFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, w, h);
      cfg.imageDataUrl = off.toDataURL('image/jpeg', 0.85);
      if (previewEngine) previewEngine.loadConfig(cfg);
      showToast('Photo loaded! Click "Save & Generate Unique Link".');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

dropzone.addEventListener('click', () => photoInput.click());
photoInput.addEventListener('change', (e) => handleImageFile(e.target.files[0]));
dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('dragover');
});
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  handleImageFile(e.dataTransfer.files[0]);
});

btnUseSample.addEventListener('click', () => {
  cfg.imageDataUrl = 'default_portrait.jpg';
  if (previewEngine) previewEngine.loadConfig(cfg);
  showToast('Switched to default portrait.');
});

document.querySelectorAll('#presetPills .pill-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = PRESET_PHRASES[btn.dataset.preset];
    if (!preset) return;
    cfg.presetId = preset.id;
    cfg.hudTitle = preset.hudTitle;
    cfg.captions = [...preset.captions];
    cfg.phrases = buildWeightedPhrases(preset.phrases);
    cfg.useSinglePhraseOnly = false;
    populateUI();
    if (previewEngine) previewEngine.loadConfig(cfg);
    showToast(`Applied "${preset.label}" preset!`);
  });
});

[adjPhotoBlend, engFontSize, adjBrightness, adjContrast, adjSaturation, engSpotlight].forEach((el) => {
  el.addEventListener('input', () => {
    valPhotoBlend.textContent = `${adjPhotoBlend.value}%`;
    valFontSize.textContent = `${engFontSize.value}px`;
    valBrightness.textContent = `${adjBrightness.value}%`;
    valContrast.textContent = `${adjContrast.value}%`;
    valSaturation.textContent = `${adjSaturation.value}%`;
    valSpotlight.textContent = `${engSpotlight.value}px`;
    schedulePreview();
  });
});

[
  useSinglePhrase, customSinglePhrase, phrasesEditor,
  hudTitleInput, captionsEditor, engColorMode,
  engStartMode, engFireworks, engBokeh, engTooltip
].forEach((el) => {
  el.addEventListener('change', schedulePreview);
});

// Save locally + persist to server API & generate unique /<id> URL
document.getElementById('btnSave').addEventListener('click', async () => {
  readUIToConfig();
  saveConfig(cfg);

  try {
    const res = await fetch('/api/portraits', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-user': ADMIN_USER,
        'x-admin-pass': ADMIN_PASS
      },
      body: JSON.stringify(cfg)
    });
    if (res.ok) {
      const data = await res.json();
      const fullUrl = `${window.location.origin}${data.url}`;
      shareUrlInput.value = fullUrl;
      btnOpenUrl.href = data.url;
      shareBox.classList.add('visible');
      showToast(`Saved! Unique link: ${data.url}`);
      return;
    }
  } catch {
    // Fallback if opened without server
  }
  showToast('Saved locally (run server for unique /id links).');
});

btnCopyUrl.addEventListener('click', async () => {
  if (!shareUrlInput.value) return;
  await navigator.clipboard.writeText(shareUrlInput.value);
  showToast('Unique URL copied to clipboard!');
});

document.getElementById('btnReset').addEventListener('click', () => {
  cfg = getDefaultConfig();
  saveConfig(cfg);
  populateUI();
  if (previewEngine) previewEngine.loadConfig(cfg);
  showToast('Reset to defaults.');
});

document.getElementById('btnExportJson').addEventListener('click', () => {
  readUIToConfig();
  const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'typographic-portrait-config.json';
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('importJsonInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const imported = JSON.parse(ev.target.result);
      cfg = { ...getDefaultConfig(), ...imported };
      saveConfig(cfg);
      populateUI();
      if (previewEngine) previewEngine.loadConfig(cfg);
      showToast('Configuration imported!');
    } catch {
      showToast('Invalid JSON file.');
    }
  };
  reader.readAsText(file);
});

document.getElementById('audioInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 3 * 1024 * 1024) {
    showToast('Audio >3MB: replace new_year_2027.mp3 in folder for large files.');
    return;
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    cfg.audioSrc = ev.target.result;
    showToast('Custom audio ready! Click Save & Generate Unique Link.');
  };
  reader.readAsDataURL(file);
});

document.getElementById('btnResetAudio').addEventListener('click', () => {
  cfg.audioSrc = 'new_year_2027.mp3';
  showToast('Restored built-in 2027 anthem!');
});

window.addEventListener('resize', () => {
  if (previewEngine) previewEngine.handleResize();
});
