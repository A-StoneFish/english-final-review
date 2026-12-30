(()=>{
'use strict';
const section=document.currentScript.dataset.section;
const key='freshman:fall:guide:'+section;
const theme={
 listening:['听力','#54b5fa','#105696'],cloze:['选词填空','#ff984e','#a54611'],
 matching:['段落匹配','#bd9af8','#60369f'],translation:['段落翻译','#ff9088','#a83232']
}[section];
const [name,color,ink]=theme;
const find=selectors=>selectors.split(',').map(s=>[...document.querySelectorAll(s)].find(e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height)).find(Boolean);

// Listening and translation share their normal renderers with the live demo.
function listen(){
 const original={mode,idx,unit,title:document.title};
 const start=mode==='home'?state.read:idx;
 const example=bank[start]?.memo?start:firstReady;
 const num=bank[example].qs[0].k;
 const fromHome=mode==='home';
 const readExample=()=>render('read',example,true);
 if(!fromHome)readExample();
 return {
  restore(){render(original.mode,original.idx,true);idx=original.idx;unit=original.unit;document.title=original.title},
  steps:[
   ...(fromHome?[['[data-go=read]','点对照背诵，进入本篇']]:[]),
   ['.memory-button','点锦囊，用一个故事串起答案',fromHome?readExample:null],
   ['#memory[open]','故事里的关键词对应每题答案',()=>previewDialog(pocket,'.memory-button')],
   ['.rowopt.rightanswer','带勾的是正确选项'],
   ['.qpair[data-q="'+num+'"] .qnum','点题号，定位原文依据'],
   ['strong[data-ref="'+num+'"],.ref','高亮处就是答案线索',()=>highlight(num)],
   ['[data-go=know]','背完这篇，点这里做标记'],
   ['[data-go=switch]','同一篇可以切到模拟自测'],
   ['.shuffle','只打乱每小题的选项',()=>render('exam',example,true)]
  ]
 };
}
function translate(){
 const id=cur().uid;
 const original=[filters[id],positions[id],memory.hide];
 const rich=p=>p.reason&&p.terms.length&&(p.trees.length||p.steps.length);
 const example=cur().ps.find(rich)||cur().ps.find(p=>p.reason)||current();
 const paint=(only,hide)=>{
   filters[id]=only;positions[id]=example.no;memory.hide=hide;render();
 };
 paint(false,false);
 return {
  restore(){
   [filters[id],positions[id],memory.hide]=original;
   if(original[2]===undefined)delete memory.hide;
   render();
  },
  steps:[
   ['.filter','勾选后，只看本篇星标段落'],
   ['.flag','点星标看入选理由，不代表押题',()=>paint(true,false)],
   ['[data-act=cn]','先遮住英文'],
   ['.original','看中文，试着译成英文',()=>paint(true,true)],
   ['[data-act=cn]','再点一次，核对英文原文'],
   ['.vocab .pair,.trans','对照中英文，记住词组',()=>paint(true,false)],
   ['[data-act=tree]','点这里拆解长句'],
   ['.tree .limbs,.tree','按标号对照句子成分',()=>previewDialog(pop,'[data-act=tree]')],
   ['[data-act=gloss]','筛选开启时，词表也只收星标段']
  ]
 };
}
let help=document.querySelector('[data-tour]');
if(!help){
 help=document.createElement('button');
 help.type='button';help.className='help';help.title='使用指南';
 help.setAttribute('aria-label','使用指南');help.setAttribute('aria-haspopup','dialog');
 help.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+color+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 4Q7 3 12 6Q17 3 22 4V19Q17 18 12 21Q7 18 2 19Z"/><path d="M12 6V21M5 9L9 10M5 13L9 14M15 10L19 9M15 14L19 13"/></svg><span>使用指南</span>';
 const style=document.createElement('style');
 style.textContent='.guide-tools .help{cursor:pointer;display:flex;align-items:center;gap:5px;white-space:nowrap;color:#154779;background:#fffef6;border:1.5px solid currentColor;padding:4px 10px;border-radius:18px;box-shadow:0 2px currentColor;font:600 14px/1.4 system-ui,sans-serif}.guide-tools .help:hover{background:#ffed92}.guide-tools .help svg{width:18px;height:18px}@media(max-width:960px){.workspace .guide-tools .help,.desk .guide-tools .help{padding:5px}.workspace .guide-tools .help span,.desk .guide-tools .help span{display:none}}@media(min-width:360px) and (max-width:960px){.desk .guide-tools .help span{display:inline}.desk .guide-tools .help{font-size:12px;padding:4px 6px;gap:2px}}@media(max-width:510px){.front .term{display:none}.front .guide-tools{width:100%;justify-content:space-between}}';
 document.head.append(style);
 function mount(){
  const link=document.querySelector('.home-link');
  if(!link||link.closest('.guide-tools'))return;
  const tools=document.createElement('div');tools.className='guide-tools';
  link.before(tools);tools.append(link,help);
 }
 mount();
 if(section==='listening')new MutationObserver(mount).observe(document.querySelector('#app'),{childList:true});
}
const layer=document.createElement('div');
layer.className='guide-layer';
layer.style.cssText='position:fixed;inset:0;z-index:2147483600;isolation:isolate;touch-action:none';
const view=layer.attachShadow({mode:'open'});
view.innerHTML=`<style>
 *{box-sizing:border-box}
 :host{--color:${color};--ink:${ink};color:#0c3f78;font:600 15px/1.48 "PingFang SC","Microsoft YaHei",sans-serif}
 .spot{position:absolute;border:0;padding:0;background:transparent;cursor:pointer;box-shadow:0 0 0 2px white,0 0 0 5px var(--color),0 0 0 7px white,0 0 0 155vmax #09274eb0}
 .spot svg{position:absolute;width:33px;height:36px;right:-19px;bottom:-17px;filter:drop-shadow(0 2px 0 #073c7533);pointer-events:none}
 .spot.flip svg{right:auto;left:-16px}
 .spot.read svg{display:none}
 aside{position:absolute;outline:none;display:grid;gap:12px;width:min(298px,calc(100vw - 24px));padding:15px 15px 17px;border:3px solid var(--color);border-radius:16px;background:#fffef6 radial-gradient(#7aabcf30 1px,transparent 1px) 0 0/13px 13px;box-shadow:0 4px var(--color),0 12px 25px #08244150}
 .tail{position:absolute;width:17px;height:17px;background:#fffef6;border:solid var(--color);border-width:3px 0 0 3px;transform:rotate(45deg);top:-10px}
 .above .tail{top:auto;bottom:-10px;transform:rotate(225deg)}
 h2{margin:0;text-align:center;line-height:1.52;font-size:clamp(16px,4.6vw,18px);text-wrap:balance;color:var(--ink);letter-spacing:.02em}
 h2 span{background:linear-gradient(transparent 71%,#ffec8c 71% 95%,transparent 95%)}
 .bar{display:grid;grid-template-columns:1fr 1.35fr;gap:12px}
 .bar button{display:flex;gap:7px;align-items:center;justify-content:center;height:36px;border:0;border-radius:9px;cursor:pointer;font:inherit;color:inherit}
 .skip{background:#166ac2;box-shadow:0 3px #104789;color:#fff!important}
 .next{background:#ffdf53;box-shadow:0 3px #e3a726}
 .next b{font:italic bold 15px Georgia}
 .bar button:hover{filter:brightness(1.05);transform:translateY(-1px)}
 .bar button:active{transform:translateY(2px)}
 button:focus-visible{outline:2px dashed #075697;outline-offset:4px}
 @media(prefers-reduced-motion:no-preference){
  .spot svg{animation:tap 1.6s ease-in-out infinite}
  @keyframes tap{0%,45%,100%{transform:translate(3px,4px)}25%{transform:scale(.9) translate(-3px,-4px)}}
 }
 @media(max-height:455px){aside{gap:6px;padding:7px 12px 10px}h2{font-size:16px}.bar button{height:32px}}
 </style>
 <button class="spot" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 36 40" stroke="#134b80" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="none">
 <path d="M6 10 2 9M10 6 8 2M16 6l2-4" stroke="#ffb422" stroke-width="3"/>
 <path fill="#fffef6" d="m18 34-12-9q-2-5 3-5l6 3-6-12q-1-5 4-4l6 9q1-5 6-2 2-4 6-1 6 7 2 16L21 36Z"/><path d="m17 34 15-7 2 5-14 7Z" fill="${color}"/></svg></button>
 <aside role="dialog" aria-modal="true" tabindex="-1" aria-label="${name}使用指南">
 <i class="tail"></i><h2 aria-live="polite"><span></span></h2>
 <div class="bar"><button class="skip">跳过教程</button><button class="next"><span>下一步</span><b></b></button></div>
 </aside>`;

// Let the guide highlight content inside the real popups without putting them above the guide.
let preview;
function previewDialog(dialog,selector){
 const trigger=find(selector);if(!trigger)return;
 preview=dialog;
 dialog.style.cssText='position:fixed;inset:0;margin:auto;z-index:2147483500;animation:none';
 if(dialog.id==='memory'){dialog.style.maxHeight='calc(100dvh - 180px)';dialog.style.bottom='125px'}
 dialog.show();
 trigger.click();
}
function closePreview(){
 if(!preview)return;
 preview.close();preview.removeAttribute('style');preview=null;
}
const ui=s=>view.querySelector(s),spot=ui('.spot'),card=ui('aside');
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
let tour,step,target,frame,scrolls,guards;
function position(){
 frame=0;
 if(!tour)return;
 const el=find(tour.steps[step][0]);
 if(!el)return show(step+1);
 if(el!==target){target=el;center()}
 const rect=el.getBoundingClientRect(),w=layer.clientWidth,h=layer.clientHeight;
 let x=rect.left,y=rect.top,right=rect.right,bottom=rect.bottom;
 for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){
   const css=getComputedStyle(p),r=p.getBoundingClientRect();
   if(css.overflowY!=='visible'){y=Math.max(y,r.top);bottom=Math.min(bottom,r.bottom)}
   if(css.overflowX!=='visible'){x=Math.max(x,r.left);right=Math.min(right,r.right)}
 }
 x=clamp(x-5,9,w-22);right=clamp(right+5,x+12,w-9);
 y=clamp(y-5,9,h-22);bottom=clamp(bottom+5,y+12,h-9);
 const cw=card.offsetWidth,ch=card.offsetHeight;
 const above=bottom+ch+35>h&&y>h-bottom;
 if(above)y=Math.max(y,ch+35);else bottom=Math.min(bottom,h-ch-35);
 const mid=(right+x)/2,left=clamp(mid-cw/2,12,w-cw-12);
 Object.assign(spot.style,{left:x+'px',top:y+'px',width:(right-x)+'px',height:(bottom-y)+'px',borderRadius:Math.min(15,(bottom-y)/2)+'px'});
 spot.classList.toggle('flip',right>w-22);
 card.classList.toggle('above',above);
 card.style.left=left+'px';card.style.top=clamp(above?y-ch-24:bottom+24,10,h-ch-13)+'px';
 ui('.tail').style.left=clamp(mid-left-11,15,cw-38)+'px';
}
function center(){target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})}
function schedule(){if(!frame)frame=requestAnimationFrame(position)}
function show(i){
 if(!tour||i>=tour.steps.length)return finish();
 closePreview();
 step=i;
 const [selector,text,prepare]=tour.steps[i];
 prepare?.();
 target=find(selector);
 if(!target)return show(i+1);
 spot.classList.toggle('read',!target.closest('button,label'));
 center();
 ui('h2 span').textContent=text;
 ui('.next span').textContent=i===tour.steps.length-1?'完成':'下一步';
 ui('.next b').textContent=(i+1)+'/'+tour.steps.length;
 position();
 if(!view.activeElement||view.activeElement===spot)card.focus({preventScroll:true});
}
function finish(){
 if(!tour)return;
 guards.abort();cancelAnimationFrame(frame);frame=0;
 closePreview();layer.remove();tour.restore();tour=null;
 try{localStorage.setItem(key,'1')}catch{}
 for(const [element,x,y] of scrolls){
   const node=typeof element==='string'?document.querySelector(element):element;
   node?.scrollTo({left:x,top:y,behavior:'instant'});
 }
 scrolls=null;requestAnimationFrame(()=>{if(!tour)help.focus({preventScroll:true})});
}
function keyboard(e){
 e.stopPropagation();
 if(e.key==='Escape'){e.preventDefault();finish()}
 else if(e.key==='ArrowRight'||(e.key==='Enter'&&view.activeElement===card)){
   e.preventDefault();if(!e.repeat)show(step+1);
 }else if(e.key==='Tab'){
   e.preventDefault();
   const skip=ui('.skip'),next=ui('.next');
   (view.activeElement===skip?next:view.activeElement===next?skip:e.shiftKey?next:skip).focus();
 }
}
function open(){
 if(tour||document.querySelector('dialog[open]'))return;
 const panes=['.reading .scroll','.steps','.reader:first-of-type','.zone:first-child .reader','.zone:last-child .reader','.quizflow','.statements','.passage-scroll','.index-rows','.focus','.annotation','.letter-strip'];
 scrolls=panes.flatMap(s=>{const el=document.querySelector(s);return el?[[s,el.scrollLeft,el.scrollTop]]:[]});
 scrolls.push([window,scrollX,scrollY]);
 guards=new AbortController();
 const opts={capture:true,signal:guards.signal};
 addEventListener('keydown',keyboard,opts);
 addEventListener('wheel',e=>e.preventDefault(),{...opts,passive:false});
 addEventListener('resize',()=>{if(target?.isConnected)center();schedule()},opts);
 addEventListener('scroll',schedule,opts);
 tour=section==='listening'?listen():section==='translation'?translate():notebook.tour();
 document.body.append(layer);
 show(0);
 document.fonts.ready.then(()=>{if(tour){center();schedule()}});
}
help.addEventListener('click',open);
ui('.skip').onclick=finish;
ui('.next').onclick=spot.onclick=()=>show(step+1);
let seen=false;
try{seen=localStorage.getItem(key)==='1'}catch{}
if(!seen)open();
})();

