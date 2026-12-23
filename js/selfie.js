function iniciarSelfie(render) {
  const expired=()=>Date.now()>=Date.parse('2027-03-23T17:00:00Z');
  if(expired())return;
  const words = {
    es: ['Encontrá tus fotos','Sacarme una selfie','Elegir una foto','Ver todas','', 'Buscando en el álbum…','No detectamos una cara. Probá con más luz.','Hay varias caras. Elegí una foto donde estés solo vos.','Detectamos tu cara, pero no encontramos una coincidencia clara. Probá con otra expresión o mejor luz.','Posibles coincidencias','No pudimos procesar la foto. Probá con otra foto en formato JPG.'],
    pt: ['Encontre suas fotos','Tirar uma selfie','Escolher uma foto','Ver todas','', 'Buscando no álbum…','Não detectamos um rosto. Tente com mais luz.','Há vários rostos. Escolha uma foto só sua.','Nenhum resultado. Tente outra foto.','Possíveis resultados','Erro ao processar. Tente outra foto em JPG.'],
    he: ['מצאו את התמונות שלכם','צילום סלפי','בחירת תמונה','הצגת הכול','','מחפשים באלבום…','לא זוהו פנים. נסו עם יותר אור.','זוהו כמה פנים. בחרו תמונה שלכם בלבד.','לא נמצאו התאמות. נסו תמונה אחרת.','התאמות אפשריות','אירעה שגיאה. נסו תמונה אחרת בפורמט JPG.']
  };
  const labels = {
    es: ['Abrir cámara','Ubicá tu cara dentro del óvalo','Sacar foto','Cerrar','No pudimos abrir la cámara. Permití el acceso o elegí una foto.','Ver posibles parecidos','Fotos para revisar, de mayor a menor parecido','Volver a intentar','Probá con buena luz, mirando de frente.'],
    pt: ['Abrir câmera','Enquadre o rosto no oval','Tirar foto','Fechar','Permita o acesso à câmera ou escolha uma foto.','Ver possíveis semelhanças','Fotos para conferir, por semelhança','Tentar de novo','Olhe de frente, com boa luz.'],
    he: ['פתיחת מצלמה','מקמו את הפנים בתוך האליפסה','צילום','סגירה','אפשרו גישה למצלמה או בחרו תמונה.','הצגת התאמות אפשריות','תמונות לבדיקה לפי מידת הדמיון','נסו שוב','הביטו קדימה באור טוב.']
  };
  const box = document.createElement('div');
  box.className = 'selfie';
  box.innerHTML = `<div class="gal-acciones">
    <button class="gbtn gbtn--lleno" aria-haspopup="dialog"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4v14H3z"/><circle cx="12" cy="13" r="4"/></svg><span></span></button>
    <button class="gbtn" hidden></button></div>
    <p role="status"></p><button class="more" hidden></button>
    <dialog aria-labelledby="selfie-title">
      <button class="dismiss">×</button>
      <div class="signature" dir="ltr">Dana y Mari</div>
      <div class="wedding-date" dir="ltr">13 · 12 · 2026</div>
      <h2 id="selfie-title"></h2>
      <div class="frame">
        <video autoplay playsinline muted hidden></video>
        <img src="/img/anillos.svg" alt="">
        <svg class="progress-ring" viewBox="0 0 320 400" aria-hidden="true"><ellipse cx="160" cy="200" rx="160" ry="200" pathLength="100"/></svg>
      </div>
      <div role="status" class="guide"></div>
      <label class="consent"><input type="checkbox"><span></span></label>
      <button class="shoot" disabled></button>
      <button class="choose" disabled></button>
      <input type="file" accept="image/*" hidden>
      <small></small> <a href="https://aws.amazon.com/rekognition/faqs/" rel="noopener noreferrer" target="_blank"></a>
    </dialog>`;
  const privacy = {
    es:['Acepto enviar mi propia foto a Amazon Rekognition (Ohio, EE. UU.) para buscarme en este álbum.','El sitio no guarda la selfie. AWS puede conservarla para mejorar sus servicios. Usamos un identificador temporal de red para limitar consultas. Borrado del índice facial programado para el 23/03/2027.','Se alcanzó el límite de búsquedas. Probá más tarde.','No pudimos consultar el álbum. Probá de nuevo en unos minutos.','Privacidad de AWS'],
    pt:['Aceito enviar minha própria foto ao Amazon Rekognition (Ohio, EUA) para me encontrar no álbum.','O site não salva a selfie. A AWS pode retê-la para melhorar os serviços. Usamos um identificador temporário de rede para limitar consultas. Exclusão do índice facial prevista para 23/03/2027.','Limite de buscas atingido. Tente mais tarde.','Não foi possível consultar o álbum. Tente novamente em alguns minutos.','Privacidade da AWS'],
    he:['אני מסכים/ה לשלוח תמונה של עצמי אל Amazon Rekognition באוהיו, ארה״ב, לצורך חיפוש באלבום.','האתר אינו שומר את הסלפי. AWS עשויה לשמור אותו לשיפור השירות. מזהה רשת זמני משמש להגבלת החיפושים. מחיקת אינדקס הפנים מתוכננת ל־23/03/2027.','הגעתם למגבלת החיפושים. נסו שוב מאוחר יותר.','לא הצלחנו לחפש באלבום. נסו שוב בעוד כמה דקות.','פרטיות AWS']
  };
  const coaching={
    es:{intro:'La foto se toma automáticamente al centrar tu cara.',loading:'Preparando la captura automática…',center:'Centrá tu cara en el óvalo',many:'Solo una persona en pantalla',closer:'Acercate un poco',back:'Alejate un poco',straight:'Mirá de frente y enderezá la cabeza',light:'Buscá una luz suave de frente',hold:'¡Ahí está! Quedate quieto un segundo',manual:'Captura automática no disponible. Tocá Sacar foto.'},
    pt:{intro:'A foto será tirada automaticamente ao centralizar seu rosto.',loading:'Preparando a captura…',center:'Centralize o rosto no oval',many:'Só uma pessoa na tela',closer:'Chegue mais perto',back:'Afaste-se um pouco',straight:'Olhe de frente',light:'Procure uma luz suave',hold:'Fique assim por um segundo',manual:'Use o botão para tirar a foto.'},
    he:{intro:'הצילום אוטומטי כשהפנים במרכז.',loading:'מכינים את המצלמה…',center:'מקמו את הפנים במרכז',many:'רק אדם אחד בתמונה',closer:'התקרבו מעט',back:'התרחקו מעט',straight:'הביטו ישר למצלמה',light:'עברו לתאורה טובה',hold:'הישארו כך לשנייה',manual:'לחצו לצילום ידני.'}
  };
  function coach(state,amount=0){
    const text=(coaching[window.LANG]||coaching.es)[state];
    if(get('.guide').textContent!==text)get('.guide').textContent=text;
    get('.frame').classList.toggle('steady',state==='hold');
    get('ellipse').style.strokeDashoffset=100-100*amount;
  }
  const tip = document.querySelector('.gal-tocar');
  document.querySelector('.gal-sub').after(box);
  const get = sel=>box.querySelector(sel);
  const [open,reset,more,close,shoot,choose] = box.querySelectorAll('button');
  const dialog=get('dialog'), video=get('video'), input=get('input[type=file]');
  const consent=get('.consent input');
  consent.onchange=()=>{if(!consent.checked)cancel();else update();};
  let primary=[], stream, generation=0, request, message=0, matches=[], possible=[], expanded=false;
  const t=()=>words[window.LANG] || words.es;
  const l=()=>labels[window.LANG] || labels.es;
  function update(){
    const w=t(), a=l();
    const p=privacy[window.LANG]||privacy.es;
    get('.consent span').textContent=p[0];
    get('small').textContent=p[1];
    get('dialog a').textContent=p[4];
    get('span').textContent=w[0];
    get('h2').textContent=w[0];
    close.setAttribute('aria-label',a[3]);
    reset.textContent=w[3];
    reset.hidden=!matches.length;
    tip.hidden=!!matches.length;
    more.hidden=expanded?!primary.length:!possible.length;
    more.textContent=expanded?w[9]+' ('+primary.length+')':a[5]+' ('+possible.length+')';
    get('p').textContent=matches.length ? (expanded?a[6]:w[9])+' · '+matches.length : '';
    get('.guide').textContent=stream?a[1]:message===11?a[4]:message===12?p[2]:message===13?p[3]:message?w[message]:(coaching[window.LANG]||coaching.es).intro;
    shoot.textContent=stream?a[2]:a[0];
    shoot.disabled=choose.disabled=!consent.checked || message===5;
    consent.disabled=message===5;
    choose.textContent=w[2];

  }
  function stop(){
    generation++;
    get('.frame').classList.remove('steady');
    get('ellipse').style.strokeDashoffset=100;
    stream?.getTracks().forEach(track=>track.stop());
    stream=null;
    video.srcObject=null;
    video.hidden=true;
  }
  function cancel(){
    stop();
    request?.abort();
    request=null;
    message=0;
    update();
  }
  function display(list,weak){

    matches=list;
    expanded=weak;
    render(matches.length?matches:window.FOTOS);
    update();
  }
  function results(result){
    const photos=ids=>(ids||[]).map(id=>window.FOTOS.find(f=>f.f===id)).filter(Boolean);
    primary=photos(result.matches);
    possible=photos(result.possible);
    if(primary.length || possible.length){
      dialog.close();
      display(primary.length?primary:possible,!primary.length);
      box.scrollIntoView({block:'start'});
    }else{
      message=result.error==='many'?7:result.error?6:8;
    }
  }
  reset.onclick=()=>{ primary=[]; possible=[]; display([],false); };
  more.onclick=()=>display(expanded?primary:possible,!expanded);
  open.onclick=()=>{ if(expired()){box.remove();return;} message=0; update(); dialog.showModal(); };
  close.onclick=()=>dialog.close();
  dialog.onclose=()=>{consent.checked=false;cancel();};
  window.addEventListener('pagehide',()=>{ consent.checked=false; cancel(); });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && dialog.open && !request){ stop(); update(); }
  });
  document.addEventListener('langchange',update);
  shoot.onclick=async()=>{
    if(!consent.checked || request)return;
    if(stream){
      if(video.videoWidth && video.readyState>=2) search(video);
      return;
    }
    const id=++generation;
    const active=()=>id===generation && !!stream && !request && dialog.open && !document.hidden;
    shoot.disabled=true;
    try {
      const live=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:1280}},audio:false});
      if(id!==generation || !dialog.open){live.getTracks().forEach(track=>track.stop());return;}
      stream=live;
      video.srcObject=live;
      video.hidden=false;
      await video.play();
      if(id!==generation)return;
      message=0;
      update();
      coach('loading');
      import('./encuadre.mjs?v=1')
        .then(({guide})=>active() && guide(video,active,coach,()=>search(video)))
        .catch(()=>{if(active())coach('manual');});
      return;
    }catch{
      if(id!==generation)return;
      stop(); message=11;
    }
    update();
  };
  choose.onclick=()=>{stop();update();input.click();};
  input.onchange=()=>{
    const file=input.files[0];
    input.value='';
    if(file) search(file);
  };
  async function search(source){
    if(request || !dialog.open || !consent.checked || expired())return;
    const ctrl=request=new AbortController();
    const timeout=setTimeout(()=>{if(request===ctrl){ctrl.abort();stop();message=13;update();}},24000);
    message=5;
    try{
      let image=source;
      if(source!==video){
        update();
        image=new Image();
        const url=URL.createObjectURL(source);
        try{ image.src=url; await image.decode(); }
        finally{URL.revokeObjectURL(url);}
        if(ctrl.signal.aborted)return;
      }
      const w=image.videoWidth||image.naturalWidth, h=image.videoHeight||image.naturalHeight;
      const cw=source===video?Math.min(w,h*.8):w;
      const ch=source===video?Math.min(h,w/.8):h;
      const scale=Math.min(1,1280/Math.max(cw,ch));
      const canvas=document.createElement('canvas');
      canvas.width=cw*scale; canvas.height=ch*scale;
      canvas.getContext('2d').drawImage(image,(w-cw)/2,(h-ch)/2,cw,ch,0,0,canvas.width,canvas.height);
      stop(); update();
      const body=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
      if(!body)throw Error();
      if(ctrl.signal.aborted || !dialog.open || !consent.checked)return;
      if(expired()){dialog.close();box.remove();return;}
      const response=await fetch('https://7zkkd94dvj.execute-api.us-east-2.amazonaws.com/buscar',{
        method:'POST',headers:{'X-Selfie':'consent-v1','Content-Type':'image/jpeg'},
        credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',body,signal:ctrl.signal
      });
      if(response.status===410){dialog.close();box.remove();return;}
      if(response.status===429){message=12;return;}
      if(response.status>=500){message=13;return;}
      if(!response.ok)throw Error();
      const result=await response.json();
      if(ctrl.signal.aborted)return;
      results(result);
    }catch{
      if(!ctrl.signal.aborted){stop();message=navigator.onLine===false?13:10;}
    }finally{
      clearTimeout(timeout);
      if(request===ctrl)request=null;
      update();
    }
  }
  update();
}
