'use strict';
const $=id=>document.getElementById(id), all=sel=>Array.from(document.querySelectorAll(sel)),number=n=>String(n).padStart(2,'0');
const image=(k,thumb=false)=>''+(thumb?'t-':'')+k+'.webp',view=k=>'walk.html?room='+encodeURIComponent(k);
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const active=(el,b)=>el.setAttribute('aria-pressed',String(b));
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function slide(node,fn){let start=null;node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});node.addEventListener('touchend',e=>{if(!start||e.touches.length)return;let t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY;start=null;if(Math.abs(x)>48&&Math.abs(x)>1.6*Math.abs(y))fn(x<0?1:-1)},{passive:true})}
function menu(open){$('menu').setAttribute('aria-expanded',open);$('topbar').classList.toggle('open',open);$('menu').innerHTML=icon(open?'px':'pm')}
$('menu').onclick=()=>menu($('menu').getAttribute('aria-expanded')!=='true');
$('topbar').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
const scrollBar=()=>$('topbar').classList.toggle('solid',scrollY>Math.min(500,$('home').clientHeight*.68));
addEventListener('scroll',scrollBar,{passive:true});scrollBar();
const featured=['garden','dine','porch','library','evening'];
let hero=0,visible=$('heroPic'),heroSerial=0;
function feature(n){
 hero=(featured.length+hero+n)%featured.length;
 const k=featured[hero],next=visible===$('heroPic')?$('otherPic'):$('heroPic'),serial=++heroSerial;
 next.removeAttribute('srcset');next.onload=()=>{if(serial!==heroSerial)return;
 visible.style.opacity='0';visible.alt='';next.style.opacity='1';next.alt=ROOMS[k].title;visible=next;
 $('featureText').textContent=ROOMS[k].title;$('heroIndex').textContent=number(hero+1);
 document.querySelector('.track i').style.transform='translateX('+(hero*100)+'%)'};
 next.src=image(k);
}
$('heroPrev').onclick=()=>feature(-1);$('heroNext').onclick=()=>feature(1);slide($('home'),feature);
let chosen=0,expanded=false,sequence=[],current,model=false;
const rendered=new Set(['porch','walk','lounge','connection','library','main']);
const galleryOrder='gate walk lounge dine garden library porch mud tv connection wet workshop parents verandah guest laundry single helpers stairs main kids bath guestup evening'.split(' ');
function gallery(idx=0,more=false){
 chosen=idx;expanded=more;
 all('#galleryFilters button').forEach((b,i)=>active(b,i===chosen));
 let keys=galleryOrder.filter(k=>!idx||ROOMS[k].group===idx);
 $('viewCount').textContent=number(keys.length)+' views';
 $('showMore').hidden=keys.length<=6||more;$('showMore').textContent='View all '+keys.length+' images';
 $('cards').replaceChildren();
 for(const key of keys.slice(0,more?keys.length:6)){
  const r=ROOMS[key],b=document.createElement('button');b.className='card';
  b.innerHTML='<span class="imageCell"><img src="'+image(key,true)+'" alt="" loading="lazy"><span class="circle">'+icon('pe')+'</span></span><span class="cardTitle"><strong>'+r.title+'</strong><small>'+number(galleryOrder.indexOf(key)+1)+'</small></span>';
  b.onclick=()=>openView(key,keys);$('cards').appendChild(b)
 }
}
all('#galleryFilters button').forEach((b,i)=>b.onclick=()=>gallery(i));$('showMore').onclick=()=>{gallery(chosen,true);$('cards').children[6]?.focus({preventScroll:true})};gallery();
function drawView(){
 const r=ROOMS[current];
 $('focusImg').src=model?''+current+'.jpg':image(current);
 $('focusImg').alt=r.title+' · '+(model?'Blender render':'AI finish study');
 $('pos').textContent=number(sequence.indexOf(current)+1)+' / '+number(sequence.length);
 $('credit').textContent=model?'Blender Cycles render':'AI finish study';
 $('modalTitle').textContent=r.title;
 $('explain').textContent=model?r.dim:r.info;
 $('stepIn').href=view(current);
 $('match').hidden=!rendered.has(current);$('match').textContent=model?'Finish study':'Blender render';
}
function openView(key,keys){sequence=keys;current=key;model=false;drawView();$('viewer').showModal()}
function next(n){current=sequence[(sequence.indexOf(current)+sequence.length+n)%sequence.length];model=false;drawView()}
$('match').onclick=()=>{model=!model;drawView()};$('close').onclick=()=>$('viewer').close();
$('before').onclick=()=>next(-1);$('after').onclick=()=>next(1);slide($('photo'),next);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){menu(false);return}
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 let d=e.key==='ArrowLeft'?-1:1;
 if($('viewer').open){e.preventDefault();next(d)}
 else if(scrollY<100&&!document.querySelector('dialog[open]')&&e.target.tagName!=='SELECT')feature(d)
});
const areas=[
{gate:[88.8,54],porch:[80.8,43.5],mud:[69.8,35],walk:[63.4,48],lounge:[46,56],tv:[49.4,67.5],dine:[49.2,39.5],connection:[41.8,44.4],garden:[32.3,60.4],workshop:[18.2,56.5],parents:[67,62.5],verandah:[69,78],guest:[19,22],wet:[34,41.8],laundry:[26.5,22],single:[33,19],helpers:[49.2,23]},
{stairs:[75.8,29],library:[82.4,55],main:[50,32],kids:[39.7,25],bath:[30,19],guestup:[13.5,24]}
];
let level=0,room='lounge';
function pick(k){
 room=k;const r=ROOMS[room];$('picked').src=image(k,true);$('picked').alt=r.title;
 $('pickedTitle').textContent=r.title;$('pickedInfo').textContent=r.dim;
 $('enterRoom').href=view(k);$('roomSelect').value=k;
 all('#pins button').forEach(b=>active(b,b.dataset.key===room))
}
function floor(n){
 level=n;
 const el=document.querySelector('#map img');el.src=''+(n?'upper':'ground')+'.png';
 el.height=n?1110:1103;el.alt=n?'Upper floor with library bridge and bedrooms':'Ground floor with lawn and garden lounge';
 all('#floors button').forEach((b,i)=>active(b,i===level));
 $('pins').replaceChildren();$('roomSelect').replaceChildren();
 for(const [key,xy] of Object.entries(areas[n])){
  let b=document.createElement('button');b.style.left=xy[0]+'%';b.style.top=xy[1]+'%';b.title=ROOMS[key].title;
  b.setAttribute('aria-label',b.title);b.dataset.key=key;b.innerHTML='<i></i>';b.onclick=()=>pick(key);$('pins').appendChild(b);
  $('roomSelect').appendChild(new Option(b.title,key))
 }
 pick(n?'library':'lounge');
}
all('#floors button').forEach((b,i)=>b.onclick=()=>floor(i));$('roomSelect').onchange=e=>pick(e.target.value);
$('roomPhoto').onclick=()=>openView(room,Object.keys(areas[level]));floor(0);
let zoom=1;
function sizePlan(n){
 const container=document.querySelector('.bigMap'),im=container.firstElementChild;
 const fractionX=(container.scrollLeft+container.clientWidth/2)/Math.max(container.scrollWidth,1);
 const fractionY=(container.scrollTop+container.clientHeight/2)/Math.max(container.scrollHeight,1);
 zoom=clamp(n,1,5);im.style.width=100*zoom+'%';
 container.scrollLeft=fractionX*container.scrollWidth-container.clientWidth/2;
 container.scrollTop=fractionY*container.scrollHeight-container.clientHeight/2;
 $('minus').disabled=zoom<=1;$('plus').disabled=zoom>=5
}
$('largePlan').onclick=()=>{
 const im=document.querySelector('.bigMap img'),pic=document.querySelector('#map img');
 im.alt=pic.alt;im.src=pic.src;
 $('largeLabel').textContent=level?'Upper floor':'Ground floor';$('openPlan').showModal();
 sizePlan(innerWidth<650?2.25:1);im.parentElement.scrollTop=0;
 im.parentElement.scrollLeft=im.parentElement.scrollWidth*areas[level][room][0]/100-im.parentElement.clientWidth/2
};
$('minus').onclick=()=>sizePlan(zoom/1.5);$('plus').onclick=()=>sizePlan(zoom*1.5);$('exitPlan').onclick=()=>$('openPlan').close();
const samples=[['teak','Teak','Library screen and dining rafters','dine'],['cane','Woven cane','Open chair backs on the verandah','verandah'],['limestone','Limestone','Kitchen counters and pale floors','wet'],['linen','Linen','Loose cushions and bedroom textiles','main'],['plaster','Lime plaster','Soft white walls along the entrance','walk']];
function material(i){
 const key=samples[i][3];$('matScene').src=image(key);$('matScene').alt=ROOMS[key].title;
 $('matCaption').textContent=ROOMS[key].title+'   ·   AI finish study';
 all('#samples button').forEach((b,j)=>active(b,i===j))
}
for(const [i,[k,title,note]] of samples.entries()){
 const b=document.createElement('button');
 b.innerHTML='<img loading="lazy" alt="" src="'+k+'.jpg"><span><strong>'+title+'</strong><small>'+note+'</small></span>'+icon('pa');b.onclick=()=>material(i);$('samples').appendChild(b)
}material(0);
let cached=null;
$('getModel').onclick=async()=>{
 const b=$('getModel'),status=$('fileSize');b.disabled=true;
 try{
  if(!cached){
   const parts=[];let bytes=0;status.textContent='Preparing model…';
   for(const part of ['model-a.bin','model-b.bin']){
    const res=await fetch(part);if(!res.ok)throw new Error('Missing download');
    const stream=res.body.getReader();
    for(;;){let {done,value}=await stream.read();if(done)break;parts.push(value);bytes+=value.byteLength;status.textContent='Loading '+Math.round(bytes/399543.10)+'%'}
   }
   if(bytes!==39954310)throw new Error('Model size');
   const model=new Blob(parts,{type:'application/octet-stream'});
   if(window.crypto?.subtle){
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',await model.arrayBuffer()));
    if(Array.from(hash,v=>v.toString(16).padStart(2,'0')).join('')!=='ada7ef8f7ba2501638404a6b5f1bdf8d614f42f0ec6baa00a3379b3f34383817')throw new Error('File integrity');
   }
   cached=URL.createObjectURL(model)
  }
  const link=document.createElement('a');link.href=cached;link.download='Vadaketh-House.blend';
  document.body.appendChild(link);link.click();link.remove();status.textContent='Download again · 40 MB';
 }catch(e){status.textContent='Download failed · Retry'}finally{b.disabled=false}
};
