export default function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  res.setHeader('Access-Control-Allow-Origin', '*');

  // Health check
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true });
  }

  const { flavour, size, eggless, tiers } = req.body || {};

  const catalogue = {
    'chocolate fudge':   { '500g': 580,  '1kg': 1100 },
    'chocolate':         { '500g': 580,  '1kg': 1100 },
    'red velvet':        { '500g': 620,  '1kg': 1180 },
    'mango coconut':     { '500g': 550,  '1kg': 1050 },
    'mango':             { '500g': 550,  '1kg': 1050 },
    'hazelnut praline':  { '500g': 650,  '1kg': 1250 },
    'hazelnut':          { '500g': 650,  '1kg': 1250 },
    'lemon zest':        { '500g': 580,  '1kg': 1100 },
    'lemon':             { '500g': 580,  '1kg': 1100 },
    'black forest':      { '500g': 600,  '1kg': 1150 },
    'vanilla':           { '500g': 520,  '1kg': 1000 },
  };

  const sizeKey = (size || '1kg').toLowerCase().replace(/\s/g, '');
  const flavourKey = Object.keys(catalogue).find(k =>
    (flavour || '').toLowerCase().includes(k)
  );

  if (!flavourKey) {
    return res.status(200).json({
      error: true,
      message: `Sorry, we don't have "${flavour}" in our catalogue. Available flavours: Chocolate Fudge, Red Velvet, Mango Coconut, Hazelnut Praline, Lemon Zest, Black Forest.`
    });
  }

  const prices = catalogue[flavourKey];
  const validSize = prices[sizeKey] ? sizeKey : '1kg';
  let total = prices[validSize];

  // Eggless surcharge
  if (eggless === true || eggless === 'true') total += 80;

  // Extra tier surcharge
  const tierCount = parseInt(tiers) || 1;
  if (tierCount > 1) total += (tierCount - 1) * 400;

  return res.status(200).json({
    flavour: flavourKey,
    size: validSize,
    eggless: eggless === true || eggless === 'true',
    tiers: tierCount,
    price: total,
    currency: '₹',
    display: `₹${total.toLocaleString('en-IN')}`
  });
}
