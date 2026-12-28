'use strict';
// 微缩场景、布偶骨架与回应动作
// Small props are individually sewn onto the rotating display, below the actors.
function dressStage(id,model,ground){
  const matColors={
    cocoa:0xb97965,rabbit:0xd198a1,bear:0xb8876a,tree:0xd2c6db,
    swan:0x679eb2,heart:0xb2778f,wand:0x715491,balloon:0x93aaba
  };
  if(matColors[id])ground.material=felt(matColors[id]);
  const base=group(model,0,.081,0);
  function daisy(x,z,r,mat){
    const flower=group(base,x,.002,z);
    flower.scale.setScalar(r);
    flower.rotation.z=-x*.18;
    for(let j=0;j<5;j++){
      const angle=j*TAU/5;
      const petal=oval(flower,mat,.495*Math.cos(angle),0,.495*Math.sin(angle),.466,.216,.31);
      petal.rotation.y=-angle;
    }
    oval(flower,goldFelt,0,.149,0,.292,.22,.292);
  }
  function tuft(x,z,r){
    for(const side of [-1,0,1]){
      const leaf=oval(base,side?pine:moss,x+.17*r*side,.29*r,z+.049*side,.134*r,r*.492,r*.081);
      leaf.rotation.z=-side*.63;
    }
  }
  function cookie(x,z,angle){
    const crumb=group(base,x,.018,z);
    crumb.rotation.y=angle;
    oval(crumb,bread,0,0,0,.14,.046,.133);
    for(let j=0;j<5;j++)oval(crumb,furniture,.073*Math.sin(j*2.4),.041,.068*Math.cos(j*2.4),.018,.01,.018);
  }
  function berryPatch(x,z,k){
    const sprig=strawberry.clone();
    base.add(sprig);sprig.position.set(x,.15*k,z);
    sprig.scale.setScalar(k);sprig.rotation.z=-.49*x;
  }
  function blossom(x,z){
    oval(base,moss,x,0,z,.168,.023,.108);
    daisy(x,z,.089,pink);
  }
  if(id==='rabbit'){
    berryPatch(-.671,.24,.714);berryPatch(-.526,.42,.506);
    daisy(.524,.459,.111,cloud);daisy(.69,.256,.072,cloud);
    daisy(-.235,.665,.067,cloud);
    tuft(.608,.207,.251);
  }else if(id==='bear'){
    cookie(.562,.388,.24);cookie(.326,.59,.65);
    const jar=group(base,-.634,.13,.254);
    oval(jar,honey,0,0,0,.14,.141,.14);
    oval(jar,cloud,0,.114,0,.159,.044,.159);
    ring(jar,rose,.124,.016,.09);
    jewel(jar,'heart',jam,0,.004,.146,.055);
    const spoon=group(base,-.262,.023,.655);
    spoon.rotation.y=-.46;
    oval(spoon,metal,.137,0,0,.068,.018,.047);
    oval(spoon,metal,-.034,0,0,.129,.014,.015);
  }else if(id==='cocoa'){
    cookie(-.621,.121,.28);cookie(-.53,.383,.781);
    for(let i=0;i<3;i++){
      const marshmallow=cushion(base,cloud,.294+.096*i,.04,.564-i*.065,.104,.091,.108,.029);
      marshmallow.rotation.y=i*.435;
    }
  }else if(id==='swan'){
    blossom(-.652,-.186);blossom(.582,.405);blossom(.37,.578);
    for(let i=0;i<3;i++){
      const stem=group(base,.67+i*.052,.016,-.278);
      stem.rotation.z=-.14*i;
      oval(stem,pine,0,.264,0,.011,.28,.012);
      oval(stem,bread,0,.537-i*.054,0,.039,.108,.04);
    }
    tuft(.689,-.256,.414);
  }else if(id==='balloon'){
    for(let i=0;i<6;i++){
      const a=TAU*i/6;
      const puff=oval(base,cloud,.603*Math.cos(a),.026,.517*Math.sin(a),.212,.109,.122);
      puff.rotation.y=-a+quarter;
    }
  }else if(id==='tree'){
    for(const i of [-1,1]){
      const parcel=group(base,-.504+.124*i,.103,.352-i*.096);
      cushion(parcel,i===1?rose:violet,0,0,0,.206,.215,.179,.027);
      cushion(parcel,cloud,0,0,0,.037,.223,.184,.012);
      for(const s of [-1,1])oval(parcel,pink,.038*s,.137,0,.051,.035,.023);
    }
  }else if(id==='mushroom'){
    for(const x of [-.65,.26,.69])tuft(x,-.18,.36);
    daisy(-.652,.26,.097,pink);daisy(.547,.427,.083,cloud);
  }else if(id==='wand'||id==='heart'){
    for(let j=0;j<8;j++){
      const a=j*TAU/8+.232;
      const x=Math.cos(a)*.672,z=Math.sin(a)*.591;
      if(id==='heart')daisy(x,z,j%2?.072:.103,j%2?cloud:pink);
      else jewel(base,'star',j%2?cloud:goldFelt,x,.023,z,.09,a).rotation.x=-quarter;
    }
    const wreath=group(base,0,.011,0);
    ring(wreath,metal,.375,.014,.019);
    for(let j=0;j<12;j++){
      const a=TAU*j/12;
      oval(wreath,j%2?cloud:goldFelt,.378*Math.cos(a),.029,.378*Math.sin(a),.034);
    }
  }else{
    daisy(-.388,.579,.061,pink);daisy(-.203,.687,.041,cloud);
  }
}
// Small hinged puppets and props live with their own miniature, including on revisits.
function friend(parent,kind,x,y,z,k){
  const animal=group(parent,x,y,z);
  animal.scale.setScalar(k);
  const bird=kind==='owl'||kind==='chick'||kind==='dove';
  const fur={owl:bread,chick:goldFelt,dove:cloud,kitten:mist,mouse:mist,fox:honey}[kind];
  const head=group(animal,0,.29,0);
  fleece(oval(animal,fur,0,-.15,0,.33,.324,.285),930);
  oval(animal,cloud,0,-.19,.144,.22,.224,.16);
  fleece(oval(head,fur,0,0,0,.426,.354,.35),1420,.014);
  const eyes=[],paws=[];
  for(const side of [-1,1]){
    if(kind==='mouse'){
      oval(head,fur,side*.322,.246,-.04,.177,.174,.08);
      oval(head,pink,side*.322,.246,.004,.125,.133,.052);
    }else if(kind!=='chick'&&kind!=='dove'){
      const ear=mesh(head,new T.ConeGeometry(.148,.323,16),fur,side*.266,.317,0);
      ear.rotation.z=-side*.29;
      oval(head,pink,.265*side,.31,.094,.066,.08,.028);
    }
    if(kind==='owl'||kind==='fox')oval(head,cloud,side*.145,0,.232,.179,.177,.104);
    const eye=group(head,side*.151,.019,.347);
    eyes.push(eye);
    oval(eye,cavity,0,0,0,.036,.044,.026);
    oval(eye,pearl,-.009,.014,.022,.01);
    oval(head,rose,side*.243,-.071,.284,.049,.028,.025);
    const arm=group(animal,side*.277,.015,.096);
    oval(arm,fur,side*.049,-.115,0,.105,.19,.11);
    paws.push(arm);
    oval(animal,bird?honey:fur,side*.166,-.428,.121,.111,.065,.13);
  }
  oval(head,bird?honey:cavity,0,-.056,.355,bird?.082:.041,bird?.049:.03,bird?.07:.035);
  if(!bird)thread(head,furniture,[[-.039,-.101,.34],[0,-.124,.345],[.039,-.101,.34]],.007,9);
  if(kind==='chick')jewel(head,'star',jam,.082,.362,.014,.098);
  return {animal,head,eyes,paws};
}
function sceneDetails(model,id,platform){
  const d=model.userData;
  const actors=group(platform);
  d.actors=actors;
  if(id==='rabbit'||id==='bear'){
    d.ears=d.guest.children[0].children;
    d.eyes=d.guest.children.filter(obj=>obj.material===cavity&&obj.geometry===tinySphere);
    d.gift=d.guest.getObjectByName('strawberry');
    if(id==='bear'){
      d.gift.visible=false;
      d.gift=group(d.guest,0,-.322,.508);
      oval(d.gift,bread,0,0,0,.187,.141,.085);
      for(const x of [-.071,0,.071])oval(d.gift,cloud,x,.019,.076,.015,.069,.012).rotation.z=-.36;
      const cap=group(d.guest,0,.44,0);
      oval(cap,cloud,0,-.012,0,.31,.086,.253);
      for(const side of [-1,0,1])oval(cap,cloud,.168*side,.074,0,.161,.149,.15);
    }
    d.emote=jewel(actors,id==='rabbit'?'heart':'star',id==='rabbit'?jam:goldFelt,.45,1.18,.34,.105);
    d.emote.visible=false;
  }else if(id==='cocoa'){
    d.friend=friend(actors,'mouse',0,.844,.077,.464);
    d.steam=Array.from({length:3},(_,i)=>jewel(actors,'heart',pink,.09*i,.96,0,.067));
    d.steam.forEach(o=>o.visible=false);
  }else if(id==='balloon'){
    d.friend=friend(d.flying,'kitten',0,.428,.163,.298);
    d.clouds=[-.56,.58].map((x,i)=>{
      const puff=group(actors,x,.72+i*.38,-.265);
      for(const j of [-1,0,1])oval(puff,cloud,.125*j,0,0,.153,j?.081:.138,.093);
      return puff;
    });
  }else if(id==='swan'){
    d.water=ring(actors,cloud,.427,.016,.049);
    d.water.scale.y=.6;
    d.small=group(actors,-.49,.101,.468);
    oval(d.small,goldFelt,0,0,0,.165,.106,.113);
    oval(d.small,goldFelt,.112,.12,0,.102);
    oval(d.small,honey,.21,.112,0,.061,.031,.044);
    oval(d.small,cavity,.151,.143,.09,.014);
  }else if(id==='tree'){
    d.friend=friend(actors,'fox',.382,.249,.413,.524);
    d.flakes=Array.from({length:15},(_,i)=>oval(actors,cloud,Math.sin(i*2.4)*.65,0,Math.cos(i*2.4)*.56,.032));
    d.flakes.forEach(o=>o.visible=false);
  }else if(id==='mushroom'){
    d.snail=group(actors,-.39,.124,.568);
    oval(d.snail,cloud,0,0,0,.22,.065,.098);
    oval(d.snail,violet,-.048,.102,0,.123);
    ring(d.snail,pink,.071,.013,.105,false).position.set(-.048,.106,.098);
    for(const side of [-1,1]){
      thread(d.snail,cloud,[[.138,.022,0],[.169,.101,side*.039],[.184,.176,side*.063]],.014,10);
      oval(d.snail,cavity,.184,.176,side*.063,.024);
    }
  }else if(id==='heart'||id==='wand'){
    d.sparks=Array.from({length:7},(_,i)=>{
      const spark=jewel(actors,id==='heart'?'heart':'star',i%2?goldFelt:pink,0,0,0,.072);
      spark.visible=false;
      return spark;
    });
    d.butterfly=group(actors,-.472,.731,.237);
    d.wings=[-1,1].map(side=>{
      const wing=group(d.butterfly);
      oval(wing,id==='heart'?pink:lilac,.08*side,.056,0,.085,.12,.057);
      oval(wing,goldFelt,.068*side,-.059,0,.066,.067,.039);
      return wing;
    });
    oval(d.butterfly,furniture,0,0,.015,.026,.114,.027);
  }else{
    const species={tower:'owl',bakery:'chick',post:'dove'};
    d.friend=friend(actors,species[id],0,.264,.618,.433);
    if(id==='bakery'){
      d.bun=group(actors,.512,.289,.56);
      oval(d.bun,honey,0,0,0,.088,.185,.084);
      for(const h of [-.081,0,.081])oval(d.bun,cloud,0,h,.075,.049,.014,.009).rotation.z=.31;
    }
    if(id==='post'){
      d.letter=group(actors,.46,.423,.708);
      cushion(d.letter,cloud,0,0,0,.29,.184,.037,.011);
      for(const side of [-1,1])thread(d.letter,rose,[[.13*side,.073,.021],[.068*side,.024,.023],[0,-.021,.023]],.007,8);
      jewel(d.letter,'heart',jam,0,-.021,.032,.033);
      d.letter.visible=false;
    }
    if(id==='tower'){
      d.chimes=[-1,1].map(side=>{
        const bell=group(actors,.603*side,1.28,.167);
        mesh(bell,new T.CylinderGeometry(.051,.113,.15,16),metal,0,-.082,0);
        oval(bell,goldFelt,0,-.177,0,.032);
        return bell;
      });
    }
  }
}
const melody=[659,494,587,740,523,784,988,440,698,554,880,392];
function playPuppet(model,id,t,arrival=false){
  const d=model.userData;
  const u=Math.round(t*16)/16;
  const jump=Math.sin(Math.PI*u), bounce=Math.abs(Math.sin(TAU*u)),wag=Math.sin(TAU*u);
  const blink=(u===.25||u===.8125)?.08:1;
  const wave=jump*Math.sin(TAU*2*u),ends=u===0||u===1;
  if(d.friend){
    const f=d.friend;
    f.head.rotation.z=.23*wag;
    f.eyes.forEach(eye=>eye.scale.y=blink);
    f.paws[0].rotation.z=-(jump*1.2+.75*wave);
    f.paws[1].rotation.z=jump*1.96+.55*wave;
    f.animal.rotation.y=.291*wag;
  }
  switch(id){
    case 'rabbit':
    case 'bear':{
      const rabbit=id==='rabbit';
      const pop=[.02,.02,.085,.19,.35,.47,.43,.41,.47,.68,.82,1.06,1.1,1,.965,1,1];
      d.guest.position.y=arrival?pop[u*16]:1+(rabbit?.091*jump-.068*wave:-.14*bounce);
      d.guest.rotation.z=rabbit?.155*wag:.238*wave;
      d.guest.rotation.x=rabbit?-.109*bounce:.26*jump;
      d.ears[0].rotation.z=.24+.406*wave;
      d.ears[1].rotation.z=-.24-.32*jump;
      d.eyes.forEach(eye=>eye.scale.y=.043*blink);
      d.gift.position.y=-.322+(rabbit?.22:.46)*jump;
      d.gift.position.z=.508+.143*jump;
      d.gift.rotation.z=rabbit?-.37*wag:TAU*u;
      d.emote.visible=u>.44&&u<1;
      d.emote.position.y=1.12+.58*span(u,.44,1);
      d.emote.scale.setScalar(.117*Math.sin(Math.PI*clamp((u-.44)/.56)));
      break;
    }
    case 'cocoa':
      d.friend.animal.position.y=.844+(arrival?-.293*(1-span(u,.1,.56)):0)+.135*bounce;
      d.steam.forEach((p,i)=>{
        const q=clamp((u-i*.132)*1.45);p.visible=q>0&&q<1;
        p.position.set(-.32+.27*i+.07*wag,1.04+.57*q,.103);
        p.scale.setScalar(.064*Math.sin(q*Math.PI));
      });
      break;
    case 'balloon':
      d.flying.position.y=.228*jump;
      d.flying.rotation.z=.143*wag;
      d.clouds.forEach((c,i)=>c.position.x=(i?.58:-.56)+.17*wag);
      break;
    case 'tree':
      d.fir.rotation.z=wave*.097;
      d.friend.animal.position.y=.249+.118*bounce;
      d.flakes.forEach((p,i)=>{
        const q=clamp((u-i*.018)*1.49);p.visible=q>0&&q<1;
        p.position.y=1.59-1.57*q;p.position.x=Math.sin(i*2.4)*.65+.087*Math.sin(q*6+i);
      });
      break;
    case 'swan':
      d.bird.rotation.z=-.209*jump;
      d.bird.position.y=.055*bounce;
      d.feathers.forEach((w,i)=>w.rotation.x=(i?-1:1)*bounce*.92);
      d.water.scale.set(1+jump*.83,.6+.52*jump,1);
      d.small.position.x=-.49+.81*jump;
      d.small.rotation.z=.16*wave;
      break;
    case 'wand':
    case 'heart':{
      const heart=id==='heart';
      d.wand.rotation.z=heart?.18+.15*wag:-.26+.54*wave;
      d.butterfly.position.set(-.472+.976*jump,.731+.65*bounce,.237+.14*jump);
      d.wings.forEach((wing,i)=>wing.rotation.y=(i?-1:1)*wave*1.21);
      d.sparks.forEach((p,i)=>{
        const a=TAU*i/7+u*2;
        p.visible=!ends;
        p.position.set(Math.cos(a)*jump*.779,1.012+.58*Math.sin(a)*jump,.31+.14*wag);
        p.scale.setScalar(.094*jump);
      });
      break;
    }
    case 'mushroom':
      d.caps.forEach((p,i)=>{p.position.y=.044*(i?1:0)+Math.max(0,i?-wag:wag)*.241;p.rotation.z=wave*.136;});
      d.snail.position.x=-.39+.754*jump;
      d.snail.rotation.y=span(u,.48,.6)*Math.PI*(1-span(u,.86,1));
      break;
    case 'post':
      d.letter.visible=!ends;
      d.letter.position.set(.46-.71*jump,.423+.853*jump,.708+.103*jump);
      d.letter.rotation.z=.36*wag;
      d.friend.animal.position.y=.264+.215*bounce;
      break;
    case 'bakery':
      d.bun.position.set(.512-.451*jump,.289+.813*jump,.56+.159*jump);
      d.bun.rotation.z=TAU*u;
      d.friend.animal.rotation.z=-.21*wag;
      break;
    case 'tower':
      d.hand.rotation.z=-TAU*u;
      d.chimes.forEach((bell,i)=>bell.rotation.z=(i?1:-1)*wave*.84);
      d.friend.head.rotation.y=wag*.87;
      break;
  }
}
function greet(){
  if(animating||phase!=='reveal'||!active)return;
  const note=melody[names.indexOf(currentId)];
  sound([[note,0,.043,.26],[note*1.25,.22,.032,.31],[note*1.5,.59,.035,.42]]);
  animate(1390,t=>playPuppet(active,currentId,t));
}
