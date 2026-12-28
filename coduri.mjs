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

  const normalize = value => value.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase();
  const colors = [...new Set(products.flatMap(p=>p.colors))].sort((a,b)=>b.length-a.length);
  const names = new Map(colors.map(color=>[normalize(color),color]));
  const pattern = [...names.keys()].map(name=>name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
  const colorPattern = new RegExp('\\b(?:'+pattern+')\\b','g');

  function parse(message) {
    const text = normalize(message)
      .replace(/https?:\/\/[^\s]*(?:[?&]PRODUS=|\/P\/)([A-Z\d-]+)\/?/g, ' $1 ')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/\b(\d{1,3})\s*BUC(?:ATI)?\b/g, '$1 BUC')
      .replace(/\bX(\d{1,3})\b/g, 'X $1')
      .replace(/[‐‑‒–—−]/g, '-')
      .replace(/(?:\+?40[ .-]?7|\b07)\d{2}[ .-]?\d{3}[ .-]?\d{3}\b/g, ' ')
      .replace(/\bAJ[ -]+FOTO[ -]*(?=\d)/g, 'AJFOTO')
      .replace(/\b([A-Z]+)[ \t]*-?[ \t]+(?=\d)/g,
        (match, prefix) => prefixes.has(prefix) ? prefix : match);
    // Keep suffixes together to avoid partial matches.
    const tokens = [...text.matchAll(/(?<![\p{L}\d])(?:[A-Z]+-?\d+[A-Z]*(?:-[A-Z\d]+)*|\d{3,4})(?![\p{L}\d])/gu)].filter(([t]) => /[A-Z]/.test(t) || index.has(t));
    const result = resolve(tokens.map(([code]) => code));
    const groups = new Map();
    for (const [i,match] of tokens.entries()) {
      const product = index.get(key(match[0]));
      if (!product) continue;
      const details = text.slice(match.index+match[0].length,tokens[i+1]?.index)
        .split(/\n\s*\[|\n\s*\d{1,2}[:.]/)[0];
      const variants = details.split(/\bVARIANTA\s*\d+\s*:/);
      if (variants.length>1) variants.shift();
      for (const part of variants) {
        const shades = part.match(colorPattern) || [];
        const sizes = part.match(/\b(?:TU|X{0,3}[SL]|M)(?:\/(?:X{0,3}[SL]|M))?\b/g) || [];
        const quantities = [...part.matchAll(/(?<![\w.:/])([1-9]\d{0,2})(?![\w.:/])/g)];
        const color = names.get(shades[0]) || '';
        const size = sizes[0] || '';
        const uncertain = shades.length>1 || sizes.length>1 || quantities.length>1;
        const qty = !uncertain && quantities.length ? Number(quantities[0][1]) : null;
        const id = JSON.stringify([product.code,color,size]);
        const prior = groups.get(id);
        if (prior) {
          if (qty && prior.qty) prior.qty += qty;
          else if (qty) prior.qty = qty;
          prior.uncertain ||= uncertain;
        } else groups.set(id,{product,color,size,qty,uncertain});
      }
    }
    // A code repeated by a catalog URL adds no extra piece.
    const rows = [...groups.values()].filter(row => row.color || row.size || row.qty || row.uncertain ||
      ![...groups.values()].some(other => other!==row && other.product===row.product));
    return {...result,rows};
  }
  return {parse, resolve};
}
