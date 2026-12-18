// Strips MongoDB `$` operator injection keys & trims risky script brackets recursively
function sanitizeValue(val) {
  if (typeof val === 'string') {
    return val.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '').trim();
  }
  if (Array.isArray(val)) {
    return val.map(sanitizeValue);
  }
  if (val && typeof val === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(val)) {
      if (k.startsWith('$') || k.includes('.')) continue;
      clean[k] = sanitizeValue(v);
    }
    return clean;
  }
  return val;
}

function sanitizeInput(req, _res, next) {
  if (req.body) req.body = sanitizeValue(req.body);
  if (req.query) req.query = sanitizeValue(req.query);
  if (req.params) req.params = sanitizeValue(req.params);
  next();
}

module.exports = { sanitizeInput };
