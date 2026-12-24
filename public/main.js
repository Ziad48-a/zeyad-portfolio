const $ = (q) => document.querySelector(q);
const field = $('#field'),
  ctx = field.getContext('2d'),
  play = $('#play');
const { sin, cos, PI, random, hypot } = Math;
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
  phase = 0,
  last = 0,
  dx = 0,
  dy = 0,
  px = 0,
  py = 0;
const dots = [];
const options = [...document.querySelectorAll('[data-choice]')];
let particleColor;
function syncTheme(mode) {
  resolveTheme(mode);
  options.forEach((b) => b.setAttribute('aria-pressed', b.dataset.choice === mode));
  particleColor = document.documentElement.dataset.theme === 'dark' ? '#779cff' : '#173fff';
  draw();
}
options.forEach(
  (b) =>
    (b.onclick = () => {
      syncTheme(b.dataset.choice);
      try {
        localStorage.setItem('zg-theme', b.dataset.choice);
      } catch {}
    }),
);
systemDark.onchange = () => {
  if (document.documentElement.dataset.mode === 'system') syncTheme('system');
};
addEventListener('storage', (e) => {
  if (e.key === 'zg-theme') syncTheme(e.newValue || 'system');
});

const forms = [...document.querySelectorAll('.forms button')];
let current = 0,
  previous = 0,
  blend = 1;
const rows = 300,
  cols = 62;
// Three parametric surfaces share the same particle indices.
for (let j = 0; j < rows; j++) {
  const t = (j * 2 * PI) / rows,
    x = sin(t) + 2 * sin(2 * t),
    y = cos(t) - 2 * cos(2 * t),
    z = -1.45 * sin(3 * t);
  const a = cos(t) + 4 * cos(2 * t),
    b = -sin(t) + 4 * sin(2 * t),
    c = -4.35 * cos(3 * t),
    h = hypot(a, b),
    l = hypot(a, b, c);
  for (let k = 0; k < cols; k++) {
    const u = (k * 2 * PI) / cols,
      r = 0.66 + 0.13 * sin(3 * t + 0.6),
      m = cos(u) * r,
      n = sin(u) * r;
    const q = (k + 0.5) / cols - 0.5,
      p = j / rows - 0.5,
      latitude = q * PI,
      ring = 3.02 * cos(latitude);
    const knot = [
      x - (b / h) * m - ((a * c) / h / l) * n,
      y + (a / h) * m - ((b * c) / h / l) * n,
      z + (h / l) * n,
    ];
    const wave = [p * 6.75, 1.18 * sin(t * 1.4 + q * 3) + q * 3.1, 0.8 * cos(2 * t + u) + q * 2];
    const globe = [ring * cos(t), 3.02 * sin(latitude), ring * sin(t)];
    const s = random() ** 24;
    dots.push([
      knot,
      wave,
      globe,
      (random() - 0.5) * s * 1.45,
      (random() - 0.5) * s * 1.45,
      random(),
    ]);
  }
}
forms.forEach(
  (button, index) =>
    (button.onclick = () => {
      if (current === index) return;
      previous = current;
      current = index;
      blend = paused ? 1 : 0;
      forms.forEach((b, i) => b.setAttribute('aria-pressed', i === index));
      field.setAttribute('aria-label', button.textContent + ' made of blue particles');
      draw();
    }),
);
function draw() {
  const w = field.width,
    h = field.height,
    scale = Math.min(w / 8.15, h / 7.75);
  const f = blend * blend * (3 - 2 * blend);
  const angle = -0.38 + 0.11 * sin(phase) + px * 0.45,
    tilt = 0.24 + 0.15 * cos(phase) + py * 0.5;
  const A = cos(angle),
    B = sin(angle),
    C = cos(tilt),
    D = sin(tilt);
  const spread = paused
    ? 1
    : 1 + Math.min(5, (scrollY / innerHeight) * 8) + Math.max(0, 1 - phase * 4) * 3;
  const dark = particleColor === '#779cff',
    step = field.clientWidth < 460 ? 2 : 1;
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
  ctx.fillStyle = dark ? '#3169ff' : '#123efa';
  const E = cos(phase),
    F = sin(phase);
  for (let idx = 0; idx < dots.length; idx += step) {
    const d = dots[idx],
      r = d[previous],
      s = d[current];
    let x = r[0] + (s[0] - r[0]) * f,
      y = r[1] + (s[1] - r[1]) * f,
      z = r[2] + (s[2] - r[2]) * f;
    if (current === 2 || previous === 2) {
      const spin = current === 2 ? f : 1 - f,
        tx = x;
      x += (x * E + z * F - x) * spin;
      z += (z * E - tx * F - z) * spin;
    }
    const v = y * C - z * D,
      depth = (z * C + y * D + 3.6) / 7.2;
    const size = scale * (step === 2 ? 1.42 : 1) * (0.015 + 0.014 * d[5] + 0.016 * depth);
    ctx.globalAlpha = (0.22 + 0.77 * depth) * (idx % cols < 3 ? 1 : 0.89);
    ctx.fillRect(
      w * 0.5 + scale * (x * A - v * B + d[3] * spread),
      h * 0.52 + scale * (x * B + v * A + d[4] * spread),
      size,
      size,
    );
  }
  ctx.globalCompositeOperation = 'source-over';
}
syncTheme(document.documentElement.dataset.mode);
new ResizeObserver(() => {
  const r = Math.min(2, devicePixelRatio);
  field.width = field.clientWidth * r;
  field.height = field.clientHeight * r;
  draw();
}).observe(field);
field.onpointermove = (e) => {
  dx = e.offsetX / field.clientWidth - 0.5;
  dy = e.offsetY / field.clientHeight - 0.5;
};
field.onpointerleave = () => (dx = dy = 0);
let frame,
  visible = true;
