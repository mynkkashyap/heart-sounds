import {
  AUSCULTATION_SITES,
  CATEGORIES,
  CATEGORY_COLORS,
  HEART_SOUNDS
} from './data/sounds.js';
import { HeartSoundSynthesizer } from './audio/synthesizer.js';
import { PCGMonitor } from './ui/pcgCanvas.js';
import { renderAuscultationMap, updateMapHighlights } from './ui/auscultationMap.js';
import { renderDetailPanel, renderFilters, renderSoundCards } from './ui/cardsView.js';

const siteLookup = Object.fromEntries(AUSCULTATION_SITES.map((s) => [s.id, s]));

const state = {
  activeSoundId: HEART_SOUNDS[0].id,
  activeCategory: 'all',
  activeSite: null,
  bpm: HEART_SOUNDS[0].defaultBpm,
  volume: 0.8
};

const els = {
  pcgCanvas: document.getElementById('pcg-canvas'),
  pcgSoundName: document.getElementById('pcg-sound-name'),
  statusPill: document.getElementById('status-pill'),
  playBtn: document.getElementById('play-btn'),
  bpmSlider: document.getElementById('bpm-slider'),
  bpmValue: document.getElementById('bpm-value'),
  volumeSlider: document.getElementById('volume-slider'),
  volumeValue: document.getElementById('volume-value'),
  mapContainer: document.getElementById('chest-map-container'),
  clearSiteBtn: document.getElementById('clear-site-btn'),
  detailPanel: document.getElementById('detail-panel'),
  filterBar: document.getElementById('filter-bar'),
  soundGrid: document.getElementById('sound-grid'),
  resultCount: document.getElementById('result-count')
};

const synth = new HeartSoundSynthesizer();
const monitor = new PCGMonitor(els.pcgCanvas, synth);

function getActiveSound() {
  return HEART_SOUNDS.find((s) => s.id === state.activeSoundId) || HEART_SOUNDS[0];
}

function getFilteredSounds() {
  return HEART_SOUNDS.filter((sound) => {
    const matchesCategory =
      state.activeCategory === 'all' || sound.category === state.activeCategory;
    const matchesSite =
      !state.activeSite || sound.primarySites.includes(state.activeSite);
    return matchesCategory && matchesSite;
  });
}

function syncUI() {
  const sound = getActiveSound();
  const filtered = getFilteredSounds();

  els.pcgSoundName.textContent = sound.name;
  monitor.setAccent(CATEGORY_COLORS[sound.category]);
  els.bpmSlider.value = state.bpm;
  els.bpmValue.textContent = `${state.bpm} BPM`;
  els.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'sound' : 'sounds'}`;
  els.clearSiteBtn.hidden = !state.activeSite;

  renderFilters(els.filterBar, CATEGORIES, state.activeCategory, handleCategorySelect);
  renderSoundCards(els.soundGrid, filtered, state.activeSoundId, handleSoundSelect);
  renderDetailPanel(els.detailPanel, sound, siteLookup);
  updateMapHighlights(els.mapContainer, state.activeSite, sound.primarySites);
}

function handleCategorySelect(categoryId) {
  state.activeCategory = categoryId;
  syncUI();
}

function handleSiteToggle(siteId) {
  state.activeSite = state.activeSite === siteId ? null : siteId;
  syncUI();
}

function handleSoundSelect(soundId) {
  const sound = HEART_SOUNDS.find((s) => s.id === soundId);
  if (!sound) return;

  state.activeSoundId = sound.id;
  state.bpm = sound.defaultBpm;
  synth.setSound(sound);
  synth.setBpm(state.bpm);
  monitor.clear();
  syncUI();
}

async function togglePlayback() {
  if (synth.isRunning) {
    synth.stop();
    els.playBtn.innerHTML = '<span aria-hidden="true">▶</span> Play';
    els.playBtn.classList.remove('is-playing');
    els.statusPill.textContent = 'Stopped';
    els.statusPill.classList.remove('is-playing');
    return;
  }

  const sound = getActiveSound();
  await synth.start(sound, state.bpm, (event) => monitor.queueEvent(event));
  els.playBtn.innerHTML = '<span aria-hidden="true">■</span> Stop';
  els.playBtn.classList.add('is-playing');
  els.statusPill.textContent = 'Live Synthesis';
  els.statusPill.classList.add('is-playing');
}

// Initial render
renderAuscultationMap(els.mapContainer, AUSCULTATION_SITES, handleSiteToggle);
syncUI();

// Event listeners
els.playBtn.addEventListener('click', togglePlayback);

els.bpmSlider.addEventListener('input', (event) => {
  state.bpm = Number(event.target.value);
  els.bpmValue.textContent = `${state.bpm} BPM`;
  synth.setBpm(state.bpm);
});

els.volumeSlider.addEventListener('input', (event) => {
  const pct = Number(event.target.value);
  state.volume = pct / 100;
  els.volumeValue.textContent = `${pct}%`;
  synth.setVolume(state.volume);
});

els.clearSiteBtn.addEventListener('click', () => {
  state.activeSite = null;
  syncUI();
});

document.addEventListener('keydown', (event) => {
  if (event.code !== 'Space') return;
  const tag = event.target.tagName;
  if (tag === 'INPUT' || tag === 'BUTTON') return;
  event.preventDefault();
  togglePlayback();
});
