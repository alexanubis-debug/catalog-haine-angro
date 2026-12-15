// Keep leading zeros. Only complete catalog codes can enter the shared link.
const key = code => code.toUpperCase().replace(/[\s‐‑‒–—−-]/g, '');

export function createMatcher(products) {
  const index = new Map(products.map(product => [key(product.code), product]));
  const prefixes = new Set(products.map(p => key(p.code).match(/^[A-Z]+/)?.[0]));

  function resolve(tokens) {
    const found = new Set(), missing = new Set();
    let duplicates = 0;
    for (const token of tokens) {
      const product = index.get(key(token));
      if (!product) missing.add(token);
      else if (found.has(product)) duplicates++;
      else found.add(product);
    }
    return {products: [...found], missing: [...missing], duplicates};
  }

  function parse(message) {
    const text = message.toUpperCase()
      .replace(/[‐‑‒–—−]/g, '-')
      .replace(/(?:\+?40[ .-]?7|\b07)\d{2}[ .-]?\d{3}[ .-]?\d{3}\b/g, ' ')
      .replace(/\bAJ[ -]+FOTO[ -]*(?=\d)/g, 'AJFOTO')
      .replace(/\b([A-Z]+)[ \t]*-?[ \t]+(?=\d)/g,
        (match, prefix) => prefixes.has(prefix) ? prefix : match);
    // Keep suffixes together to avoid partial matches.
    const tokens = text.match(/(?<![\p{L}\d])(?:[A-Z]+-?\d+[A-Z]*(?:-[A-Z\d]+)*|\d{3,4})(?![\p{L}\d])/gu) || [];
    return resolve(tokens.filter(t => /[A-Z]/.test(t) || index.has(t)));
  }
  return {parse, resolve};
}
