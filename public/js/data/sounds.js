export const CATEGORY_COLORS = {
  normal: '#34d399',
  gallop: '#a78bfa',
  systolic: '#fbbf24',
  diastolic: '#fb7185'
};

export const CATEGORIES = [
  { id: 'all', label: 'All Sounds' },
  { id: 'normal', label: 'Normal / Split' },
  { id: 'gallop', label: 'Gallops' },
  { id: 'systolic', label: 'Systolic' },
  { id: 'diastolic', label: 'Diastolic' }
];

export const AUSCULTATION_SITES = [
  {
    id: 'aortic',
    code: 'A',
    name: 'Aortic Area',
    location: '2nd intercostal space, right sternal border',
    x: 112,
    y: 118
  },
  {
    id: 'pulmonic',
    code: 'P',
    name: 'Pulmonic Area',
    location: '2nd intercostal space, left sternal border',
    x: 168,
    y: 118
  },
  {
    id: 'erb',
    code: 'E',
    name: "Erb's Point",
    location: '3rd intercostal space, left sternal border',
    x: 168,
    y: 148
  },
  {
    id: 'tricuspid',
    code: 'T',
    name: 'Tricuspid Area',
    location: '4th–5th intercostal space, left sternal border',
    x: 162,
    y: 186
  },
  {
    id: 'mitral',
    code: 'M',
    name: 'Mitral (Apex)',
    location: '5th intercostal space, midclavicular line',
    x: 204,
    y: 204
  }
];

