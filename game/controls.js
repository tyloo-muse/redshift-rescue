"use strict";
const frozen=["start","play","end"].includes(args.get("shot"));
let logOffset=0;
function gesture(){
 if(!audio&&!quiet&&window.AudioContext)audio=new AudioContext();
 if(audio&&audio.state==="suspended")audio.resume().catch(()=>{});
}
function activate(){gesture();logOffset=0;launch();}
window.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();
 if(![" ","arrowleft","arrowright","arrowup","arrowdown","tab","enter","w","a","s","d","e","p","m","escape","shift"].includes(k))return;
 if(k==="tab"||frozen)return;e.preventDefault();gesture();
 if(k==="m"&&!e.repeat){quiet=!quiet;return;}
 if(mode!=="flight"){if(k==="enter"&&!e.repeat)activate();return;}
 if((k==="p"||k==="escape")&&!e.repeat){paused=!paused;keys.clear();return;}
 if(paused)return;keys.add(k);
 if(k===" "&&!e.repeat)scan();
 if(k==="e"&&!e.repeat)winch();
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
window.addEventListener("blur",()=>{keys.clear();if(!frozen&&mode==="flight")paused=true;});
function coordinates(e){const r=screenCanvas.getBoundingClientRect();return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*800/r.height};}
screenCanvas.addEventListener("pointerdown",e=>{
 if(frozen)return;const {x,y}=coordinates(e);screenCanvas.focus();gesture();
 if(x>1140&&y<83){if(y<44)quiet=!quiet;else if(mode==="flight")paused=!paused;return;}
 if(mode!=="flight"){activate();return;}
 if(paused){paused=false;return;}
 if(x>=971||y<84||y>730)return;
 const p=pods.find(p=>!p.aboard&&gap(p,{x,y})<24);
 if(p&&gap(tug,p)<84&&(!towed||towed===p)){winch();return;}
 if(!towed&&bodies.some(b=>gap(b,{x,y})<b.r&&gap(tug,b)<b.r+42&&b.scanned&&!b.tapped)){winch();return;}
 plotCourse(x,y);scan();
});
screenCanvas.addEventListener("wheel",e=>{const point=coordinates(e);if(point.x<971||point.y<490)return;e.preventDefault();logOffset=clamp(logOffset+Math.sign(e.deltaY),0,Math.max(0,lines.length-3));draw();},{passive:false});
function advance(seconds){for(let i=0;i<Math.round(seconds*60)&&mode==="flight";i++)tick(1/60);}
function travel(point,arrived){
 plotCourse(point.x,point.y);
 for(let step=0;step<800&&mode==="flight"&&!arrived();step++)tick(1/60);
}
function replay(which){
 if(which==="start")return;launch();
 for(const id of [0,1,2]){
 const p=pods[id];
 travel(p,()=>gap(tug,p)<65);scan();advance(.35);winch();
 if(id===1&&which==="play"){
  plotCourse(berth.x,berth.y);advance(2.75);scan();advance(.34);return;
 }
 travel(berth,()=>p.aboard);if(!p.aboard)return;
 if(id===0&&which==="end"){
  const b=bodies[0],rim={x:b.x-b.r-24,y:b.y+8};
  travel(rim,()=>gap(tug,rim)<9);scan();advance(.27);winch();
 }
 }
}
if(frozen)replay(args.get("shot"));
let previous=performance.now();
function frame(now){let t=Math.min(.06,(now-previous)/1000);previous=now;
 if(!frozen)while(t>.000001){const dt=Math.min(1/60,t);tick(dt);t-=dt;}draw();if(!frozen)requestAnimationFrame(frame);}
frame(previous);
