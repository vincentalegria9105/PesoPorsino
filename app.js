const $=id=>document.getElementById(id);
const STORAGE_KEY='pesoporcino_data_v2';
let pigs=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
let selectedId=null, unit='kg';
const today=()=>{const d=new Date();const y=d.getFullYear();const m=String(d.getMonth()+1).padStart(2,'0');const day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`;};
$('weightDate').value=today();

function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(pigs));render();}
function currentPig(){return pigs.find(p=>p.id===selectedId);}
function kgToLb(kg){return kg*2.2046226218;}
function fmt(kg){return `${(unit==='kg'?kg:kgToLb(kg)).toFixed(1)} ${unit}`;}
function estimate(girth,length){return (girth*girth*length)/14450;}
function render(){
  $('pigCount').textContent=pigs.length;
  $('recordCount').textContent=pigs.reduce((n,p)=>n+p.weights.length,0);
  $('pigList').innerHTML='';
  $('emptyPigs').classList.toggle('hidden',pigs.length>0);
  pigs.forEach(p=>{
    const latest=p.weights[p.weights.length-1];
    const b=document.createElement('button');b.className='pig-item'+(p.id===selectedId?' selected':'');
    b.innerHTML=`<span><strong></strong><small></small></span><strong class="weight"></strong>`;
    b.querySelector('strong').textContent=p.name;
    b.querySelector('small').textContent=[p.breed,p.weights.length+' registros'].filter(Boolean).join(' · ');
    b.querySelector('.weight').textContent=latest?`${latest.kg.toFixed(1)} kg`:'Sin peso';
    b.onclick=()=>{selectedId=p.id;render();};
    $('pigList').appendChild(b);
  });
  const p=currentPig();$('pigDetails').classList.toggle('hidden',!p);
  if(p)renderDetails(p);
}
function renderDetails(p){
  $('detailName').textContent=p.name;
  $('detailMeta').textContent=[p.breed,p.notes].filter(Boolean).join(' · ')||'Sin información adicional';
  $('latestWeight').textContent=p.weights.length?fmt(p.weights[p.weights.length-1].kg):'—';
  $('pigRecordCount').textContent=p.weights.length;
  $('weightHistory').innerHTML='';
  $('emptyHistory').classList.toggle('hidden',p.weights.length>0);
  [...p.weights].reverse().forEach(w=>{
    const row=document.createElement('div');row.className='history-row';
    const left=document.createElement('span');left.textContent=w.date;
    const right=document.createElement('strong');right.textContent=fmt(w.kg);
    row.append(left,right);$('weightHistory').appendChild(row);
  });
  drawChart(p.weights);
}
function drawChart(weights){
 const c=$('weightChart'),ctx=c.getContext('2d'),dpr=window.devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;
 c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const css=getComputedStyle(document.body),line=css.getPropertyValue('--line'),green=css.getPropertyValue('--green'),muted=css.getPropertyValue('--muted');
 if(!weights.length){ctx.fillStyle=muted;ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillText('Agrega registros para ver la evolución',w/2,h/2);return;}
 const vals=weights.map(x=>unit==='kg'?x.kg:kgToLb(x.kg)),min=Math.min(...vals),max=Math.max(...vals),range=Math.max(max-min,1);
 const pad={l:35,r:12,t:18,b:28},cw=w-pad.l-pad.r,ch=h-pad.t-pad.b;
 ctx.strokeStyle=line;ctx.lineWidth=1;for(let i=0;i<4;i++){let y=pad.t+ch*i/3;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();}
 ctx.fillStyle=muted;ctx.font='10px system-ui';ctx.textAlign='right';ctx.fillText(max.toFixed(1),pad.l-6,pad.t+4);ctx.fillText(min.toFixed(1),pad.l-6,pad.t+ch);
 const pts=vals.map((v,i)=>({x:pad.l+(weights.length===1?cw/2:i*cw/(weights.length-1)),y:pad.t+ch-(v-min)/range*ch}));
 ctx.strokeStyle=green;ctx.lineWidth=3;ctx.lineJoin='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
 pts.forEach(p=>{ctx.fillStyle=green;ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill();});
 ctx.textAlign='left';ctx.fillStyle=muted;ctx.fillText(weights[0].date.slice(5),pad.l,h-7);ctx.textAlign='right';ctx.fillText(weights[weights.length-1].date.slice(5),w-pad.r,h-7);
}
$('addPigBtn').onclick=()=>{$('pigForm').reset();$('pigDialog').showModal();};
$('closeDialog').onclick=()=>$('pigDialog').close();
$('pigForm').onsubmit=e=>{e.preventDefault();const name=$('pigId').value.trim();if(!name)return;
 const p={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,breed:$('pigBreed').value.trim(),notes:$('pigNotes').value.trim(),weights:[]};
 pigs.push(p);selectedId=p.id;$('pigDialog').close();save();};
$('weightForm').onsubmit=e=>{e.preventDefault();const p=currentPig();if(!p)return;
 const manual=parseFloat($('manualWeight').value),g=parseFloat($('girth').value),l=parseFloat($('length').value);
 let kg;if(Number.isFinite(manual)&&manual>0)kg=manual;else if(g>0&&l>0)kg=estimate(g,l);else return alert('Introduce el peso manual o las dos medidas.');
 p.weights.push({date:$('weightDate').value||today(),kg});p.weights.sort((a,b)=>a.date.localeCompare(b.date));
 $('weightForm').reset();$('weightDate').value=today();save();};
$('deletePigBtn').onclick=()=>{const p=currentPig();if(p&&confirm(`¿Eliminar ${p.name} y todo su historial?`)){pigs=pigs.filter(x=>x.id!==p.id);selectedId=null;save();}};
$('calcForm').onsubmit=e=>{e.preventDefault();const kg=estimate(parseFloat($('calcGirth').value),parseFloat($('calcLength').value));$('calcResult').classList.remove('hidden');$('calcResult').innerHTML=`Peso estimado<strong>${kg.toFixed(1)} kg · ${kgToLb(kg).toFixed(1)} lb</strong>`;};
document.querySelectorAll('.unit-btn').forEach(b=>b.onclick=()=>{unit=b.dataset.unit;document.querySelectorAll('.unit-btn').forEach(x=>x.classList.toggle('active',x===b));const p=currentPig();if(p)renderDetails(p);});
function applyTheme(light){document.body.classList.toggle('light',light);$('themeBtn').textContent=light?'🌙 Modo oscuro':'☀️ Modo claro';$('themeBtn').setAttribute('aria-label',light?'Cambiar al modo oscuro':'Cambiar al modo claro');$('themeBtn').setAttribute('aria-pressed',String(light));document.querySelector('meta[name="theme-color"]').content=light?'#f2f6f2':'#050705';localStorage.setItem('pesoporcino_theme',light?'light':'dark');if(currentPig())drawChart(currentPig().weights);}
$('themeBtn').onclick=()=>applyTheme(!document.body.classList.contains('light'));
applyTheme(localStorage.getItem('pesoporcino_theme')==='light');
window.addEventListener('resize',()=>{if(currentPig())drawChart(currentPig().weights);});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
render();


// Copias de seguridad: exporta e importa sin cambiar la clave de almacenamiento.
$('exportBackupBtn').onclick=()=>{
  const backup={app:'PesoPorcino',version:1,exportedAt:new Date().toISOString(),pigs};
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download='PesoPorcino-copia-'+today()+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  $('backupStatus').textContent='Copia descargada. Guarda ese archivo en un lugar seguro.';
};
$('importBackupBtn').onclick=()=>$('backupFile').click();
$('backupFile').onchange=async e=>{
  const file=e.target.files&&e.target.files[0];
  if(!file)return;
  try{
    const parsed=JSON.parse(await file.text());
    const incoming=Array.isArray(parsed)?parsed:parsed.pigs;
    const valid=Array.isArray(incoming)&&incoming.every(p=>
      p&&typeof p.id==='string'&&typeof p.name==='string'&&Array.isArray(p.weights)&&
      p.weights.every(w=>w&&typeof w.date==='string'&&Number.isFinite(Number(w.kg))&&Number(w.kg)>0)
    );
    if(!valid)throw new Error('El archivo no tiene el formato de una copia válida de PesoPorcino.');
    if(!confirm('Restaurar esta copia reemplazará los datos actuales de este teléfono. ¿Continuar?'))return;
    pigs=incoming.map(p=>({...p,breed:p.breed||'',notes:p.notes||'',weights:p.weights.map(w=>({date:w.date,kg:Number(w.kg)}))}));
    selectedId=null;
    localStorage.setItem(STORAGE_KEY,JSON.stringify(pigs));
    render();
    $('backupStatus').textContent='Copia restaurada correctamente. Tus cerdos e historiales ya están cargados.';
  }catch(err){
    alert(err.message||'No se pudo leer la copia.');
    $('backupStatus').textContent='No se restauró nada. Comprueba que seleccionaste una copia de PesoPorcino.';
  }finally{
    e.target.value='';
  }
};
