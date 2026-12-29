const Matcher = (() => {
  const OPTIONAL = new Set(['private', 'limited']);
  const ALIAS = { pvt: 'private', ltd: 'limited' };
  const clean = s => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim()
    .split(' ').filter(Boolean).map(w => ALIAS[w] || w);
  const core = words => { const c = words.filter(w => !OPTIONAL.has(w)); return c.length ? c : words; };
  const allowed = n => n < 4 ? 0 : n < 7 ? 1 : 2;

  // Edit distance where swapping two neighbouring letters counts as one mistake
  function distance(a, b) {
    let prev2 = [], prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
          row[j] = Math.min(row[j], prev2[j - 2] + 1);
      }
      prev2 = prev; prev = row;
    }
    return prev[b.length];
  }

  // Distance to a whole word, or to its beginning (half-typed word)
  function typoCost(q, w) {
    let best = distance(q, w);
    for (let n = q.length - 1; n <= q.length + 1; n++)
      if (q.length >= 4 && n < w.length) best = Math.min(best, distance(q, w.slice(0, n)));
    return best;
  }

  function matchName(query, name) {
    const q = clean(query), n = clean(name);
    if (!q.length || !n.length) return null;
    const need = core(q), have = core(n);
    const extra = q.filter(w => OPTIONAL.has(w) && !n.includes(w)).length;
    if (q.join(' ') === n.join(' ')) return { exact: true, edits: 0, extra: 0 };
    if (need.join(' ') === have.join(' ')) return { exact: true, edits: 0, extra: extra + 1 };

    let edits = 0, ok = true;
    for (const w of need) {
      if (n.some(x => x.startsWith(w))) continue;
      const best = Math.min(...n.map(x => typoCost(w, x)));
      if (best > allowed(w.length)) { ok = false; break; }
      edits += best;
    }
    if (ok) return { exact: false, edits, extra };

    // Missing or extra spaces: compare with the spaces removed
    const a = need.join(''), b = have.join('');
    if (a.length < 4) return null;
    if (b.startsWith(a)) return { exact: false, edits: 0, extra };
    const cost = typoCost(a, b);
    return cost <= allowed(a.length) ? { exact: false, edits: cost, extra } : null;
  }

  const squash = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const looksLikeNumber = s => {
    const c = squash(s);
    return /^[UL]\d/.test(c) || (c.length >= 4 && c.replace(/\D/g, '').length / c.length >= 0.5);
  };

  function matchNumber(query, number) {
    const q = squash(query);
    if (q === number) return { tier: 1, edits: 0, why: 'Exact company number' };
    if (q.length >= 4 && number.includes(q)) return { tier: 4, edits: 0, why: 'Part of company number' };
    if (q.length >= 19) {
      const d = distance(q, number);
      if (d <= 2) return { tier: 5, edits: d, why: 'Close match: number differs, please check it' };
    }
    return null;
  }

  function matchCompany(query, c) {
    if (looksLikeNumber(query)) {
      const m = matchNumber(query, c.number);
      return m && { ...m, extra: 0, old: 0 };
    }
    const found = [['name', c.name], ['old name', c.oldName]].map(([field, text], old) => {
      const m = text && matchName(query, text);
      if (!m) return null;
      const tier = m.exact ? 2 + old : m.edits ? 5 : 4;
      const kind = m.exact ? 'Exact' : m.edits ? 'Similar spelling of' : 'Matched';
      const why = `${kind} ${field}` + (old ? `: ${text}` : '');
      return { tier, edits: m.edits, extra: m.extra, old, why };
    }).filter(Boolean);
    return found.sort(compare)[0] || null;
  }

  const compare = (a, b) => a.tier - b.tier || a.edits - b.edits || a.extra - b.extra || a.old - b.old;
  const active = c => c.status === 'Active' ? 0 : 1;

  function search(companies, query, { state = '', status = '' } = {}) {
    const typed = query.trim();
    const all = companies.map(c => ({ c, m: typed ? matchCompany(typed, c) : { tier: 0, edits: 0, extra: 0, old: 0, why: '' } }))
      .filter(r => r.m)
      .sort((x, y) => compare(x.m, y.m) || active(x.c) - active(y.c) || x.c.name.localeCompare(y.c.name));
    const results = all.filter(({ c }) => (!state || c.state === state) && (!status || c.status === status));
    return { results, hidden: all.length - results.length };
  }
  return { search };
})();
if (typeof module !== 'undefined') module.exports = Matcher;
