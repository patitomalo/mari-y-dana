let detectorPromise;
async function detector(){
  if(!detectorPromise){
    detectorPromise=(async()=>{
      const {FaceDetector,FilesetResolver}=await import('/camera/vision_bundle.mjs');
      const runtime=await FilesetResolver.forVisionTasks('/camera/wasm');
      return FaceDetector.createFromOptions(runtime,{
        baseOptions:{modelAssetPath:'/camera/blaze.tflite'},
        runningMode:'IMAGE',minDetectionConfidence:.72
      });
    })().catch(error=>{detectorPromise=null;throw error;});
  }
  return detectorPromise;
}

export function evaluatePose(detections,brightness){
  if(detections.length!==1)return {state:detections.length?'many':'center'};
  const {boundingBox:b,keypoints:k}=detections[0];
  const x=(b.originX+b.width/2)/320,y=(b.originY+b.height/2)/400,size=b.width/320;
  const result={x,y,size,state:'hold'};
  if(Math.abs(x-.5)>.105||Math.abs(y-.51)>.115)result.state='center';
  else if(size<.44)result.state='closer';
  else if(size>.84)result.state='back';
  else if(Math.abs(k[0].y-k[1].y)>.055 ||
          Math.abs(k[2].x-(k[0].x+k[1].x)/2)>size*.115 ||
          Math.abs(k[0].x-k[1].x)<size*.23)result.state='straight';
  else if(brightness<43||brightness>235)result.state='light';
  return result;
}

export function stability(){
  let anchor,previous=0,frames=0;
  return (pose,time)=>{
    if(pose.state!=='hold'){anchor=null;return 0;}
    if(!anchor || time-previous>450 ||
       Math.hypot(pose.x-anchor.x,pose.y-anchor.y)>.04 || Math.abs(pose.size-anchor.size)>.06){
      anchor={...pose,time};frames=0;
    }
    previous=time;
    frames++;
    return Math.min(1,(time-anchor.time)/1000,frames/6);
  };
}

export async function guide(video,active,feedback,capture){
  const face=await detector();
  const canvas=document.createElement('canvas');
  canvas.width=320;canvas.height=400;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const progress=stability();
  let last=-1;
  while(active()){
    await new Promise(resolve=>setTimeout(resolve,110));
    if(!active())return;
    if(video.readyState<2 || last===video.currentTime)continue;
    last=video.currentTime;
    const w=video.videoWidth,h=video.videoHeight,cw=Math.min(w,h*.8),ch=Math.min(h,w/.8);
    ctx.drawImage(video,(w-cw)/2,(h-ch)/2,cw,ch,0,0,320,400);
    const {detections}=face.detect(canvas);
    const pixels=ctx.getImageData(112,152,96,96).data;
    let light=0;
    for(let i=0;i<pixels.length;i+=16)light+=pixels[i]*.299+pixels[i+1]*.587+pixels[i+2]*.114;
    const pose=evaluatePose(detections,light*16/pixels.length);
    const amount=progress(pose,performance.now());
    feedback(pose.state,amount);
    if(amount>=1 && active()){capture();return;}
  }
}
