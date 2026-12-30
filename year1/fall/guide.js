(()=>{
 const {section,title,color}=document.currentScript.dataset;
 const key='freshman:fall:guide:'+section;
 const host=document.createElement('div');
 host.className='guide-launch';
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{display:inline-flex;align-items:center;--c:${color};color:#154779;font:600 14px/1.4 "Microsoft YaHei",sans-serif;white-space:nowrap}
 button{cursor:pointer;color:inherit;font:inherit;display:flex;gap:5px;align-items:center;justify-content:center;border:1.5px solid currentColor;background:#fffef6;padding:4px 11px;border-radius:18px;box-shadow:0 2px currentColor}
 button:hover{background:#fff0a3}button:active{translate:0 2px;box-shadow:none}
 button:focus-visible{outline:3px dashed #2166ac;outline-offset:3px}
 svg{width:18px;height:18px}

@media(max-width:960px){.help{padding:4px;border-radius:50%}.help span{display:none}}</style>
 <button class="help" title="使用指南" aria-label="使用指南" aria-haspopup="dialog">
 <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="M2 4Q7 3 12 6Q17 3 22 4V19Q17 18 12 21Q7 18 2 19Z" fill="var(--c)"/><path d="M12 6V21M5 9L9 10M5 13L9 14M15 10L19 9M15 14L19 13"/></svg><span>使用指南</span></button>

 `;
 const help=root.querySelector('.help');
 const layer=document.createElement('div');
 layer.style.cssText='position:fixed;inset:0;z-index:2147483600;pointer-events:none;';
 const view=layer.attachShadow({mode:'open'});
 view.innerHTML=`<style>
 *{box-sizing:border-box}
 .spot{position:absolute;border-radius:18px;box-shadow:0 0 0 3px white,0 0 0 6px #07894c,0 0 0 8px white,0 0 22px 7px #ffef9390,0 0 0 150vmax #0b284f9e;pointer-events:none}
 aside{position:absolute;pointer-events:auto;color:#123e77;font:600 14px/1.3 'Microsoft Yahei',sans-serif;width:min(286px,92vw);background:#fffef7 radial-gradient(#82b8d63a 1px,transparent 1px) 0 0/13px 13px;border:3px solid ${color};border-radius:15px;padding:9px 12px 11px;box-shadow:0 3px ${color},0 8px 22px #08244140}
 .ink{position:relative;display:grid;place-items:center;margin:3px auto 0;height:36px;width:max-content;max-width:100%;font:normal 23px/1.35 GuideTitle,"Microsoft Yahei",sans-serif;color:#115348;isolation:isolate;white-space:nowrap}
 .ink:after{content:"";position:absolute;inset:65% -3px 14%;background:#ffeb87;transform:rotate(-1.5deg);z-index:-1}
 .ink.long{font-size:clamp(17px,5vw,19px)}
 .bar{display:grid;grid-template-columns:1fr 1.24fr;gap:12px;margin:11px 2px 3px}
 button{display:flex;align-items:center;justify-content:center;gap:8px;color:inherit;cursor:pointer;font:inherit;height:35px;padding:0 6px;border:0;border-radius:8px;transition:transform .15s;white-space:nowrap}
 button:hover{transform:translateY(-1px)}button:active{transform:translateY(2px)}button:focus-visible{outline:2px dashed #126b9c;outline-offset:3px}
 .close{color:white;background:#166ac2;box-shadow:0 3px #104789}
 .next{background:#ffdd4c;box-shadow:0 3px #e5a424}
 .bar{font:normal 16px/1 GuideTitle,"Microsoft Yahei",sans-serif}
 strong{font:inherit;font-size:15px}
 .tail{position:absolute;width:20px;height:20px;background:#fffef7;border:solid ${color};border-width:3px 0 0 3px;rotate:45deg;top:-11px}
 .above .tail{top:auto;bottom:-11px;rotate:225deg}
 @media(max-height:440px){aside{padding:3px 9px 5px}.ink{height:29px}.bar{margin-top:2px}}
 </style>
 <div class="spot"></div>
 <aside role="dialog" tabindex="-1" style="outline:none" aria-label="${title}指南"><i class="tail"></i>
 <h2 class="ink" aria-live="polite"></h2>
 <div class="bar"><button class="close">跳过教程</button><button class="next"><span>下一步</span><strong></strong></button></div>
 </aside>`;
 const q=s=>view.querySelector(s),note=q('aside'),spot=q('.spot'),ink=q('.ink');
 const labels=JSON.parse(document.getElementById('guide-labels').textContent);
 // Each index refers to the corresponding title in the supplied guide.
 const plan={
  listening:[[0,'.memory-button'],[2,'.qnum'],[3,'.rowopt.cn.rightanswer,.rowopt.cn,.stem.cn'],[4,'.ref'],[1,'[data-go=know]']],
  terms:[[0,'#citrus-terms .tabs'],[2,'[data-act=pick]:not(.here)'],[1,'[data-act=mask]'],[3,'#citrus-terms .memory']],
  reading:[[1,'.headline .tabs'],[2,'.guide .brief,.guide summary'],[3,'.pair .stem'],[4,'[data-do=hide]'],[0,'[data-do=exam]']],
  translation:[[0,'.filter'],[1,'[data-act=cn]'],[2,'[data-act=tree]'],[3,'.vocab [data-act=gloss],.vocab']],
  writing:[[0,'.dir mark,.task'],[2,'.logic .thought,.logic'],[3,'.track'],[1,'[data-act=gloss]']]
 }[section];
 let steps=[],at=0,seen=false,target,frame,origin;
 try{seen=localStorage.getItem(key)==='1'}catch{}
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 function find(selectors){
  for(const selector of selectors.split(',')){
   const el=[...document.querySelectorAll(selector)].find(n=>n.getClientRects().length&&n.getBoundingClientRect().height);
   if(el)return el
  }
 }
 function layout(){
  frame=0;
  if(!layer.isConnected)return;
  if(!target?.isConnected){finish();return}
  const r=target.getBoundingClientRect(),w=innerWidth,h=innerHeight;
  let l=Math.max(9,r.left-4),t=Math.max(9,r.top-4),right=Math.min(w-9,r.right+4),bottom=Math.min(h-9,r.bottom+4);
  for(let p=target.parentElement;p&&p!==document.body;p=p.parentElement){
   const s=getComputedStyle(p),b=p.getBoundingClientRect();
   if(s.overflowY!=='visible'){t=Math.max(t,b.top);bottom=Math.min(bottom,b.bottom)}
   if(s.overflowX!=='visible'){l=Math.max(l,b.left);right=Math.min(right,b.right)}
  }
  if(bottom<=t||right<=l){finish();return}
  const nh=note.offsetHeight,nw=note.offsetWidth;
  const above=bottom+nh+34>h&&t>h-bottom;
  const cx=(right+l)/2,left=clamp(cx-nw/2,8,w-nw-8);
  if(above)t=Math.max(t,nh+35);else bottom=Math.min(bottom,h-nh-35);
  Object.assign(spot.style,{left:l+'px',top:t+'px',width:right-l+'px',height:bottom-t+'px',borderRadius:Math.min(22,(bottom-t)/2)+'px'});
  note.classList.toggle('above',above);
  note.style.left=left+'px';
  note.style.top=(above?t-nh-25:bottom+25)+'px';
  q('.tail').style.left=clamp(cx-left-12,16,nw-40)+'px';
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(layout)}
 function show(i){
  if(i>=steps.length)return finish();
  at=i;
  const [idx,selectors]=steps[i];target=find(selectors);
  if(!target)return show(i+1);
  target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  ink.textContent=labels[idx];
  ink.classList.toggle('long',labels[idx].length>9);
  q('.next strong').textContent=(i+1)+'/'+steps.length;
  q('.next span').textContent=i===steps.length-1?'完成':'下一步';
  layout();
  if(!view.activeElement)note.focus({preventScroll:true});
 }
 function finish(restore=true){
  if(!layer.isConnected)return;
  layer.remove();seen=true;
  try{localStorage.setItem(key,'1')}catch{}
  removeEventListener('resize',schedule);
  removeEventListener('scroll',schedule,true);
  removeEventListener('keydown',keyboard,true);
  removeEventListener('click',outside,true);
  cancelAnimationFrame(frame);frame=0;
  if(restore){
   for(const [node,x,y] of origin)if(node.isConnected)node.scrollTo({left:x,top:y,behavior:'instant'});
   help.focus({preventScroll:true})
  }
 }
 function outside(e){
  if(e.composedPath().includes(layer))return;
  if(target.contains(e.target)){finish(false);return}
  e.stopPropagation();e.preventDefault();finish();
 }
 function keyboard(e){
  if(e.key==='Escape'){e.preventDefault();finish()}
  if(e.key==='ArrowRight')show(at+1);
  if(e.key==='Tab'){
   const buttons=[...view.querySelectorAll('button:enabled')];
   const next=(buttons.indexOf(view.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length;
   buttons[next].focus();e.preventDefault()
  }
  e.stopPropagation()
 }
 function open(){
  steps=plan.filter(([,s])=>find(s));if(!steps.length)return;
  origin=[...document.querySelectorAll('*')].filter(n=>n.scrollHeight>n.clientHeight&&n.clientHeight>0).map(n=>[n,n.scrollLeft,n.scrollTop]);
  document.body.append(layer);layer.className='guide-layer';
  addEventListener('resize',schedule);
  addEventListener('scroll',schedule,true);
  addEventListener('keydown',keyboard,true);
  addEventListener('click',outside,true);
  show(0)
 }
 help.onclick=()=>{document.getElementById('tour').hidden=!document.querySelector('.qpair,.reading .original');document.getElementById('methods').showModal()};document.getElementById('tour').onclick=()=>{document.getElementById('methods').close();open()};q('.close').onclick=()=>finish();q('.next').onclick=()=>show(at+1);
 function mount(){
  const link=document.querySelector('.home-link');
  if(!link||link.closest('.guide-tools'))return;
  if(layer.isConnected)finish(false);
  const tools=document.createElement('div');
  tools.className='guide-tools';
  link.before(tools);tools.append(link,host);
  if(!seen&&document.querySelector('.qpair,.reading .original'))open();
 }
 if(section==='listening'){
  const sync=()=>{if(mode==='read')mount()};
  new MutationObserver(sync).observe(document.getElementById('app'),{childList:true});sync()
 }else mount();
})();

