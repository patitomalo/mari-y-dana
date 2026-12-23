(()=>{
  const el=id=>document.getElementById(id);
  const periods=document.querySelectorAll('[data-n]');
  const zone='America/Montevideo';
  const format=(date,options)=>new Date(date).toLocaleString('es-UY',{timeZone:zone,...options});
  const label=day=>format(day+'T12:00:00Z',{day:'numeric',month:'short'});
  const number=n=>n.toLocaleString('es-UY');
  const fields=['visits','opens','downloads','zip','searches','found'];
  let code='',data,request,lastAction=0,n=7,selected;
  function lock(message=''){
    request?.abort();
    request=data=selected=null;
    code=el('code').value='';
    el('panel').hidden=true;
    el('gate').hidden=false;
    el('enter').disabled=el('refresh').disabled=false;
    el('error').textContent=message;
    el('plot').replaceChildren();
    el('sections').replaceChildren();
    for(const id of [...fields,'frequency','views','peak','best','average','rate','misses','coverage','visitors','period','selected','since','updated'])el(id).textContent='';
  }
  function chart(days){
    const plot=el('plot');
    plot.replaceChildren();
    el('trend').hidden=days.length<2;
    if(days.length<2)return;
    const max=Math.max(1,...days.map(([,v])=>v.visits||0));
    const svgNode=name=>document.createElementNS('http://www.w3.org/2000/svg',name);
    days.forEach(([day,v],i)=>{
      const button=document.createElement('button'),svg=svgNode('svg'),rect=svgNode('rect');
      const count=v.visits||0,height=count?Math.max(2,count/max*100):0;
      const description=label(day)+' · '+number(count)+(count===1?' visita':' visitas');
      svg.setAttribute('viewBox','0 0 10 100');
      svg.setAttribute('preserveAspectRatio','none');
      rect.setAttribute('y',100-height);
      rect.setAttribute('width',10);
      rect.setAttribute('height',height);
      svg.append(rect);
      button.append(svg,days.length<=12||i%5===0?day.slice(-2):'\u00a0');
      button.setAttribute('aria-label',description);
      button.title=description;
      button.onclick=()=>{
        selected=day;
        for(const b of plot.children)b.setAttribute('aria-pressed',b===button);
        el('selected').textContent=description;
      };
      plot.append(button);
    });
    const index=days.findIndex(([day])=>day===selected);
    plot.children[index<0?days.length-1:index].click();
  }
  function render(){
    const days=Object.entries(data.days).filter(([day])=>day>=data.since.slice(0,10)).sort(([a],[b])=>a.localeCompare(b)).slice(-n);
    for(const b of periods)b.setAttribute('aria-pressed',Number(b.dataset.n)===n);
    const sum=key=>days.reduce((total,[,row])=>total+(row[key]||0),0);
    const ratio=(a,b)=>b?(a/b).toLocaleString('es-UY',{maximumFractionDigits:1}):'—';
    for(const field of fields)el(field).textContent=number(sum(field));
    // Si el día de la visita anterior cae en el período, ya contamos ese navegador.
    let visitors=sum('visitors');
    days.forEach(([,row],i)=>{
      for(let gap=1;gap<=i;gap++)visitors-=row['gap'+gap]||0;
    });
    el('visitors').textContent=number(visitors);
    el('frequency').textContent=ratio(sum('visits'),visitors);
    el('average').textContent=ratio(sum('opens'),sum('visits'));
    el('rate').textContent=sum('searches')?ratio(100*sum('found'),sum('searches'))+' %':'—';
    el('misses').textContent=number(sum('searches')-sum('found'));
    const best=days.reduce((a,b)=>(b[1].visits||0)>(a[1].visits||0)?b:a);
    el('best').textContent=best[1].visits?label(best[0]):'—';
    const hours=Array.from({length:24},(_,i)=>sum('h'+String(i).padStart(2,'0')));
    const peak=Math.max(...hours);
    el('peak').textContent=peak?String(hours.indexOf(peak)).padStart(2,'0')+':00':'—';
    const pages={album:'Álbum',invite:'Invitación',guide:'Guía de viaje',food:'Dónde comer'};
    const ordered=Object.keys(pages).sort((a,b)=>sum(b)-sum(a));
    const views=ordered.reduce((total,k)=>total+sum(k),0);
    el('views').textContent=views||!sum('visits')?number(views):'—';
    const sections=el('sections');
    sections.replaceChildren();
    for(const k of ordered){
      const row=document.createElement('div'),bar=document.createElement('progress'),value=document.createElement('strong');
      bar.max=views||1;
      bar.value=sum(k);
      bar.setAttribute('aria-label',pages[k]);
      value.textContent=number(sum(k));
      row.append(pages[k],bar,value);
      sections.append(row);
    }
    if(!views)sections.textContent='Todavía no hay vistas registradas para este período.';
    el('coverage').textContent=days[0][0]==='2026-12-23'
      ?'El 23 de diciembre empezamos midiendo solo el álbum. Las vistas de página y los horarios son parciales ese día.'
      :'Las vistas de página excluyen el panel privado.';
    el('period').textContent=days.length===1?'Hoy, '+label(days[0][0]):label(days[0][0])+' – '+label(days.at(-1)[0]);
    el('since').textContent='Medición desde el '+format(data.since,{dateStyle:'medium',timeStyle:'short'})+' · Hora de Uruguay';
    chart(days);
  }
  async function load(){
    if(request||!code)return;
    const controller=request=new AbortController();
    const timer=setTimeout(()=>controller.abort(),15000);
    el('enter').disabled=el('refresh').disabled=true;
    el('error').textContent='';
    try{
      const response=await fetch('https://7zkkd94dvj.execute-api.us-east-2.amazonaws.com/panel',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code}),
        signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'
      });
      if(request!==controller)return;
      if(response.status===401)return lock('Código incorrecto. Probá de nuevo.');
      if(response.status===429)return lock('Demasiados intentos. Esperá unos minutos.');
      if(!response.ok)throw Error();
      const result=await response.json();
      if(request!==controller)return;
      data=result;
      render();
      el('updated').textContent='Actualizado a las '+format(Date.now(),{timeStyle:'short'});
      el('gate').hidden=true;
      el('panel').hidden=false;
    }catch{
      if(request!==controller)return;
      if(el('panel').hidden)lock('No se pudo abrir el panel. Volvé a intentar.');
      else el('updated').textContent='Falló la actualización. Se muestran los últimos datos.';
    }finally{
      clearTimeout(timer);
      if(request===controller){
        request=null;
        el('enter').disabled=el('refresh').disabled=false;
      }
    }
  }
  el('access').onsubmit=e=>{
    e.preventDefault();
    if(request)return;
    code=el('code').value.toUpperCase().replace(/[\s-]/g,'');
    el('code').value='';
    lastAction=Date.now();
    if(code)load();else lock('Ingresá el código.');
  };
  for(const b of periods)b.onclick=()=>{n=Number(b.dataset.n);selected=null;render();};
  el('exit').onclick=()=>lock();
  el('refresh').onclick=load;
  const expired=()=>code&&Date.now()-lastAction>=1200000;
  for(const type of ['pointerdown','keydown','scroll'])document.addEventListener(type,()=>{
    if(expired())lock();else lastAction=Date.now();
  });
  function tick(){
    if(expired())lock('Sesión cerrada por inactividad.');
    else if(data&&!document.hidden)load();
  }
  setInterval(tick,60000);
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pagehide',()=>lock());
})();
