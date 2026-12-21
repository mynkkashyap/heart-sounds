export function renderAuscultationMap(container, sites, onSiteToggle) {
  const nodesMarkup = sites
    .map(
      (site) => `
        <g class="site-node"
           data-site="${site.id}"
           role="button"
           tabindex="0"
           aria-label="${site.name}: ${site.location}">
          <title>${site.name} — ${site.location}</title>
          <circle class="node-core" cx="${site.x}" cy="${site.y}" r="14"></circle>
          <text x="${site.x}" y="${site.y}">${site.code}</text>
        </g>`
    )
    .join('');

  container.innerHTML = `
    <svg class="chest-svg" viewBox="0 0 280 280" role="img" aria-label="Thoracic auscultation landmarks">
      <!-- Torso outline -->
      <path d="M55 48 C85 32, 195 32, 225 48 L244 125 L234 265 L46 265 L36 125 Z"
            fill="#0a1324" stroke="#253352" stroke-width="2"/>

      <!-- Clavicles -->
      <path d="M72 68 Q112 76 136 86 M208 68 Q168 76 144 86"
            fill="none" stroke="#33456b" stroke-width="3" stroke-linecap="round"/>

      <!-- Sternum -->
      <rect x="132" y="84" width="16" height="106" rx="8"
            fill="#142038" stroke="#2c3e61" stroke-width="1.5"/>

      <!-- Subtle rib guides -->
      <path d="M76 116 Q104 122 132 118 M204 116 Q176 122 148 118
               M72 150 Q102 156 132 150 M208 150 Q178 156 148 150
               M78 184 Q104 190 132 184 M202 184 Q176 190 148 184"
            fill="none" stroke="rgba(147, 164, 195, 0.16)" stroke-width="2" stroke-linecap="round"/>

      <!-- Heart silhouette -->
      <path d="M138 134 C122 126, 114 148, 124 172 C136 198, 178 214, 198 198
               C210 188, 198 148, 176 134 C162 126, 148 128, 138 134 Z"
            fill="rgba(251, 113, 133, 0.12)" stroke="rgba(251, 113, 133, 0.36)" stroke-width="1.5"/>

      ${nodesMarkup}
    </svg>
  `;

  container.addEventListener('click', (event) => {
    const node = event.target.closest('.site-node');
    if (node) onSiteToggle(node.dataset.site);
  });

  container.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const node = event.target.closest('.site-node');
    if (!node) return;
    event.preventDefault();
    onSiteToggle(node.dataset.site);
  });
}

export function updateMapHighlights(container, activeSiteFilter, soundSites = []) {
  const nodes = container.querySelectorAll('.site-node');
  nodes.forEach((node) => {
    const id = node.dataset.site;
    node.classList.toggle('is-relevant', soundSites.includes(id));
    node.classList.toggle('is-filtered', activeSiteFilter === id);
  });
}
