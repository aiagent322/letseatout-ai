/* Shared opt-in editorial stars. Consumers have no rating controls. */
export function marketSlug(path) {
  const m = /^\/([a-z0-9][a-z0-9-]*)(?:\/|\/index\.html)?$/.exec(path);
  return m ? m[1] : null;
}
export function recordQueries(r) {
  const main = [r.name,r.address,r.city,r.state].join(' ');
  return [main,main+' '+(r.zip||'')];
}
export function buildLookup(records) {
  const lookup = new Map();
  const ids = new Map();
  for (const r of records) if (typeof r.id==='string' && r.id) ids.set(r.id,(ids.get(r.id)||0)+1);
  for (const r of records) {
    const eligible = typeof r.id==='string' && r.id && ids.get(r.id)===1;
    for (const q of new Set(recordQueries(r))) {
      if (lookup.has(q)) lookup.set(q,null);
      else lookup.set(q,eligible?r.id:null);
    }
  }
  return lookup;
}
export function validStars(n) { return Number.isInteger(n) && n>=1 && n<=5; }
export async function init(records) {
  const market = marketSlug(location.pathname);
  const grid = document.getElementById('listingGrid');
  if (!market || !grid || !Array.isArray(records)) return;
  let ratings;
  try {
    const res = await fetch('/api/editorial-ratings?market='+encodeURIComponent(market),{cache:'no-store'});
    if (!res.ok) return;
    ratings = (await res.json()).ratings;
    if (!ratings || typeof ratings!=='object') return;
  } catch { return; }
  if (!Object.values(ratings).some(validStars)) return;
  const lookup=buildLookup(records);
  const draw=()=>{
    for (const card of grid.querySelectorAll('.listing-card')) {
      const a=card.querySelector('.card-map-link');
      if (!a || card.querySelector('.leo-editorial-rating')) continue;
      let id;
      try { id=lookup.get(new URL(a.href).searchParams.get('query')); } catch { continue; }
      const n=id && Object.hasOwn(ratings,id) ? ratings[id] : null;
      if (!validStars(n)) continue;
      const h=card.querySelector('.card-body h3');
      if (!h) continue;
      const rating=document.createElement('div');
      rating.className='leo-editorial-rating';
      rating.setAttribute('aria-label','Local Editor Rating: '+n+' out of 5 stars');
      const stars=document.createElement('span');
      stars.className='leo-editorial-stars';
      stars.setAttribute('aria-hidden','true');
      stars.textContent='★'.repeat(n)+'☆'.repeat(5-n);
      const label=document.createElement('span');
      label.textContent='Local Editor Rating';
      label.setAttribute('aria-hidden','true');
      rating.append(stars,label);
      h.insertAdjacentElement('afterend',rating);
    }
  };
  draw();
  new MutationObserver(draw).observe(grid,{childList:true,subtree:true});
}
