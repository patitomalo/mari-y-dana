/* El sitio envía contadores, sin URL, identificadores de foto ni contenido. */
(()=>{
  if(location.origin!=='https://mari-and-dana.com'||navigator.webdriver)return;
  const api='https://7zkkd94dvj.execute-api.us-east-2.amazonaws.com/actividad';
  const key='dm-actividad';
  const page=document.currentScript.dataset.page;
  let local, timer, pending={page};
  function visitor(){
    let prev=local;
    try{prev=JSON.parse(localStorage.getItem(key))||prev;}catch{}
    const now=Date.now(), day=new Date(now-10800000).toISOString().slice(0,10);
    const reuse=/^[a-f0-9]{32}$/.test(prev?.id)&&now-prev.last<30*86400000;
    const id=reuse?prev.id:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
    local={day,id,last:now};
    try{localStorage.setItem(key,JSON.stringify(local));}catch{}
    return {browser:id,visit:!reuse||prev.day!==day||now-prev.last>=1800000};
  }
  function flush(){
    clearTimeout(timer);
    if(!Object.keys(pending).length)return;
    const body=JSON.stringify({...visitor(),...pending});
    pending={};
    fetch(api,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{});
  }
  function count(type){
    pending[type]=(pending[type]||0)+1;
    if(pending[type]>=40||type!=='opens')flush();
    else if(pending[type]===1)timer=setTimeout(flush,4500);
  }
  document.addEventListener('foto-abierta',()=>count('opens'));
  document.getElementById('btn-zip')?.addEventListener('click',()=>count('zip'));
  document.getElementById('visor-bajar')?.addEventListener('click',()=>count('downloads'));
  function enter(){
    if(document.visibilityState!=='visible')return;
    pending.opens??=0;
    flush();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?flush():enter());
  window.addEventListener('pagehide',flush);
  enter();
})();
