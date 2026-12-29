import { generateDefaultPortraitDataUrl } from './shared.js';

export class TypographicMosaicEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.isPreview = Boolean(options.isPreview);
    this.onHoverWord = options.onHoverWord || null;
    this.onZoomChange = options.onZoomChange || null;
    this.onModeChange = options.onModeChange || null;

    this.config = null;
    this.particles = [];
    this.gatherParticles = [];
    this.spatialGrid = new Map();
    this.gridSize = 42;

    // High-resolution offscreen buffer so zoomed-in sentences stay razor-sharp
    this.portraitBuffer = document.createElement('canvas');
    this.bufferScale = 3;
    this.spriteCache = new Map();

    this.bokehOrbs = [];
    this.fireworks = [];
    this.ripples = [];
    this.floatingWish = null;

    // Camera / Zoom & Pan
    this.zoom = 1;
    this.targetZoom = 1;
    this.panX = 0;
    this.targetPanX = 0;
    this.panY = 0;
    this.targetPanY = 0;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;

    // Pinch-to-zoom state for mobile
    this.activePointers = new Map();
    this.lastPinchDist = 0;

    this.mouseX = -9999;
    this.mouseY = -9999;
    this.pointerActive = false;

    this.mode = 'gather';
    this.gatherProgress = 0;
    this.time = 0;
    this.rafId = null;

    this.beatEnergy = 0;
    this.analyser = null;
    this.freqData = null;

    this.portraitRect = { x: 0, y: 0, w: 400, h: 533 };
    this._bindEvents();
  }

  attachAudioAnalyser(analyser) {
    this.analyser = analyser;
    this.freqData = new Uint8Array(analyser.frequencyBinCount);
  }

  _bindEvents() {
    if (this.isPreview) return;

    this.canvas.addEventListener('pointerdown', (e) => {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activePointers.size === 1) {
        this.isDragging = true;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this._downTime = performance.now();
        this._downX = e.clientX;
        this._downY = e.clientY;
      } else if (this.activePointers.size === 2) {
        this.isDragging = false;
        const pts = Array.from(this.activePointers.values());
        this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;
      this.pointerActive = true;

      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // 2-finger pinch zoom on mobile
      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist > 0) {
          const factor = dist / this.lastPinchDist;
          const midX = (pts[0].x + pts[1].x) / 2 - rect.left - rect.width / 2;
          const midY = (pts[0].y + pts[1].y) / 2 - rect.top - rect.height / 2;
          this._applyZoomAt(this.targetZoom * factor, midX, midY);
        }
        this.lastPinchDist = dist;
        return;
      }

      if (this.isDragging && this.activePointers.size <= 1) {
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.targetPanX += dx;
        this.targetPanY += dy;
      }
    });

    const endPointer = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) this.lastPinchDist = 0;
      if (!this.isDragging) return;
      this.isDragging = false;
      const moved = Math.hypot(e.clientX - this._downX, e.clientY - this._downY);
      const elapsed = performance.now() - this._downTime;
      if (moved < 8 && elapsed < 320 && e.target === this.canvas) {
        const rect = this.canvas.getBoundingClientRect();
        this.triggerClickEffect(e.clientX - rect.left, e.clientY - rect.top);
      }
    };

    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);

    this.canvas.addEventListener('pointerleave', () => {
      this.pointerActive = false;
      if (this.onHoverWord) this.onHoverWord(null, 0, 0);
    });

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 0.85;
      const rect = this.canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left - rect.width / 2;
      const cy = e.clientY - rect.top - rect.height / 2;
      this._applyZoomAt(this.targetZoom * factor, cx, cy);
    }, { passive: false });

    this.canvas.addEventListener('dblclick', () => this.resetCamera());
  }

  _applyZoomAt(rawNextZoom, cx, cy) {
    const nextZoom = Math.min(10, Math.max(1, rawNextZoom));
    if (nextZoom === this.targetZoom) return;
    const scaleChange = nextZoom / this.targetZoom;
    this.targetPanX = cx - (cx - this.targetPanX) * scaleChange;
    this.targetPanY = cy - (cy - this.targetPanY) * scaleChange;
    this.targetZoom = nextZoom;
    if (this.targetZoom <= 1.03) {
      this.targetZoom = 1;
      this.targetPanX = 0;
      this.targetPanY = 0;
    }
    if (this.onZoomChange) this.onZoomChange(this.targetZoom);
  }

  resetCamera() {
    this.targetZoom = 1;
    this.targetPanX = 0;
    this.targetPanY = 0;
    if (this.onZoomChange) this.onZoomChange(1);
  }

  setZoom(z) {
    this.targetZoom = Math.min(10, Math.max(1, z));
    if (this.targetZoom === 1) {
      this.targetPanX = 0;
      this.targetPanY = 0;
    }
    if (this.onZoomChange) this.onZoomChange(this.targetZoom);
  }

  setMode(mode) {
    this.mode = mode;
    this.gatherProgress = mode === 'gather' ? 0 : 1;
    if (mode === 'fireworks') this._spawnFirework();
    if (this.onModeChange) this.onModeChange(mode);
  }

  replayGather() {
    this.setMode('gather');
  }

  triggerClickEffect(screenX, screenY) {
    const world = this.screenToWorld(screenX, screenY);
    this.ripples.push({
      x: world.x,
      y: world.y,
      radius: 0,
      maxRadius: 220,
      alpha: 1
    });
    if (this.config?.engine?.enableFireworks) {
      this._spawnFirework(screenX, screenY);
    }
  }

  triggerWishRipple(text) {
    if (!text) return;
    this.floatingWish = { text, alpha: 1, yOffset: 0 };
    this.ripples.push({
      x: this.portraitRect.x + this.portraitRect.w / 2,
      y: this.portraitRect.y + this.portraitRect.h / 2,
      radius: 0,
      maxRadius: Math.max(this.portraitRect.w, this.portraitRect.h) * 0.8,
      alpha: 1
    });
    if (this.config?.engine?.enableFireworks) {
      this._spawnFirework();
      this._spawnFirework();
    }
  }

  async loadConfig(config) {
    this.config = config;
    const src = config.imageDataUrl || generateDefaultPortraitDataUrl('golden_new_year');
    let img;
    try {
      img = await this._loadImage(src);
    } catch {
      img = await this._loadImage(generateDefaultPortraitDataUrl('golden_new_year'));
    }
    this._resizeCanvas();
    this._buildCrispWordPortrait(img);
    this._buildSpriteCache();
    this._buildBokeh();

    if (!this.isPreview && config.engine?.startMode) {
      this.setMode(config.engine.startMode);
    } else {
      this.gatherProgress = 1;
    }
  }

  _loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  _resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(100, rect.width);
    const h = Math.max(100, rect.height);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.viewW = w;
    this.viewH = h;
  }

  // Pixel-accurate source-in text masking + subtle real photo blend:
  // Every single letter gets the exact pixel RGB of the photo underneath it,
  // so the photo is 100% clear & real AND every word is crisp & readable on zoom!
  _buildCrispWordPortrait(img) {
    const { viewW, viewH } = this;
    const isMobile = viewW < 640;
    const padX = this.isPreview ? 6 : (isMobile ? 12 : 48);
    const padY = this.isPreview ? 6 : (isMobile ? 76 : 68);
    const availW = Math.max(120, viewW - padX * 2);
    const availH = Math.max(160, viewH - padY * 2);

    const imgAspect = img.width / img.height;
    let drawW = availW;
    let drawH = drawW / imgAspect;
    if (drawH > availH) {
      drawH = availH;
      drawW = drawH * imgAspect;
    }

    const offsetX = (viewW - drawW) / 2;
    const offsetY = (viewH - drawH) / 2;
    this.portraitRect = { x: offsetX, y: offsetY, w: drawW, h: drawH };

    let pool = this.config.phrases && this.config.phrases.length
      ? this.config.phrases
      : [{ lang: 'ENGLISH', text: 'Happy New Year' }];

    if (this.config.useSinglePhraseOnly && this.config.customSinglePhrase?.trim()) {
      pool = [{ lang: 'CUSTOM', text: this.config.customSinglePhrase.trim() }];
    }

    const adj = this.config.imageAdjustments || {};
    const brightness = adj.brightness ?? 112;
    const contrast = adj.contrast ?? 120;
    const saturation = adj.saturation ?? 115;
    const photoBlend = (adj.photoBlend ?? 42) / 100;
    const colorMode = this.config.engine?.colorMode || 'original';

    // High-res buffer (3x on main view, 1.5x on preview) so zoomed-in sentences are crisp!
    const scale = this.isPreview ? 1.5 : Math.min(3, Math.max(2, 2000 / Math.max(drawW, drawH)));
    this.bufferScale = scale;
    const bufW = Math.round(drawW * scale);
    const bufH = Math.round(drawH * scale);

    this.portraitBuffer.width = bufW;
    this.portraitBuffer.height = bufH;
    const bctx = this.portraitBuffer.getContext('2d');
    bctx.clearRect(0, 0, bufW, bufH);

    // 1. Prepare enhanced photo layer
    const photoCanvas = document.createElement('canvas');
    photoCanvas.width = bufW;
    photoCanvas.height = bufH;
    const pctx = photoCanvas.getContext('2d');
    pctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    pctx.drawImage(img, 0, 0, bufW, bufH);

    // Optional color tint for Gold / Rose / Aurora modes
    if (colorMode !== 'original') {
      pctx.globalCompositeOperation = 'color';
      pctx.fillStyle = colorMode === 'gold' ? '#ffb84d' : colorMode === 'rose' ? '#ff5c93' : '#4deeea';
      pctx.fillRect(0, 0, bufW, bufH);
      pctx.globalCompositeOperation = 'source-over';
    }

    // 2. Draw dense typographic sentences onto textLayer in pure white
    const textLayer = document.createElement('canvas');
    textLayer.width = bufW;
    textLayer.height = bufH;
    const tctx = textLayer.getContext('2d');

    const baseFont = this.isPreview ? 6.5 : Math.max(5.5, Math.min(11, this.config.engine?.fontSizeMin || 6.5));
    const fontSize = baseFont * scale;
    const lineHeight = fontSize * 1.15;

    tctx.font = `700 ${fontSize.toFixed(1)}px "Segoe UI", system-ui, sans-serif`;
    tctx.textAlign = 'left';
    tctx.textBaseline = 'middle';
    tctx.fillStyle = '#ffffff';

    const particles = [];
    this.spatialGrid.clear();

    // Shuffle starting index per row so phrases never align in vertical stripes
    let row = 0;
    for (let by = lineHeight * 0.5; by < bufH - lineHeight * 0.2; by += lineHeight) {
      let wordIdx = (row * 7) % pool.length;
      let bx = -((row * 37) % 90) * scale * 0.4;
      row++;

      while (bx < bufW) {
        const item = pool[wordIdx % pool.length];
        wordIdx++;
        const phrase = item.text;
        const wWidth = tctx.measureText(phrase).width;
        tctx.fillText(phrase, bx, by);

        // Register particle in view coordinates for LENS tooltip & GATHER
        const wx = offsetX + (bx + wWidth * 0.5) / scale;
        const wy = offsetY + by / scale;
        if (wx >= offsetX && wx <= offsetX + drawW) {
          // Start each word a little to the LEFT of its own final position, so the whole
          // wall of languages sweeps left-to-right across the portrait instead of piling
          // up at the left edge. Words on the right enter early, words on the left enter
          // off-screen — the portrait assembles as a flowing wave.
          const travel = viewW * (0.34 + Math.random() * 0.56);
          const p = {
            tx: wx,
            ty: wy,
            sx: wx - travel,
            sy: wy + (Math.random() - 0.5) * 16,
            speedMult: 0.85 + Math.random() * 0.45,
            size: baseFont,
            phrase,
            lang: item.lang
          };
          particles.push(p);

          const gx = Math.floor(wx / this.gridSize);
          const gy = Math.floor(wy / this.gridSize);
          const key = `${gx},${gy}`;
          let cell = this.spatialGrid.get(key);
          if (!cell) {
            cell = [];
            this.spatialGrid.set(key, cell);
          }
          cell.push(p);
        }

        bx += wWidth + 4.5 * scale;
      }
    }

    // 3. Color every letter with exact pixel-level RGB from the enhanced photo!
    tctx.globalCompositeOperation = 'source-in';
    tctx.drawImage(photoCanvas, 0, 0);

    // 4. Composite onto portraitBuffer:
    //    - Real photo underlayer at photoBlend (makes face/eyes/glasses 100% clear)
    //    - Brightened pixel-colored word layer on top (makes words pop!)
    if (photoBlend > 0) {
      bctx.globalAlpha = photoBlend;
      bctx.drawImage(photoCanvas, 0, 0);
    }
    bctx.globalAlpha = 1;
    bctx.filter = 'brightness(118%) contrast(108%)';
    bctx.drawImage(textLayer, 0, 0);
    bctx.filter = 'none';

    this.particles = particles;
    const step = Math.max(1, Math.floor(particles.length / 800));
    this.gatherParticles = particles.filter((_, i) => i % step === 0);
  }

  _buildSpriteCache() {
    this.spriteCache.clear();
    const seen = new Set();
    for (const p of this.gatherParticles) {
      if (seen.has(p.phrase)) continue;
      seen.add(p.phrase);
      const c = document.createElement('canvas');
      const sctx = c.getContext('2d');
      const fontSize = 22;
      sctx.font = `600 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
      const metrics = sctx.measureText(p.phrase);
      c.width = Math.ceil(metrics.width + 16);
      c.height = 36;
      sctx.font = `600 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillStyle = '#ffd27d';
      sctx.fillText(p.phrase, c.width / 2, c.height / 2);
      this.spriteCache.set(p.phrase, c);
    }
  }

  _buildBokeh() {
    this.bokehOrbs = Array.from({ length: 22 }, () => ({
      x: Math.random() * (this.viewW || 800),
      y: Math.random() * (this.viewH || 800),
      r: 18 + Math.random() * 52,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.15 - Math.random() * 0.35,
      hue: Math.random() > 0.4 ? 42 : 335,
      alpha: 0.04 + Math.random() * 0.08
    }));
  }

  _spawnFirework(sx, sy) {
    const x = sx ?? (this.viewW * (0.18 + Math.random() * 0.64));
    const y = sy ?? (this.viewH * (0.16 + Math.random() * 0.48));
    const hue = [42, 340, 190, 280, 15][Math.floor(Math.random() * 5)];
    const sparks = [];
    const count = 36;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const sp = 1.6 + Math.random() * 4.2;
      sparks.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 1,
        hue: hue + (Math.random() - 0.5) * 24,
        size: 1.6 + Math.random() * 2.2
      });
    }
    this.fireworks.push({ sparks });
  }

  screenToWorld(sx, sy) {
    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    return {
      x: (sx - cx - this.panX) / this.zoom + cx,
      y: (sy - cy - this.panY) / this.zoom + cy
    };
  }

  start() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const loop = () => {
      this._update();
      this._render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  handleResize() {
    this._resizeCanvas();
    if (this.config) this.loadConfig(this.config);
  }

  _update() {
    this.time += 0.016;

    if (this.analyser && this.freqData) {
      this.analyser.getByteFrequencyData(this.freqData);
      let bassSum = 0;
      for (let i = 0; i < 12; i++) bassSum += this.freqData[i];
      const rawBeat = bassSum / (12 * 255);
      this.beatEnergy += (rawBeat - this.beatEnergy) * 0.25;

      if (this.mode === 'fireworks' && rawBeat > 0.72 && Math.random() < 0.14) {
        this._spawnFirework();
      }
    } else {
      this.beatEnergy *= 0.92;
    }

    this.zoom += (this.targetZoom - this.zoom) * 0.16;
    this.panX += (this.targetPanX - this.panX) * 0.16;
    this.panY += (this.targetPanY - this.panY) * 0.16;

    if (this.gatherProgress < 1) {
      this.gatherProgress = Math.min(1, this.gatherProgress + 0.0085);
    }

    if (this.mode === 'fireworks' && Math.random() < 0.03) {
      this._spawnFirework();
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.radius += 7;
      rp.alpha = Math.max(0, 1 - rp.radius / rp.maxRadius);
      if (rp.alpha <= 0) this.ripples.splice(i, 1);
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      let alive = false;
      for (const s of fw.sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.985;
        s.alpha -= 0.018;
        if (s.alpha > 0) alive = true;
      }
      if (!alive) this.fireworks.splice(i, 1);
    }

    if (this.floatingWish) {
      this.floatingWish.yOffset -= 0.7;
      this.floatingWish.alpha -= 0.006;
      if (this.floatingWish.alpha <= 0) this.floatingWish = null;
    }
  }

  _queryNearbyParticles(wx, wy, radius) {
    const minGx = Math.floor((wx - radius) / this.gridSize);
    const maxGx = Math.floor((wx + radius) / this.gridSize);
    const minGy = Math.floor((wy - radius) / this.gridSize);
    const maxGy = Math.floor((wy + radius) / this.gridSize);
    const result = [];
    for (let gx = minGx; gx <= maxGx; gx++) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        const cell = this.spatialGrid.get(`${gx},${gy}`);
        if (cell) {
          for (let i = 0; i < cell.length; i++) result.push(cell[i]);
        }
      }
    }
    return result;
  }

  _render() {
    const { ctx, viewW, viewH } = this;
    if (!viewW || !viewH) return;

    ctx.fillStyle = '#06060a';
    ctx.fillRect(0, 0, viewW, viewH);

    const pr = this.portraitRect;
    const pulse = 0.06 + this.beatEnergy * 0.16;
    const bgGrad = ctx.createRadialGradient(
      pr.x + pr.w / 2, pr.y + pr.h / 2, 20,
      pr.x + pr.w / 2, pr.y + pr.h / 2, Math.max(pr.w, pr.h) * (0.7 + this.beatEnergy * 0.15)
    );
    bgGrad.addColorStop(0, `rgba(255, 200, 120, ${pulse.toFixed(3)})`);
    bgGrad.addColorStop(1, 'rgba(6, 6, 10, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    const ease = 1 - Math.pow(1 - this.gatherProgress, 3);
    const cx = viewW / 2;
    const cy = viewH / 2;

    ctx.save();
    ctx.translate(cx + this.panX, cy + this.panY);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-cx, -cy);

    // Draw razor-sharp 3x portraitBuffer inside portraitRect
    if (ease > 0.35) {
      ctx.globalAlpha = Math.min(1, (ease - 0.35) / 0.65);
      ctx.drawImage(this.portraitBuffer, pr.x, pr.y, pr.w, pr.h);
      ctx.globalAlpha = 1;
    }

    if (ease < 0.99) {
      const spriteAlpha = 1 - Math.max(0, (ease - 0.68) / 0.32);
      ctx.globalAlpha = spriteAlpha;
      for (let i = 0; i < this.gatherParticles.length; i++) {
        const p = this.gatherParticles[i];
        // Sweep left-to-right across the screen, then settle into target position
        const localT = Math.min(1, ease * (p.speedMult || 1));
        const x = p.sx + (p.tx - p.sx) * localT;
        const y = p.sy + (p.ty - p.sy) * localT;
        const sp = this.spriteCache.get(p.phrase);
        if (sp) {
          const s = (0.34 + (1 - ease) * 0.62) * (p.size / 10);
          const w = sp.width * s;
          const h = sp.height * s;
          ctx.drawImage(sp, x - w / 2, y - h / 2, w, h);
        }
      }
      ctx.globalAlpha = 1;
    }

    let nearestWord = null;
    const worldPointer = this.pointerActive
      ? this.screenToWorld(this.mouseX, this.mouseY)
      : { x: -9999, y: -9999 };
    const spotRadius = (this.config?.engine?.spotlightRadius || 110) / this.zoom;

    if (this.pointerActive && ease > 0.85 && !this.isPreview) {
      const nearby = this._queryNearbyParticles(worldPointer.x, worldPointer.y, spotRadius);
      let nearestDist = spotRadius * 0.65;

      if (this.mode === 'lens') {
        const sg = ctx.createRadialGradient(
          worldPointer.x, worldPointer.y, 4,
          worldPointer.x, worldPointer.y, spotRadius
        );
        sg.addColorStop(0, 'rgba(255, 220, 140, 0.18)');
        sg.addColorStop(1, 'rgba(255, 160, 120, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(worldPointer.x, worldPointer.y, spotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < nearby.length; i++) {
        const p = nearby[i];
        const d = Math.hypot(p.tx - worldPointer.x, p.ty - worldPointer.y);
        if (d < spotRadius) {
          if (d < nearestDist) {
            nearestDist = d;
            nearestWord = p;
          }
          if (this.mode === 'lens') {
            const boost = 1 - d / spotRadius;
            const fontSize = p.size * (1 + boost * 0.45);
            ctx.font = `700 ${fontSize.toFixed(1)}px "Segoe UI", system-ui, sans-serif`;
            ctx.fillStyle = `rgba(255, 232, 175, ${(0.5 + boost * 0.5).toFixed(2)})`;
            ctx.fillText(p.phrase, p.tx, p.ty);
          }
        }
      }
    }

    for (const rp of this.ripples) {
      ctx.strokeStyle = `rgba(255, 215, 130, ${(rp.alpha * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2 / this.zoom;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (this.floatingWish) {
      ctx.font = 'italic 700 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255, 225, 145, ${this.floatingWish.alpha.toFixed(2)})`;
      ctx.fillText(
        this.floatingWish.text,
        pr.x + pr.w / 2,
        pr.y + pr.h / 2 + this.floatingWish.yOffset
      );
    }

    ctx.restore();

    if ((this.mode === 'bokeh' || this.config?.engine?.enableBokeh) && ease > 0.7) {
      const mult = (this.mode === 'bokeh' ? 2.1 : 0.75) * (1 + this.beatEnergy * 1.1);
      for (const orb of this.bokehOrbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.y < -orb.r) orb.y = viewH + orb.r;
        if (orb.x < -orb.r) orb.x = viewW + orb.r;
        if (orb.x > viewW + orb.r) orb.x = -orb.r;

        const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        g.addColorStop(0, `hsla(${orb.hue}, 95%, 72%, ${(orb.alpha * mult).toFixed(3)})`);
        g.addColorStop(1, `hsla(${orb.hue}, 95%, 72%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const fw of this.fireworks) {
      for (const s of fw.sparks) {
        ctx.fillStyle = `hsla(${s.hue}, 100%, 70%, ${Math.max(0, s.alpha).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (this.onHoverWord && this.config?.engine?.enableTooltip !== false && !this.isPreview) {
      if (nearestWord && this.pointerActive) {
        this.onHoverWord(nearestWord, this.mouseX, this.mouseY);
      } else {
        this.onHoverWord(null, 0, 0);
      }
    }
  }

  exportPNG(filename = 'typographic-portrait.png') {
    const link = document.createElement('a');
    link.download = filename;
    link.href = this.portraitBuffer.toDataURL('image/png');
    link.click();
  }
}
