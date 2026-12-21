export class HeartSoundSynthesizer {
  constructor() {
    this.ctx = null;
    this.busGain = null;
    this.analyser = null;
    this.masterGain = null;
    this.noiseBuffer = null;

    this.isRunning = false;
    this.currentSound = null;
    this.bpm = 72;
    this.volume = 0.8;
    this.nextBeatTime = 0;
    this.timerId = null;
    this.onEvent = null;
    this.timeDomainData = null;
  }

  ensureContext() {
    if (this.ctx) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    // Signal flow: voices -> busGain -> analyser -> masterGain -> speakers
    // Placing analyser before masterGain keeps the PCG trace readable even at low volume.
    this.busGain = this.ctx.createGain();
    this.busGain.gain.value = 1.0;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.timeDomainData = new Uint8Array(this.analyser.fftSize);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;

    this.busGain.connect(this.analyser);
    this.analyser.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.noiseBuffer = this.createNoiseBuffer(2.0);
  }

  createNoiseBuffer(durationSeconds) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSeconds);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  async start(sound, bpm, onEvent) {
    this.ensureContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.currentSound = sound;
    this.bpm = bpm;
    this.onEvent = onEvent;
    this.isRunning = true;
    this.nextBeatTime = this.ctx.currentTime + 0.05;

    if (this.timerId) clearTimeout(this.timerId);
    this.scheduler();
  }

  stop() {
    this.isRunning = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  setSound(sound) {
    this.currentSound = sound;
  }

  setBpm(bpm) {
    this.bpm = Math.max(40, Math.min(130, Number(bpm) || 72));
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol)));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  getTimeDomainData() {
    if (!this.analyser || !this.timeDomainData) return null;
    this.analyser.getByteTimeDomainData(this.timeDomainData);
    return this.timeDomainData;
  }

  getCurrentTime() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  scheduler() {
    if (!this.isRunning) return;

    const lookahead = 0.2;
    while (this.nextBeatTime < this.ctx.currentTime + lookahead) {
      this.scheduleBeat(this.nextBeatTime, this.currentSound);
      this.nextBeatTime += 60 / this.bpm;
    }

    this.timerId = setTimeout(() => this.scheduler(), 60);
  }

  emit(label, time) {
    if (this.onEvent) {
      this.onEvent({ label, time });
    }
  }

  scheduleThump(time, freqStart, freqEnd, gainPeak, duration) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqStart, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), time + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(180, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainPeak, time + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.busGain);

    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  scheduleClick(time, freq = 950, gainPeak = 0.42, duration = 0.026) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, time);
    filter.Q.setValueAtTime(5.0, time);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(gainPeak, time + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.busGain);

    src.start(time);
    src.stop(time + duration + 0.01);
  }

  scheduleMurmur(startTime, duration, options) {
    const safeDur = Math.max(0.07, duration);
    const endTime = startTime + safeDur;
    const {
      filterType = 'bandpass',
      freq = 320,
      q = 1.4,
      peak = 0.28,
      shape = 'plateau'
    } = options;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);

    if (shape === 'diamond') {
      const mid = startTime + safeDur * 0.5;
      env.gain.linearRampToValueAtTime(peak, mid);
      env.gain.linearRampToValueAtTime(0.0001, endTime);
    } else if (shape === 'decrescendo') {
      env.gain.linearRampToValueAtTime(peak, startTime + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, endTime);
    } else if (shape === 'rumble') {
      env.gain.linearRampToValueAtTime(peak, startTime + 0.035);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.28), startTime + safeDur * 0.72);
      env.gain.linearRampToValueAtTime(peak * 0.78, startTime + safeDur * 0.9);
      env.gain.linearRampToValueAtTime(0.0001, endTime);
    } else {
      // Plateau (holosystolic)
      env.gain.linearRampToValueAtTime(peak, startTime + 0.018);
      env.gain.setValueAtTime(peak * 0.92, endTime - 0.018);
      env.gain.linearRampToValueAtTime(0.0001, endTime);
    }

    src.connect(filter);
    filter.connect(env);
    env.connect(this.busGain);

    src.start(startTime);
    src.stop(endTime + 0.02);
  }

  scheduleBeat(cycleStart, sound) {
    if (!sound) return;

    const beatDuration = 60 / this.bpm;
    const isS4 = sound.id === 's4';
    const s1Time = cycleStart + (isS4 ? 0.12 : 0.02);
    const systole = Math.min(0.32, Math.max(0.15, beatDuration * 0.34));
    const s2Time = s1Time + systole;
    const diastole = Math.max(0.14, beatDuration - (s2Time - cycleStart));

    // S4 precedes S1 in late diastole
    if (isS4) {
      const s4Time = cycleStart + 0.01;
      this.scheduleThump(s4Time, 56, 36, 0.42, 0.085);
      this.emit('S4', s4Time);
    }

    // S1 ("Lub")
    const s1Gain = sound.id === 'mitral-stenosis' ? 1.05 : 0.88;
    this.scheduleThump(s1Time, 110, 48, s1Gain, 0.11);
    this.emit('S1', s1Time);

    // S2 ("Dub")
    if (sound.id === 'split-s2') {
      this.scheduleThump(s2Time, 155, 76, 0.72, 0.075);
      this.scheduleThump(s2Time + 0.055, 132, 68, 0.58, 0.075);
      this.emit('A2', s2Time);
      this.emit('P2', s2Time + 0.055);
    } else {
      this.scheduleThump(s2Time, 148, 72, 0.74, 0.085);
      this.emit('S2', s2Time);
    }

    // Pathological murmurs, extra sounds & clicks
    switch (sound.id) {
      case 's3': {
        const s3Time = s2Time + Math.min(0.14, diastole * 0.35);
        this.scheduleThump(s3Time, 58, 38, 0.46, 0.09);
        this.emit('S3', s3Time);
        break;
      }
      case 'aortic-stenosis':
        this.scheduleMurmur(s1Time + 0.035, systole - 0.06, {
          filterType: 'bandpass',
          freq: 290,
          q: 1.1,
          peak: 0.46,
          shape: 'diamond'
        });
        break;
      case 'mitral-regurg':
        this.scheduleMurmur(s1Time + 0.02, systole - 0.015, {
          filterType: 'bandpass',
          freq: 520,
          q: 1.5,
          peak: 0.36,
          shape: 'plateau'
        });
        break;
      case 'mvp': {
        const clickTime = s1Time + systole * 0.46;
        this.scheduleClick(clickTime, 1250, 0.52, 0.022);
        this.emit('Click', clickTime);
        this.scheduleMurmur(clickTime + 0.01, systole * 0.52, {
          filterType: 'bandpass',
          freq: 580,
          q: 1.8,
          peak: 0.28,
          shape: 'diamond'
        });
        break;
      }
      case 'aortic-regurg':
        this.scheduleMurmur(s2Time + 0.02, diastole * 0.68, {
          filterType: 'bandpass',
          freq: 640,
          q: 1.3,
          peak: 0.34,
          shape: 'decrescendo'
        });
        break;
      case 'mitral-stenosis': {
        const snapTime = s2Time + Math.min(0.085, diastole * 0.28);
        this.scheduleClick(snapTime, 920, 0.44, 0.025);
        this.emit('OS', snapTime);
        const rumbleDur = Math.max(0.08, diastole - (snapTime - s2Time) - 0.06);
        this.scheduleMurmur(snapTime + 0.02, rumbleDur, {
          filterType: 'lowpass',
          freq: 120,
          q: 0.9,
          peak: 0.52,
          shape: 'rumble'
        });
        break;
      }
      default:
        break;
    }
  }
}