function loop(now) {
  if (now - last > 32) {
    blend = Math.min(1, blend + Math.min(50, now - last) / 800);
    phase += Math.min(50, now - last) * 0.00034;
    last = now;
    px += (dx - px) * 0.09;
    py += (dy - py) * 0.09;
    draw();
  }
  frame = requestAnimationFrame(loop);
}
function motion() {
  cancelAnimationFrame(frame);
  play.innerHTML = paused
    ? '▶'
    : '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2 0h3v12H2zM7 0h3v12H7z"/></svg>';
  play.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion');
  if (!paused && visible && !document.hidden) frame = requestAnimationFrame(loop);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  motion();
}).observe(field);
document.addEventListener('visibilitychange', motion);
matchMedia('(prefers-reduced-motion: reduce)').onchange = (e) => {
  paused = e.matches;
  motion();
};
play.onclick = () => {
  paused = !paused;
  if (paused) {
    blend = 1;
    draw();
  }
  motion();
};
motion();
const projects = [
  [
    'Machine learning / RAG',
    'Employee Attrition HR Assistant',
    'Which employees might leave, and where can HR find the relevant policy? This system pairs an attrition predictor with a tool for looking up policies and benefits.',
    'I used SMOTE to balance the IBM HR training data and tuned a multilayer perceptron with five-fold randomized search. The model achieved 0.83 ROC-AUC and 67% recall on the attrition class in evaluation. FastAPI serves predictions.',
    'For policy questions, the retrieval pipeline uses MiniLM embeddings and ChromaDB. A Neo4j graph represents relationships between policies and benefits. The project includes Docker Compose and 50 pytest tests.',
    'nour-hatem/Employee-Attrition-HR-Assistant',
    ['Prediction', 'Retrieval', 'Graph'],
    [
      'A trained model scores an employee record through FastAPI.',
      'MiniLM encodes the question so ChromaDB can retrieve relevant passages for the answer.',
      'The knowledge graph connects HR policies with the benefits they describe.',
    ],
  ],
  [
    'Information retrieval',
    'Search Engine',
    'A search for “car repair” can miss a useful guide titled “Fixing vehicles.” I compared keyword ranking with vector search using Word2Vec and FAISS.',
    'TF-IDF gives more weight to distinctive terms. Cosine similarity compares the query with each document using those weights.',
    'The second method uses Word2Vec embeddings and a FAISS index to find nearby vectors. The query interface lets me inspect how the rankings differ.',
    'Ziad48-a/Search_engine-',
    ['Keywords', 'Meaning'],
    [
      '“Car insurance” shares a word with the query. That can push it ahead of a repair guide.',
      'A semantic match can bring “Fixing vehicles” closer to the query even without shared words.',
    ],
  ],
  [
    'Computer vision',
    'Face Recognition & Attendance',
    'How does a camera frame become an attendance record? Follow a synthetic example from face detection to a row in a CSV file.',
    'OpenCV handles preprocessing and face detection. ArcFace converts the detected face into a numerical representation.',
    'Linear discriminant analysis projects the embeddings into a space for separating identities. An SVM classifies the result before attendance is recorded.',
    'Ziad48-a/Face_Recognition_System',
    ['Detect', 'Embed', 'Classify'],
    [
      'OpenCV isolates the face region in the frame.',
      'ArcFace encodes facial features as a vector. LDA projects it into fewer dimensions.',
      'The SVM assigns a class that can be logged as an attendance entry.',
    ],
  ],
  [
    'Deep learning / OCR',
    'Handwritten Character Recognition',
    'The same letter can look very different from one writer to the next. I trained a model to recognize handwritten letters from A to Z.',
    'I preprocessed the letter images and used data augmentation to vary the training examples. I trained MobileNetV2 in PyTorch for the 26 letter classes.',
    'The project supports inference on a single image. The sketch here illustrates how a stroke becomes a grid of pixels.',
    'Ziad48-a/OCR',
    ['Pixelate', 'Clear', 'Sample A'],
    ['Draw a letter, then pixelate it to inspect the input grid. No prediction runs here.'],
  ],
];
const circle = (x, y, r, color = 'currentColor') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const label = (x, y, s) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" font-family="monospace" font-size="17">${s}</text>`;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
function diagram(i, k) {
  if (i === 0) {
    const edge = (x, y, a, b) =>
      `<path stroke="currentColor" stroke-width="1.5" opacity=".54" d="M${x} ${y}L${a} ${b}"/>`;
    if (k === 2) {
      const branches = [
        [85, 54],
        [75, 176],
        [398, 42],
        [421, 129],
        [354, 201],
      ];
      return (
        branches.map(([x, y]) => edge(226, 117, x, y) + circle(x, y, 10, '#9dc6ff')).join('') +
        edge(85, 54, 75, 176) +
        edge(421, 129, 354, 201) +
        circle(226, 117, 23) +
        label(226, 78, 'Policy') +
        label(405, 96, 'Benefit') +
        label(105, 218, 'Benefit')
      );
    }
    if (k === 1) {
      return (
        label(64, 224, 'Query') +
        label(187, 224, 'MiniLM') +
        label(316, 224, 'ChromaDB') +
        label(445, 224, 'Passages') +
        repeat(
          4,
          (i) =>
            `<rect x="18" y="${81 + i * 18}" width="${i === 3 ? 44 : 70}" height="6" fill="white"/>`,
        ) +
        edge(100, 110, 145, 110) +
        edge(221, 110, 272, 110) +
        edge(360, 110, 409, 110) +
        repeat(9, (j) =>
          repeat(3 + Math.round(2 * sin(j * 8)), (m) => circle(153 + 8 * j, 126 - m * 10, 3)),
        ) +
        repeat(
          5,
          (j) =>
            `<ellipse cx="316" cy="${70 + 20 * j}" rx="38" ry="14" fill="none" stroke="white" stroke-width="2"/>`,
        ) +
        repeat(
          3,
          (j) =>
            `<rect x="415" y="${62 + 37 * j}" width="62" height="27" fill="#fff" opacity="${1 - j * 0.25}"/>`,
        )
      );
    }
    const layers = [5, 1, 6, 1],
      height = (n, m) => 106 + (m - (n - 1) / 2) * 27;
    return ['Record', 'FastAPI', 'MLP', 'Score']
      .map((name, j) => {
        const x = 54 + j * 130,
          n = layers[j];
        return (
          (j === 3
            ? ''
            : repeat(n, (m) =>
                repeat(layers[j + 1], (v) =>
                  edge(x, height(n, m), x + 130, height(layers[j + 1], v)),
                ),
              )) +
          repeat(n, (m) => circle(x, height(n, m), n === 1 ? 13 : 7)) +
          label(x, 224, name)
        );
      })
      .join('');
  }
  if (k === 0)
    return (
      '<rect x="155" y="16" width="190" height="218" fill="none" stroke="#698aff" stroke-dasharray="6 4"/>' +
      repeat(550, (j) => {
        let a = j * 2.4,
          r = Math.sqrt(j / 550),
          x = r * cos(a),
          y = r * sin(a);
        return circle(
          250 + 80 * x,
          125 + 101 * y,
          (Math.abs(Math.abs(x) - 0.37) < 0.19 && Math.abs(y + 0.22) < 0.07) ||
            (Math.abs(y - 0.43 + x * x * 0.55) < 0.06 && Math.abs(x) < 0.34)
            ? 4
            : 1.4,
        );
      })
    );
  if (k === 1)
    return repeat(50, (j) =>
      repeat(5 + Math.floor(5 * sin(j * 23) + 4), (n) =>
        circle(30 + j * 9, 180 - n * 10, 3, n > 7 ? '#779bff' : 'white'),
      ),
    );
  return (
    label(250, 80, 'Attendance.csv') +
    label(250, 130, 'ID      /      STATUS') +
    label(250, 170, '07      /     PRESENT')
  );
}
projects.forEach(([category, title, desc, a, b, repo, buttons, captions], i) => {
  const article = document.createElement('article');
  article.id = 'p' + (i + 1);
  article.innerHTML = `<figure><small>${['System overview', 'Illustrative ranking', 'Synthetic example', 'Input demonstration'][i]}</small>${i === 3 ? '<canvas id="ink" width="500" height="250" aria-label="Sketch a letter or use Sample A"></canvas>' : '<svg viewBox="0 0 500 250" aria-hidden="true"></svg>'}<div>${buttons.map((t) => '<button>' + t + '</button>').join(' ')}</div><figcaption aria-live="polite">${captions[0]}</figcaption></figure><div><small>0${i + 1} / ${category}</small><h3>${title}</h3><p>${desc}</p><div class="actions"><a href="https://github.com/${repo}" aria-label="View ${title} on GitHub">View code</a></div><details><summary aria-label="Case study for ${title}">Case study</summary><p>${a}</p><p>${b}</p></details></div>`;
  $('#projects').append(article);
  const keys = article.querySelectorAll('button');
  if (i === 0)
    article
      .querySelector('h3 + p')
      .insertAdjacentHTML(
        'afterend',
        '<div class="scores" aria-label="Evaluation and testing"><span><strong>0.83</strong>ROC-AUC</span><span><strong>67%</strong>Attrition recall</span><span><strong>50</strong>Tests</span></div>',
      );
  if (i === 1) return searchLab(article);
  article.querySelector('figure').setAttribute('aria-label', title + ' demonstration');
  if (i === 3) return ink(keys);
  function select(k) {
    keys.forEach((button, j) => button.setAttribute('aria-pressed', j === k));
    article.querySelector('svg').innerHTML = diagram(i, k);
    article.querySelector('figcaption').textContent = captions[k];
  }
  keys.forEach((button, j) => (button.onclick = () => select(j)));
  select(0);
});
function ink([pixel, clear, sample]) {
  const canvas = $('#ink'),
    c = canvas.getContext('2d'),
    mini = document.createElement('canvas');
  const fig = canvas.parentElement;
  fig.querySelector('div').insertAdjacentHTML('beforeend', ' <button disabled>Undo</button>');
  const undo = fig.querySelector('div button:last-child');
  canvas.insertAdjacentHTML(
    'afterend',
    '<label class="resolution">Grid size <input type="range" min="8" max="48" value="20"><output>40 × 20</output></label>',
  );
  const slider = fig.querySelector('input'),
    readout = fig.querySelector('output');
  const history = [];
  let original = null,
    active = null;
  c.strokeStyle = '#2447ff';
  c.lineWidth = 17;
  c.lineCap = c.lineJoin = 'round';
  const snapshot = () => c.getImageData(0, 0, 500, 250);
  function remember() {
    history.push(original || snapshot());
    if (history.length > 15) history.shift();
    undo.disabled = false;
  }
  function reset() {
    original = null;
    pixel.textContent = 'Pixelate';
    pixel.setAttribute('aria-pressed', 'false');
  }
  function raster() {
    const n = Number(slider.value);
    readout.textContent = n * 2 + ' × ' + n;
    if (!original) return;
    c.putImageData(original, 0, 0);
    mini.width = n * 2;
    mini.height = n;
    mini.getContext('2d').drawImage(canvas, 0, 0, n * 2, n);
    c.clearRect(0, 0, 500, 250);
    c.imageSmoothingEnabled = false;
    c.drawImage(mini, 0, 0, 500, 250);
  }
  slider.oninput = () => {
    if (!original) pixel.click();
    else raster();
  };
  pixel.onclick = () => {
    if (original) {
      c.putImageData(original, 0, 0);
      reset();
      return;
    }
    original = snapshot();
    pixel.textContent = 'Original';
    pixel.setAttribute('aria-pressed', 'true');
    raster();
  };
  clear.onclick = () => {
    remember();
    reset();
    c.clearRect(0, 0, 500, 250);
  };
  function example() {
    c.stroke(new Path2D('M170 215 Q209 111 253 31 Q260 18 326 218 M181 153 L314 142'));
  }
  sample.onclick = () => {
    clear.click();
    example();
  };
  undo.onclick = () => {
    if (!history.length) return;
    reset();
    c.putImageData(history.pop(), 0, 0);
    undo.disabled = !history.length;
  };
  example();
  const pos = (e) => [
    (500 * e.offsetX) / canvas.clientWidth,
    (250 * e.offsetY) / canvas.clientHeight,
  ];
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    active = e.pointerId;
    canvas.setPointerCapture(active);
    if (original) pixel.click();
    remember();
    c.beginPath();
    c.moveTo(...pos(e));
    c.lineTo(...pos(e));
    c.stroke();
  };
  canvas.onpointermove = (e) => {
    if (active === e.pointerId) {
      c.lineTo(...pos(e));
      c.stroke();
    }
  };
  canvas.onlostpointercapture = () => (active = null);
}
const links = document.querySelectorAll('nav a');
function track() {
  let current =
    scrollY < 60
      ? 0
      : scrollY + innerHeight >= document.documentElement.scrollHeight - 4
        ? 3
        : $('#about').getBoundingClientRect().top < innerHeight * 0.4
          ? 2
          : $('#work').getBoundingClientRect().top < innerHeight * 0.4
            ? 1
            : 0;
  links.forEach((a, i) =>
    i === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'),
  );
}
addEventListener('scroll', track, { passive: true });
track();

