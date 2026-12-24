// Local demo corpus and cosine ranking, shared by the browser and Node tests.
function rankTitles(value, expand = false) {
  const docs = [
    'Car repair manual',
    'Fixing vehicles',
    'Car insurance',
    'Bike maintenance',
    'Bicycle insurance',
    'Vehicle maintenance',
  ];
  const synonyms = {
    car: 'vehicle',
    vehicles: 'vehicle',
    cars: 'vehicle',
    fix: 'repair',
    fixing: 'repair',
    repairs: 'repair',
    maintenance: 'repair',
    bike: 'bicycle',
    bikes: 'bicycle',
  };
  const terms = (str) =>
    (str.toLowerCase().match(/[a-z0-9]+/g) || []).map((w) =>
      expand && Object.hasOwn(synonyms, w) ? synonyms[w] : w,
    );
  const corpus = docs.map(terms),
    query = terms(value);
  const vocab = [...new Set([...corpus.flat(), ...query])];
  const weights = vocab.map(
    (t) => 1 + Math.log((1 + docs.length) / (1 + corpus.filter((d) => d.includes(t)).length)),
  );
  function vector(words) {
    const v = vocab.map((t, i) => weights[i] * words.filter((w) => w === t).length);
    const length = Math.hypot(...v) || 1;
    return v.map((n) => n / length);
  }
  const q = vector(query);
  const scores = corpus
    .map((d, i) => ({ title: docs[i], score: vector(d).reduce((acc, n, j) => acc + n * q[j], 0) }))
    .sort((a, b) => b.score - a.score);
  return { query, scores };
}
if (typeof module !== 'undefined') module.exports = { rankTitles };
