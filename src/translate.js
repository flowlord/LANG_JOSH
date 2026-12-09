// Logique de traduction reprise à l'identique de la version précédente.
export function traduire(texte, dict) {
  if (!dict) return texte;

  let t = texte;
  for (const a of ["'", '’']) {
    t = t.split(a).join(' ' + a + ' ');
  }
  t = t.replace(/\s+/g, ' ').trim();

  const tokens = t.match(/[\wÀ-ÿ]+|[^\wÀ-ÿ\s]|\s+/g) || [];
  const res = [];

  for (const token of tokens) {
    if (/^\s+$/.test(token) || !/[\wÀ-ÿ]/.test(token)) {
      res.push(token);
    } else if (/^\d+$/.test(token)) {
      res.push(token);
    } else {
      const lower = token.toLowerCase();
      if (dict[lower]) {
        let tr = dict[lower];
        if (token === token.toUpperCase() && token.length > 1) {
          tr = tr.toUpperCase();
        } else if (token[0] === token[0].toUpperCase()) {
          tr = tr.charAt(0).toUpperCase() + tr.slice(1);
        }
        res.push(tr);
      } else {
        res.push(token);
      }
    }
  }

  let s = res.join('');
  for (const a of ["'", '’']) {
    s = s.replace(new RegExp(' ' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' ', 'g'), a);
  }
  return s;
}
