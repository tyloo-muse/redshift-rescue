"use strict";
function label(str,x,y,size,col=ivory,align="left",style="mono"){
 c.save();c.textAlign=align;c.textBaseline="alphabetic";c.fillStyle=col;
 c.font=(style==="display"?"italic 900 ":style==="heavy"?"800 ":"600 ")+size+"px "+(style==="mono"?"Consolas, monospace":"Arial, sans-serif");
 c.fillText(str,x,y);c.restore();
}
const rule="#414152";
function portrait(i,x,y){
 const colors=["#97c5b7","#efa373","#b3aada"],skins=["#995e45","#d69a75","#aa7156"];
 c.save();c.translate(x,y);
 box(c,0,0,43,46,"#292e3f");poly(c,[[0,8],[8,0],[34,0],[43,10],[43,42],[0,42]],colors[i]);
 poly(c,[[1,45],[4,36],[13,31],[30,31],[40,37],[42,45]],"#384052");
 poly(c,[[9,15],[13,5],[29,4],[36,15],[34,31],[28,37],[16,36],[9,29]],ivory);
 poly(c,[[12,15],[15,10],[29,10],[33,16],[31,29],[26,33],[18,32],[13,26]],"#353844");
 poly(c,[[15,17],[28,14],[31,19],[28,28],[24,31],[18,28],[15,25]],skins[i]);
 if(i===0){poly(c,[[13,19],[15,12],[23,10],[29,13],[30,17],[25,15],[21,18],[17,16]],"#533d39");}
 if(i===1){box(c,13,16,18,6,"#354959");box(c,15,17,6,2,teal);}
 if(i===2){poly(c,[[13,19],[14,12],[27,9],[31,14],[24,15],[18,20]],"#d4c7ac");}
 if(i!==1){box(c,17,20,3,2,dark);box(c,25,19,3,2,dark);}
 box(c,19,33,7,2,orange);box(c,6,18,4,9,"#576070");box(c,32,18,4,9,"#576070");c.restore();
}
function timecode(v){const s=Math.max(0,Math.ceil(v));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
function chevrons(x,y,n,col){for(let i=0;i<n;i++)poly(c,[[x+i*11,y],[x+i*11+5,y],[x+i*11-2,y+9],[x+i*11-7,y+9]],col);}
function hud(){
 box(c,0,0,1280,84,"#141621");box(c,0,81,1280,3,orange);
 poly(c,[[24,53],[33,26],[43,26],[37,44],[53,26],[64,26],[47,53]],orange);
 label("FLARELINE",77,39,22,ivory,"left","display");label("RESCUE DISPATCH",78,59,12,dim);
 const fields=[["EVAC WINDOW",timecode(limit-elapsed)],["FUEL",Math.ceil(fuel)+"%"],["HULL",Math.ceil(hull)+"%"],["CREW ABOARD",saved+" / 3"],["SCORE",String(score).padStart(4,"0")]];
 for(let i=0;i<fields.length;i++){
 const x=280+i*175;box(c,x-18,17,1,48,rule);label(fields[i][0],x,30,12,dim);label(fields[i][1],x,63,32,i===3?teal:ivory,"left","heavy");
 }
 label(quiet?"SOUND OFF":"SOUND ON",1247,34,12,dim,"right");label(paused?"RESUME [P]":"PAUSE [P]",1247,56,12,dim,"right");
}
function side(){
 box(c,971,84,309,646,"#171924");box(c,971,84,2,646,rule);
 const x=993;label("CREW MANIFEST",x,123,21,ivory,"left","heavy");label("LIFE SIGNS   /   03",x,145,11,dim);
 for(let i=0;i<3;i++){
  const p=pods[i],b=bodies[i],y=160+i*70,active=p===towed;
  box(c,x,y,265,62,active?"#263e3e":"#222532");box(c,x,y,3,62,p.aboard||active?teal:orange);
  portrait(i,x+10,y+8);label(b.crew.toUpperCase(),x+65,y+25,18,ivory,"left","heavy");label(b.role,x+65,y+46,13,dim);
  label(p.aboard?"ABOARD":active?"ON TOW":"SOS",x+253,y+34,13,p.aboard||active?teal:orange,"right");
 }
 const phase=elapsed%cycle,hot=phase>=8.5;box(c,x,386,265,79,hot?"#452c30":"#302a30");
 label("STELLAR FRONT",x+12,408,12,orange);chevrons(x+232,398,2,orange);
 label(hot?"FLARE SWEEP":(8.5-phase).toFixed(1)+" s",x+12,442,hot?24:30,ivory,"left","heavy");
 if(!hot)label("TO IMPACT",x+249,439,11,dim,"right");
 const pos=clamp(phase/cycle,0,1);box(c,x+12,452,241,3,"#594047");box(c,x+12,452,241*pos,3,orange);
 label("DISPATCH LOG",x,502,20,ivory,"left","heavy");label(String(lines.length).padStart(2,"0"),1258,501,13,dim,"right");
 const start=Math.min(logOffset,Math.max(0,lines.length-3));
 for(let j=0;j<3;j++){
  const item=lines[start+j];if(!item)continue;const y=522+j*59;box(c,x,y,265,1,rule);
  label(item.head,x,y+22,15,j===0?teal:ivory,"left","heavy");label(timecode(item.time),1257,y+22,10,dim,"right");
  label(item.detail,x,y+41,12,dim);
 }
 if(lines.length>3)label("SCROLL LOG  ↕",x,715,10,dim);
}
function actionBox(x,y,w,txt){box(c,x,y,w,34,orange);label(txt,x+13,y+23,15,dark,"left","heavy");label("›",x+w-13,y+25,23,dark,"right","heavy");}
function drawTitle(){
 const grad=c.createLinearGradient(20,0,570,0);grad.addColorStop(0,"#171623db");grad.addColorStop(.70,"#181725b3");grad.addColorStop(1,"#18172500");box(c,27,104,540,215,grad);
 label("KESTREL ARK   /   DISTRESS TRANSMISSION",45,132,13,teal);
 label("REDSHIFT",41,195,71,ivory,"left","display");label("RESCUE",41,253,71,orange,"left","display");
 label("Tow three survivors home before the star erupts.",46,278,17,ivory,"left","heavy");
 actionBox(46,291,189,"ENTER  /  LAUNCH");
}
function drawReport(){
 const x=40,y=108;box(c,x,y,441,215,"#171a26f7");box(c,x,y,441,4,won?teal:orange);
 label("KESTREL ARK   /   MISSION REPORT",x+16,y+31,12,won?teal:orange);
 label(won?"ALL ABOARD":"EVAC ENDED",x+13,y+83,50,ivory,"left","display");
 label(notice,x+16,y+110,16,dim,"left","heavy");
 label("SCORE "+score+"   •   "+timecode(elapsed)+" FLOWN",x+16,y+136,17,teal,"left","heavy");
 label(scannedCount+"/3 WORLDS SURVEYED    "+bodies.filter(b=>b.tapped).length+" GAS SAMPLES",x+16,y+158,12,ivory);actionBox(x+16,y+170,187,"ENTER  /  RETRY");
}
function footer(){
 box(c,0,730,1280,70,"#191b27");box(c,0,730,1280,1,rule);
 const hint=mode==="flight"?(towed?"TOWING "+bodies[towed.id].crew.toUpperCase()+"  →  KESTREL ARK":shade(tug)?"IN SHADOW  /  FLARE COVER":"FREE FLIGHT  /  FIND AN SOS"):"TUG OPERATIONS";
 label(hint,24,755,14,teal,"left","heavy");label(notice,24,779,14,ivory);
 label("WASD  THRUST     SHIFT  BOOST     CLICK  COURSE",1255,755,13,ivory,"right");
 label("SPACE  SCAN      E  HOOK / RELEASE / SAMPLE      M  MUTE",1255,779,12,dim,"right");
}
function draw(){
 c.clearRect(0,0,1280,800);c.save();c.beginPath();c.rect(0,84,971,646);c.clip();
 paintTerrain();ark();paintFlare();paintAction();
 if(mode==="title")drawTitle();if(mode==="end")drawReport();
 if(mode==="flight"){
  const tip=towed?"TOW LINK  /  "+bodies[towed.id].crew.toUpperCase():"RESCUE TUG  /  R-07";
  label(tip,27,116,14,teal);if(elapsed%cycle>=6){
   const distance=tug.x-flareX(),incoming=distance>0&&distance<175;
   label(incoming?"SPACE  /  PULSE THE FRONT":"FLARE ALERT  •  SEEK PLANET SHADOW",27,144,20,incoming?teal:orange,"left","heavy");
   if(!incoming&&lastFlare!==Math.floor(elapsed/cycle))label("OR HIT SPACE JUST BEFORE CONTACT TO DEFLECT",28,164,12,ivory);
  }
 }
 if(paused){box(c,280,371,400,87,"#171924ee");label("FLIGHT PAUSED",480,409,31,ivory,"center","display");label("P  /  RESUME",480,435,14,teal,"center");}
 c.restore();hud();side();footer();
}
