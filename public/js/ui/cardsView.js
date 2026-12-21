export function renderFilters(container, categories, activeCategory, onSelect) {
  container.innerHTML = categories
    .map(
      (cat) => `
        <button type="button"
                role="tab"
                aria-selected="${cat.id === activeCategory}"
                class="filter-btn ${cat.id === activeCategory ? 'is-active' : ''}"
                data-category="${cat.id}">
          ${cat.label}
        </button>`
    )
    .join('');

  container.onclick = (event) => {
    const btn = event.target.closest('.filter-btn');
    if (btn) onSelect(btn.dataset.category);
  };
}

export function renderSoundCards(container, sounds, activeSoundId, onSelect) {
  if (sounds.length === 0) {
    container.innerHTML = `<p class="empty-state">No sounds match the selected category and landmark.</p>`;
    return;
  }

  container.innerHTML = sounds
    .map(
      (sound) => `
        <button type="button"
                class="sound-card ${sound.id === activeSoundId ? 'is-selected' : ''}"
                data-sound-id="${sound.id}">
          <span class="cat-tag cat-${sound.category}">${sound.category}</span>
          <h3>${sound.name}</h3>
          <p>${sound.mnemonic}</p>
        </button>`
    )
    .join('');

  container.onclick = (event) => {
    const card = event.target.closest('.sound-card');
    if (card) onSelect(card.dataset.soundId);
  };
}

export function renderDetailPanel(container, sound, siteLookup) {
  const siteLabels = sound.primarySites
    .map((id) => siteLookup[id]?.name || id)
    .join(', ');

  const causesMarkup = sound.causes
    .map((item) => `<li>${item}</li>`)
    .join('');

  container.innerHTML = `
    <div class="detail-top">
      <div>
        <span class="label">Clinical Reference</span>
        <h2>${sound.name}</h2>
      </div>
      <span class="mnemonic-chip">${sound.mnemonic}</span>
    </div>

    <p class="detail-desc">${sound.description}</p>

    <div class="detail-meta">
      <div class="meta-box">
        <div class="meta-key">Timing</div>
        <div class="meta-val">${sound.timing}</div>
      </div>
      <div class="meta-box">
        <div class="meta-key">Acoustic Pitch</div>
        <div class="meta-val">${sound.pitch}</div>
      </div>
      <div class="meta-box">
        <div class="meta-key">Best Heard At</div>
        <div class="meta-val">${siteLabels}</div>
      </div>
      <div class="meta-box">
        <div class="meta-key">Exam Tip</div>
        <div class="meta-val">${sound.maneuver}</div>
      </div>
    </div>

    <span class="label">Common Associations</span>
    <ul class="causes-list">${causesMarkup}</ul>
  `;
}