export const HEART_SOUNDS = [
  {
    id: 'normal',
    name: 'Normal S1–S2',
    shortName: 'S1–S2',
    category: 'normal',
    mnemonic: 'Lub – Dub',
    timing: 'S1 (AV closure) → S2 (Semilunar closure)',
    pitch: 'Low-to-medium crisp transients',
    defaultBpm: 72,
    primarySites: ['aortic', 'pulmonic', 'erb', 'tricuspid', 'mitral'],
    description:
      'Normal cardiac cycle consisting of S1 (mitral and tricuspid closure) marking the start of systole, and a slightly higher, shorter S2 (aortic and pulmonic closure) marking the start of diastole.',
    causes: ['Healthy cardiac cycle at rest'],
    maneuver: 'S1 is loudest at the apex (mitral); S2 is loudest at the base (aortic/pulmonic).'
  },
  {
    id: 'split-s2',
    name: 'Physiological Split S2',
    shortName: 'Split S2',
    category: 'normal',
    mnemonic: 'Lub – D-Dub',
    timing: 'A2 precedes P2 during early diastole',
    pitch: 'Two crisp high-pitched components',
    defaultBpm: 70,
    primarySites: ['pulmonic'],
    description:
      'Delayed closure of the pulmonic valve (P2) relative to the aortic valve (A2), commonly heard during inspiration as increased venous return prolongs right ventricular ejection.',
    causes: [
      'Normal inspiration (physiological)',
      'Right bundle branch block (wide split)',
      'Atrial septal defect (fixed split)'
    ],
    maneuver: 'Use the diaphragm at the pulmonic area; listen for widening on inspiration.'
  },
  {
    id: 's3',
    name: 'S3 Gallop',
    shortName: 'S3 Gallop',
    category: 'gallop',
    mnemonic: 'Ken – tuc – ky',
    timing: 'Early diastole (immediately after S2)',
    pitch: 'Very low-pitched, dull thump',
    defaultBpm: 88,
    primarySites: ['mitral', 'tricuspid'],
    description:
      'Occurs during rapid passive ventricular filling as blood rushes into a dilated or volume-overloaded ventricle.',
    causes: [
      'Heart failure / volume overload (older adults)',
      'Mitral regurgitation',
      'Physiological in athletes, children, or pregnancy'
    ],
    maneuver: 'Best heard with the bell over the apex in the left lateral decubitus position.'
  },
  {
    id: 's4',
    name: 'S4 Gallop',
    shortName: 'S4 Gallop',
    category: 'gallop',
    mnemonic: 'Ten – nes – see',
    timing: 'Late diastole (just before S1)',
    pitch: 'Very low-pitched, soft thump',
    defaultBpm: 76,
    primarySites: ['mitral'],
    description:
      'Generated when atrial contraction forces blood into a stiff, non-compliant ventricle. Absent in atrial fibrillation.',
    causes: [
      'Left ventricular hypertrophy (chronic hypertension)',
      'Aortic stenosis',
      'Acute myocardial ischemia'
    ],
    maneuver: 'Listen lightly with the bell at the apex during expiration.'
  },
  {
    id: 'aortic-stenosis',
    name: 'Aortic Stenosis',
    shortName: 'Aortic Stenosis',
    category: 'systolic',
    mnemonic: 'Lub – shhSHHshh – Dub',
    timing: 'Mid-systolic crescendo-decrescendo',
    pitch: 'Harsh, medium-pitched ejection murmur',
    defaultBpm: 72,
    primarySites: ['aortic', 'erb'],
    description:
      'Diamond-shaped systolic murmur starting shortly after S1, peaking in mid-systole, and ending before S2 due to turbulent flow across a narrowed aortic valve.',
    causes: [
      'Calcific aortic valve degeneration',
      'Congenital bicuspid aortic valve',
      'Rheumatic heart disease'
    ],
    maneuver: 'Often radiates to the carotid arteries; louder with squatting or expiration.'
  },
  {
    id: 'mitral-regurg',
    name: 'Mitral Regurgitation',
    shortName: 'Mitral Regurg',
    category: 'systolic',
    mnemonic: 'Lub-SHHHHHHH-Dub',
    timing: 'Holosystolic (pansystolic) plateau',
    pitch: 'High-pitched, blowing murmur',
    defaultBpm: 78,
    primarySites: ['mitral'],
    description:
      'Constant-intensity blowing murmur spanning all of systole from S1 straight into S2 as blood leaks backward from the left ventricle into the left atrium.',
    causes: [
      'Myxomatous valve degeneration',
      'Papillary muscle dysfunction / ischemia',
      'Functional dilation of the mitral annulus'
    ],
    maneuver: 'Radiates toward the left axilla; accentuated by sustained handgrip.'
  },
  {
    id: 'mvp',
    name: 'Mitral Valve Prolapse',
    shortName: 'MVP Click',
    category: 'systolic',
    mnemonic: 'Lub – tick-SHH – Dub',
    timing: 'Mid-systolic click followed by late systolic murmur',
    pitch: 'Sharp high click + high blowing murmur',
    defaultBpm: 76,
    primarySites: ['mitral'],
    description:
      'A crisp non-ejection click in mid-systole from sudden tensing of redundant mitral leaflets/chordae, followed by late systolic regurgitation up to S2.',
    causes: [
      'Myxomatous mitral leaflet redundancy',
      'Connective tissue disorders (e.g., Marfan syndrome)'
    ],
    maneuver: 'Standing (reduced preload) shifts the click earlier toward S1.'
  },
  {
    id: 'aortic-regurg',
    name: 'Aortic Regurgitation',
    shortName: 'Aortic Regurg',
    category: 'diastolic',
    mnemonic: 'Lub – Dub-SHHhh..',
    timing: 'Early diastolic decrescendo',
    pitch: 'High-pitched, soft blowing murmur',
    defaultBpm: 76,
    primarySites: ['erb', 'aortic'],
    description:
      'Begins immediately after S2 and tapers off during diastole as blood flows back across an incompetent aortic valve into the left ventricle.',
    causes: [
      'Aortic root dilation / hypertension',
      'Bicuspid aortic valve or endocarditis',
      'Rheumatic valve disease'
    ],
    maneuver: 'Best heard leaning forward in full expiration with the diaphragm at Erb’s point.'
  },
  {
    id: 'mitral-stenosis',
    name: 'Mitral Stenosis',
    shortName: 'Mitral Stenosis',
    category: 'diastolic',
    mnemonic: 'Lub – Dub – snap-rrRRmm',
    timing: 'Opening snap + mid-to-late diastolic rumble',
    pitch: 'Crisp snap + very low-pitched rumble',
    defaultBpm: 74,
    primarySites: ['mitral'],
    description:
      'Following S2, a sharp opening snap marks forceful opening of stiff mitral leaflets, followed by a low-pitched diastolic rumble with presystolic accentuation.',
    causes: [
      'Rheumatic heart disease (most common)',
      'Severe mitral annular calcification'
    ],
    maneuver: 'Best heard with the bell at the apex in the left lateral decubitus position.'
  }
];
