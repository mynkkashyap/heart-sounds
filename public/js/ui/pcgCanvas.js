export class PCGMonitor {
  constructor(canvas, synthesizer) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.synth = synthesizer;
    this.accent = '#34d399';
    this.samples = [];
    this.labels = [];
    this.pendingEvents = [];
    this.rafId = null;
    this.width = 600;
    this.height = 190;

    this.resize();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement);
    this.startLoop();
  }

  setAccent(color) {
    this.accent = color || '#38bdf8';
  }

  queueEvent(event) {
    this.pendingEvents.push(event);
  }

  clear() {
    this.samples.fill(0);
    this.labels.fill(null);
    this.pendingEvents = [];
  }

  resize() {
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: 600, height: 190 };
    const dpr = window.devicePixelRatio || 1;

    this.width = Math.max(200, Math.floor(rect.width));
    this.height = Math.max(120, Math.floor(rect.height));

    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colCount = Math.floor(this.width / 2);
    if (this.samples.length !== colCount) {
      this.samples = new Array(colCount).fill(0);
      this.labels = new Array(colCount).fill(null);
    }
  }

  pushColumn() {
    let peak = 0;
    if (this.synth.isRunning) {
      const data = this.synth.getTimeDomainData();
      if (data) {
        for (let i = 0; i < data.length; i++) {
          const normalized = Math.abs((data[i] - 128) / 128);
          if (normalized > peak) peak = normalized;
        }
      }
    }

    let label = null;
    const now = this.synth.getCurrentTime();
    while (this.pendingEvents.length > 0 && this.pendingEvents[0].time <= now + 0.015) {
      const ev = this.pendingEvents.shift();
      label = ev.label;
    }

    this.samples.shift();
    this.samples.push(Math.min(1, peak * 1.45));

    this.labels.shift();
    this.labels.push(label);
  }

  drawGrid() {
    const { ctx, width, height } = this;
    ctx.fillStyle = '#050a14';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(147, 164, 195, 0.09)';
    ctx.lineWidth = 1;

    const step = 28;
    ctx.beginPath();
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Baseline
    ctx.strokeStyle = 'rgba(147, 164, 195, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
  }

  renderFrame() {
    this.pushColumn();
    this.drawGrid();

    const { ctx, width, height, samples, labels, accent } = this;
    const midY = height / 2;
    const maxAmp = height * 0.36;
    const stepX = width / Math.max(1, samples.length - 1);

    // Draw symmetric phonocardiogram envelope
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < samples.length; i++) {
      const x = i * stepX;
      const amp = samples[i] * maxAmp;
      ctx.moveTo(x, midY - amp - 0.6);
      ctx.lineTo(x, midY + amp + 0.6);
    }
    ctx.stroke();

    // Event markers (S1, S2, S3, S4, Click, OS)
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < labels.length; i++) {
      const text = labels[i];
      if (!text) continue;
      const x = i * stepX;
      ctx.fillStyle = '#e6edf7';
      ctx.fillText(text, x, 18);

      ctx.strokeStyle = 'rgba(230, 237, 247, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, height - 10);
      ctx.stroke();
    }

    this.rafId = requestAnimationFrame(() => this.renderFrame());
  }

  startLoop() {
    if (!this.rafId) {
      this.rafId = requestAnimationFrame(() => this.renderFrame());
    }
  }
}
