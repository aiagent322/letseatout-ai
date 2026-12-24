const $=id=>document.getElementById(id), base='/api/editorial-ratings/admin';
let records=[];
async function api(url,options) {
  const response=await fetch(url,{...options,cache:'no-store'});
  let data;
  try{data=await response.json()}catch{throw Error('Sign in through the authorized editorial link first.')}
  if(!response.ok)throw Error(data.error||'Request failed');
  return data;
}
function status(s){$('status').textContent=s;}
function element(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function draw(){
  $('records').replaceChildren();
  const q=$('search').value.toLowerCase();
  for(const r of records.filter(r=>(r.name+' '+r.address+' '+r.city).toLowerCase().includes(q))){
    const card=element('article'), name=element('h2',r.name), address=element('p',r.address+' · '+r.city), controls=element('div');controls.className='controls';
    const label=element('label'), enabled=element('input');enabled.type='checkbox';enabled.checked=r.active;label.append(enabled,' Activate rating');
    const select=element('select');select.setAttribute('aria-label','Rating for '+r.name);select.append(new Option('Select stars',''));
    for(let n=1;n<=5;n++)select.append(new Option('★'.repeat(n)+' ('+n+')',String(n)));
    select.value=r.stars===null?'':String(r.stars);select.disabled=!r.active;
    enabled.onchange=()=>{select.disabled=!enabled.checked;};
    const button=element('button','Save');button.className='save';
    const feedback=element('span');feedback.setAttribute('role','status');
    button.onclick=async()=>{
      if(enabled.checked&&!select.value){feedback.textContent='Choose stars first.';return;}
      button.disabled=true;
      try{
        const data=await api(base,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({market:r.market,id:r.id,active:enabled.checked,stars:select.value?Number(select.value):null})});
        Object.assign(r,{active:data.active,stars:data.stars});feedback.textContent='Saved.';
      }catch(e){feedback.textContent=e.message;}finally{button.disabled=false;}
    };
    controls.append(label,select,button,feedback);card.append(name,address,controls);$('records').append(card);
  }
}
$('search').oninput=draw;
$('load').onclick=async()=>{
  const market=$('market').value.trim();records=[];draw();status('Loading…');$('load').disabled=true;
  try{const data=await api(base+'?market='+encodeURIComponent(market));records=data.records.map(r=>({...r,market}));draw();status(records.length+' eligible restaurants');}
  catch(e){status(e.message);}finally{$('load').disabled=false;}
};
try{
  const data=await api(base);$('editor').hidden=false;
  for(const m of data.markets)if(m.market!=='*')$('markets').append(new Option(m.market,m.market));
  if(data.markets.length===1&&data.markets[0].market!=='*')$('market').value=data.markets[0].market;
  status('Choose an authorized market.');
}catch(e){status(e.message);}
