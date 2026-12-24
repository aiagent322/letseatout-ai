const slug = s => typeof s==='string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(s);
const listingId = s => typeof s==='string' && /^[A-Za-z0-9_-]{1,128}$/.test(s);
function json(data,status=200) {
  return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const decode=s=>JSON.parse(new TextDecoder().decode(bytes(s)));
// Validate Access assertion cryptographically; never trust an email header.
export async function verifyAccess(request,env,fetchKeys=fetch) {
  const issuer=env.EDITORIAL_ACCESS_ISSUER, aud=env.EDITORIAL_ACCESS_AUD;
  if (typeof issuer!=='string'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!aud) throw Error('configuration');
  const parts=(request.headers.get('Cf-Access-Jwt-Assertion')||'').split('.');
  if (parts.length!==3 || parts.some(p=>!p||!/^[A-Za-z0-9_-]+$/.test(p)) || parts.join('.').length>20000) throw Error('token');
  const [header,payload,signature]=parts, h=decode(header), p=decode(payload), now=Math.floor(Date.now()/1000);
  if (h.alg!=='RS256'||typeof h.kid!=='string'||p.iss!==issuer||
      !(Array.isArray(p.aud)?p.aud.includes(aud):p.aud===aud)||
      !Number.isFinite(p.exp)||p.exp<=now||
      (p.nbf!==undefined&&(!Number.isFinite(p.nbf)||p.nbf>now))||
      typeof p.email!=='string'||!p.email.includes('@')) throw Error('claims');
  const response=await fetchKeys(issuer+'/cdn-cgi/access/certs',{redirect:'error'});
  if (!response.ok) throw Error('keys');
  const keys=(await response.json()).keys;
  const jwk=keys?.find(k=>k.kid===h.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256'));
  if (!jwk) throw Error('key');
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(signature),new TextEncoder().encode(header+'.'+payload))) throw Error('signature');
  return p.email.trim().toLowerCase();
}
export function mayEdit(members,market) {
  return members.some(m=>(m.market===market&&['admin','agent'].includes(m.role))||(m.market==='*'&&m.role==='admin'));
}
export function parseCatalog(html) {
  const m=html.match(/(?:^|\n)\s*const DATA\s*=\s*(\[[\s\S]*?\r?\n\s*\]);/);
  if (!m) return [];
  // Some older market arrays are JSON-compatible JavaScript with trailing commas.
  // Strip only commas outside quoted strings, then parse JSON; never execute page scripts.
  const clean=m[1].replace(/"(?:\\.|[^"\\])*"|(,)(?=\s*[}\]])/g,(match,comma)=>comma?'':match);
  const records=JSON.parse(clean), counts=new Map();
  if (!Array.isArray(records)) return [];
  for (const r of records) if (listingId(r.id)) counts.set(r.id,(counts.get(r.id)||0)+1);
  return records.filter(r=>counts.get(r.id)===1).map(r=>({id:r.id,name:String(r.name||''),address:String(r.address||''),city:String(r.city||'')}));
}
async function catalog(request,env,market) {
  const url = new URL('/'+market+'/',request.url);
  const response=await env.ASSETS.fetch(url);
  if (!response.ok) return [];
  return parseCatalog(await response.text());
}
export function validChange(data) {
  return data&&slug(data.market)&&listingId(data.id)&&typeof data.active==='boolean'&&
    (data.active?Number.isInteger(data.stars)&&data.stars>=1&&data.stars<=5:
      data.stars===null||Number.isInteger(data.stars)&&data.stars>=1&&data.stars<=5);
}
export async function onRequest(context) {
  const {request,env}=context;
  if (!['GET','POST'].includes(request.method)) return json({error:'Method not allowed'},405);
  let email;
  try { email=await verifyAccess(request,env); } catch { return json({error:'Authentication required'},403); }
  try {
    const db=env.EDITORIAL_RATINGS_DB;
    const {results:members}=await db.prepare('SELECT market, role FROM editorial_members WHERE email=?').bind(email).all();
    if (!members.length) return json({error:'No editorial access'},403);
    if (request.method==='GET') {
      const market=new URL(request.url).searchParams.get('market');
      if (!market) return json({markets:members.map(m=>({market:m.market,role:m.role}))});
      if (!slug(market)||!mayEdit(members,market)) return json({error:'Market not authorized'},403);
      const records=await catalog(request,env,market);
      if (!records.length) return json({error:'No eligible restaurant IDs in this market'},404);
      const {results}=await db.prepare('SELECT listing_id,stars,active FROM editorial_ratings WHERE market=?').bind(market).all();
      const saved=new Map(results.map(r=>[r.listing_id,r]));
      return json({records:records.map(r=>({...r,stars:saved.get(r.id)?.stars??null,active:saved.get(r.id)?.active===1}))});
    }
    if (request.headers.get('Origin')!==new URL(request.url).origin ||
        !/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||'')) return json({error:'Invalid request origin or content'},403);
    let data;
    try { const body=await request.text(); if(body.length>2048) return json({error:'Request too large'},413); data=JSON.parse(body); } catch { return json({error:'Invalid JSON'},400); }
    if (!validChange(data)) return json({error:'Invalid rating'},400);
    const {market,id,stars,active}=data;
    if (!mayEdit(members,market)) return json({error:'Market not authorized'},403);
    if (!(await catalog(request,env,market)).some(r=>r.id===id)) return json({error:'Unknown restaurant'},404);
    const now=new Date().toISOString();
    await db.batch([
      db.prepare('INSERT INTO editorial_ratings(market,listing_id,stars,active,edited_by,edited_at) VALUES(?,?,?,?,?,?) ON CONFLICT(market,listing_id) DO UPDATE SET stars=excluded.stars,active=excluded.active,edited_by=excluded.edited_by,edited_at=excluded.edited_at').bind(market,id,stars,active?1:0,email,now),
      db.prepare('INSERT INTO editorial_rating_audit(market,listing_id,stars,active,edited_by,edited_at) VALUES(?,?,?,?,?,?)').bind(market,id,stars,active?1:0,email,now)
    ]);
    return json({saved:true,active,stars});
  } catch { return json({error:'Editorial service unavailable'},503); }
}
