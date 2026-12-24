import test from 'node:test';
import assert from 'node:assert/strict';
import {marketSlug,buildLookup,validStars,recordQueries} from '../assets/editorial-ratings.mjs';
import {verifyAccess,mayEdit,validChange,parseCatalog,onRequest} from '../functions/api/editorial-ratings/admin.js';
import {onRequestGet} from '../functions/api/editorial-ratings/index.js';
const r={id:'RB-1',name:'A',address:'123 Main',city:'Sedona',state:'AZ',zip:'86336'};
test('market paths and strict rating boundaries',()=>{
  assert.equal(marketSlug('/sedona/'),'sedona');assert.equal(marketSlug('/sedona/index.html'),'sedona');assert.equal(marketSlug('/'),null);
  for(const n of [1,2,3,4,5])assert(validStars(n));
  for(const n of [0,6,'5',null,3.4])assert(!validStars(n));
});
test('match both real map-query formats; fail closed on ambiguous or missing IDs',()=>{
  const [a,b]=recordQueries(r);let map=buildLookup([r]);assert.equal(map.get(a),r.id);assert.equal(map.get(b),r.id);
  assert.equal(buildLookup([r,{...r,id:'RB-2'}]).get(a),null);
  assert.equal(buildLookup([r,{...r,id:undefined}]).get(a),null);
  assert.equal(buildLookup([{...r,id:undefined}]).get(a),null);
});
test('catalog only returns stable, unique IDs; no guessed listing',()=>{
  assert.deepEqual(parseCatalog('const DATA = [\n'+JSON.stringify(r)+'\n];'),[{id:r.id,name:r.name,address:r.address,city:r.city}]);
  assert.deepEqual(parseCatalog('const DATA = [\n'+JSON.stringify(r)+','+JSON.stringify(r)+'\n];'),[]);
  assert.equal(parseCatalog('const DATA = [\n'+JSON.stringify({...r,name:'Name,]'})+',\n];')[0].name,'Name,]');
});
test('permission and explicit opt in',()=>{
  const agent=[{role:'agent',market:'sedona'}];
  assert(mayEdit(agent,'sedona'));assert(!mayEdit(agent,'baja'));assert(!mayEdit([{role:'agent',market:'*'}],'sedona'));
  assert(mayEdit([{role:'admin',market:'*'}],'baja'));
  const base={market:'sedona',id:'RB-1'};
  assert(validChange({...base,active:true,stars:5}));
  assert(validChange({...base,active:false,stars:null}));
  assert(!validChange({...base,active:true,stars:null}));assert(!validChange({...base,active:true,stars:0}));
  assert(!validChange({...base,active:'true',stars:5}));assert(!validChange({...base,market:'../baja',active:true,stars:5}));
});
test('anonymous admin requests fail closed without database access',async()=>{
  const request=new Request('https://example.com/api/editorial-ratings/admin');
  assert.equal((await onRequest({request,env:{}})).status,403);
});
test('public route strips actor metadata and invalid values; no binding fails closed',async()=>{
  const request=new Request('https://example.com/api/editorial-ratings?market=sedona');
  const env={EDITORIAL_RATINGS_DB:{prepare:sql=>{assert(sql.includes('active=1'));return {bind:()=>({all:async()=>({results:[{listing_id:'RB-1',stars:5,edited_by:'private@example.com'},{listing_id:'RB-2',stars:0}]})})}}}};
  assert.deepEqual(await (await onRequestGet({request,env})).json(),{ratings:{'RB-1':5}});
  assert.equal((await onRequestGet({request,env:{}})).status,503);
});
test('Access verifies real signature and rejects forged or expired assertions',async()=>{
  const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
  const jwk=await crypto.subtle.exportKey('jwk',pair.publicKey);jwk.kid='test';
  const env={EDITORIAL_ACCESS_ISSUER:'https://test.cloudflareaccess.com',EDITORIAL_ACCESS_AUD:'private-audience'};
  const keys=async()=>Response.json({keys:[jwk]});
  const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
  const head=enc({alg:'RS256',kid:'test'});
  const claims={iss:env.EDITORIAL_ACCESS_ISSUER,aud:[env.EDITORIAL_ACCESS_AUD],exp:Math.floor(Date.now()/1000)+60,email:'Editor@Example.com'};
  const sign=async c=>{
    const text=head+'.'+enc(c);
    const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(text));
    return text+'.'+Buffer.from(sig).toString('base64url');
  };
  const request=token=>new Request('https://example.com',{headers:{'Cf-Access-Jwt-Assertion':token}});
  const good=await sign(claims);
  assert.equal(await verifyAccess(request(good),env,keys),'editor@example.com');
  const forged=head+'.'+enc({...claims,email:'admin@example.com'})+'.'+good.split('.')[2];
  await assert.rejects(()=>verifyAccess(request(forged),env,keys));
  const expired=await sign({...claims,exp:1});
  await assert.rejects(()=>verifyAccess(request(expired),env,keys));
  const wrong=await sign({...claims,aud:['wrong']});
  await assert.rejects(()=>verifyAccess(request(wrong),env,keys));
});