// Small, transparent document collection. Query expansion is deliberately local.
function searchLab(article) {
  const panel = article.querySelector('figure');
  panel.innerHTML =
    '<small>Live search · 6 sample documents</small><div class="searchLab"><label>Search titles<input type="search" maxlength="70" value="car repair" placeholder="Try bike repair"></label><ol></ol></div><div><button>Exact terms</button> <button>With synonyms</button></div><figcaption aria-live="polite"></figcaption><p class="hint">This browser demo uses TF-IDF and a small synonym list. The original project uses Word2Vec for semantic search.</p>';
  const input = panel.querySelector('input'),
    list = panel.querySelector('ol'),
    caption = panel.querySelector('figcaption'),
    buttons = panel.querySelectorAll('button');
  let expand = false;
  function rank() {
    const { query, scores } = rankTitles(input.value, expand);
    list.innerHTML = scores
      .slice(0, 3)
      .map(
        ({ title, score }) =>
          `<li style="--score:${score * 100}%">${title}<output>${score.toFixed(2)}</output></li>`,
      )
      .join('');
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', !!i === expand));
    caption.textContent = !query.length
      ? 'Type a word to rank the titles.'
      : scores[0].score
        ? 'Top three by cosine similarity. ' +
          (expand
            ? 'Related words count as one term.'
            : 'Only shared words contribute to the score.')
        : 'No matching terms. Try “vehicle” or “bike repair”.';
  }
  input.oninput = rank;
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        expand = !!i;
        rank();
      }),
  );
  rank();
}
const copy = $('#copy');
let reset;
copy.onclick = async () => {
  const link = copy.previousElementSibling;
  try {
    await navigator.clipboard.writeText(link.textContent);
    copy.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(link);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.textContent = 'Email selected';
  }
  clearTimeout(reset);
  reset = setTimeout(() => (copy.textContent = 'Copy email'), 2200);
};
