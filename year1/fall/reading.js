(()=>{
const {$,items,data,modes,root,esc,pad,read,save,ico,btn,press,en,panel,header}=notebook;
let showOptions=false;
let unit,e,part,quiz=false,masked=false,hideZh=false,revealed,choices,review=false,cursor;
const current=()=>e.questions[part],state=()=>items[unit]+':'+e.id;
const answered=i=>choices[i]===e.questions[i].answer;
const known=i=>quiz?answered(i):!masked||revealed.has(i);
const remember=()=>save('quiz:'+state(),JSON.stringify(choices));
function change(u){
 unit=u;e=data[items[u]][0];save('unit',items[u]);
 part=Number(read('part:'+state()))||0;if(!e.questions[part])part=0;
 choices={};try{const old=JSON.parse(read('quiz:'+state()));if(old&&typeof old==='object')e.questions.forEach((q,i)=>{if(Object.hasOwn(e.bank,old[i]))choices[i]=old[i]})}catch{}
 revealed=new Set();review=false;showOptions=false;
 render();
}
function tools(){
 return '<div class="tools"><div class="study-switch">'+modes.map((m,i)=>btn('mode',ico(i?'pen':'book')+m,i,'',press(+quiz===i))).join('')+btn('expand',ico('list')+(quiz?'答题卡':'整篇速记'),'','open-index')+'</div><div class="utilities">'+
 (quiz?btn('redo',ico('refresh')+'重做本篇'):btn('zh',hideZh?'显示中文':'遮住中文','', '',press(hideZh))+btn('mask',ico('eye')+(masked?'显示答案':'遮住答案'),'','',press(masked)))+
 (!quiz?btn('words',ico('list')+'词库','','tool-link'):'')+
 btn('full',ico('book')+'原文','','tool-link')+'</div></div>';
}
function indexList(){
 const rows=e.questions.map((q,i)=>{
  const a=q.answer,k=choices[i],active=i===part,show=known(i);
  const rhs=quiz?(k?'<b class="letter">'+k+'</b>'+(answered(i)?' ✓':' ×'):'—'):
    show?'<b class="letter">'+a+'</b>'+esc(e.bank[a]):'<span class="dots">•••</span>';
  return btn('part','<i>'+pad(i+1)+'</i><span lang="en">'+esc(q.cue).replace('~','<em></em>')+'</span><strong>'+rhs+'</strong>',i,
   'line'+(active?' active':'')+(quiz&&k?answered(i)?' correct':' incorrect':''),active?'aria-current="step"':'');
 }).join('');
 const mini=e.questions.map((q,i)=>btn('part',pad(i+1),i,'mini'+(i===part?' active':'')+(quiz&&choices[i]?answered(i)?' correct':' incorrect':''))).join('');
 return '<aside><div class="mobile-index">'+mini+'</div>'+
 '<div class="index-title"><span>'+ico('list')+(quiz?'答题卡':'整篇速记')+'</span><small>'+(quiz?'已答 '+Object.keys(choices).length+' / 10':'搭配 → 答案')+'</small></div>'+
 '<div class="index-rows">'+rows+'</div></aside>';
}
const label=(type,title)=>'<h3><i>'+type+'</i>'+esc(title)+'</h3>';
function fill(str){
 return esc(str).replace(/\{\{(\d+)\}\}/g,(_,n)=>{
  const i=+n-1,a=e.questions[i].answer,letter=quiz?(i===part||answered(i)?choices[i]:''):known(i)?a:'';
  const word=letter?e.bank[letter]:null;
  return btn('slot','<sup>'+pad(n)+'</sup>'+(word?esc(word):'______'),i,'gap'+(i===part?' chosen':'')+(quiz&&letter?(answered(i)?' correct':' incorrect'):''),
    'aria-label="第'+n+'空 '+(word||'未显示')+'"');
 });
}
function zh(t,label=''){return !hideZh?'<p class="meaning">'+(label?'<b>'+label+'</b> ':'')+esc(t)+'</p>':''}
function reason(q){
 return hideZh?'':'<div class="reason">'+ico('pen')+'<div><b>选词依据</b>'+esc(q.why)+'</div></div>';
}
function passageIndex(i){return e.text.split('\n\n').findIndex(s=>s.includes('{{'+(i+1)+'}}'))}
function clozeText(q,show){
 const i=passageIndex(part),s=e.text.split('\n\n')[i];
 const short=quiz||s.length>330;
 const sentences=s.split(/(?<=[.!?]) (?=[A-Z])/);
 const sn=sentences.findIndex(line=>line.includes('{{'+q.no+'}}'));
 const translated=short?e.translations[i].split('。')[sn]+'。':e.translations[i];
 const context=short?sentences[sn]:s;
 
 return '<div class="task">'+label('No. '+pad(q.no),short?'原句':'原文填空')+en(fill(context),'cloze-source')+
  (show?zh(translated):'')+'</div>';
}
function solution(q){
 const a=q.answer;
 return ('<div class="solution"><b class="letter">'+a+'</b>'+en(esc(e.bank[a]))+(hideZh?'':'<span>'+esc(e.gloss[a])+'</span>')+'</div>')+reason(q);
}
function exercise(q){
 const picked=choices[part],ok=answered(part),explain=ok||review;
 const opts=Object.entries(e.bank).map(([k,val])=>{
  const used=e.questions.some((other,j)=>j!==part&&answered(j)&&choices[j]===k);
  return btn('pick','<b>'+k+'</b>'+esc(val),k,'option'+(used?' used':'')+(picked===k?ok?' correct':' incorrect':'')+(review&&k===q.answer?' correct':''),press(picked===k)+(used?' disabled':''));
 }).join('');
 const retry=picked&&!ok&&!review&&!hideZh?'<div class="retry">'+(esc(e.bank[picked]+'　'+e.gloss[picked]))+'</div>':'';
 const feedback=ok?'<b class="correct">✓ 答对了</b>':picked?'<b class="incorrect">再想想</b>':'';
 return '<div class="choose"><div class="choose-header">'+'备选词库'+'<span aria-live="polite">'+feedback+'</span>'+
 (ok?btn('options',showOptions?'收起选项':'展开选项','','hint-link','aria-expanded="'+showOptions+'"'):!review?btn('peek','查看答案','','hint-link'):'')+'</div>'+retry+'<div class="opts" '+(ok&&!showOptions?'hidden':'')+'>'+opts+'</div></div>'+(explain?solution(q):'');
}
function render(){
 header(unit);
 const q=current(),show=known(part);
 const task=clozeText(q,show);
 const content=quiz?exercise(q):show?solution(q):btn('reveal','查看第 '+q.no+' 题答案','','reveal-card');
 const last=part===9;
 const nav='<div class="move">'+btn('prev',ico('left')+'上一题','','',part?'':'disabled')+
 btn('expand',ico('list')+(quiz?'答题卡':'整篇速记'),'','mobile-more')+
 '<span class="position">'+pad(part+1)+' <small>/ 10</small></span>'+
 btn(last?'finish':'next',(last?(quiz?'自测回顾':unit===7?'回到首题':'下一单元'):'下一题')+ico('right'),'','forward')+'</div>';
 root.innerHTML=tools()+'<div class="spread">'+indexList()+'<section class="focus">'+task+content+nav+'</section></div>';
}
// The tour borrows the current sentence. Only the real quiz writes choices.
notebook.tour=()=>{
 const original={quiz,masked,hideZh,revealed,choices,review,showOptions};
 const answer=current().answer;
 const draw=(testing,hidden=false,picked=false)=>{
  quiz=testing;masked=hidden;hideZh=false;review=false;showOptions=false;
  revealed=new Set();choices=picked?{[part]:answer}:{};render();
 };
 draw(false);
 return {
  restore(){({quiz,masked,hideZh,revealed,choices,review,showOptions}=original);render()},
  steps:[
   ['.line.active,.mini.active','点题号，回到原句'],
   ['.gap.chosen','把填入的词和前后搭配一起记'],
   ['[data-act=mask]','遮住答案，试着自己填'],
   ['.reveal-card','点这里，只揭晓这一空',()=>draw(false,true)],
   ['[data-act=words]','词库里能查全部备选词的意思',()=>draw(false)],
   ['[data-act=mode][data-v="1"]','换到选词自测'],
   ['.option[data-v="'+answer+'"]','选中一空后，点词填入',()=>draw(true)],
   ['.gap.chosen','答对变绿，这个词就用过了',()=>draw(true,false,true)]
  ]
 };
};
function go(i){
 if(!e.questions[i])return;
 part=i;review=false;showOptions=false;save('part:'+state(),part);render();
 const t=$('.tools').getBoundingClientRect().top;
 if(t<0)window.scrollBy(0,t-5);
}
function fullText(){
 const keys=e.translations.map((_,i)=>i+1);
 const nav='<div class="reader-nav">'+keys.map((k,i)=>btn('browse',k,i,'',press(i===cursor))).join('')+'</div>';
 const body=en(fill(e.text.split('\n\n')[cursor]))+(!quiz&&!masked?zh(e.translations[cursor]):'');
 const foot=btn('browse',ico('left')+'上一段',cursor-1,'',cursor?'':'disabled')+
 btn('browse','下一段'+ico('right'),cursor+1,'',cursor<keys.length-1?'':'disabled');
 return nav+'<div class="scroll-body">'+body+'</div><div class="reader-foot">'+foot+'</div>';
}
function modal(kind){

 let title='',body='';
 if(kind==='index'){
  title=quiz?'答题卡':'整篇速记';
  body='<div class="scroll-body">'+$('.index-rows').innerHTML+'</div>';
 }else if(kind==='full'){
  title=e.title;body=(e.direction?'<details class="instruction"><summary>原题要求</summary><p lang="en">'+esc(e.direction)+'</p></details>':'')+fullText();
 }else if(kind==='words'){
  title='备选词库';
  body='<div class="scroll-body glossary">'+Object.entries(e.bank).map(([k,v])=>{
   const i=e.questions.findIndex(q=>q.answer===k);
   const item='<b>'+k+'</b><span lang="en">'+esc(v)+'</span><small>'+esc(e.gloss[k])+'</small>';
   return i<0||masked?'<div>'+item+'</div>':btn('slot',item+'<i>'+pad(i+1)+'</i>',i);
  }).join('')+'</div>';
 }else if(kind==='redo'){
  title='重新自测？';body='<p>只清除本单元这一次的答题记录。</p><div class="reader-foot">'+btn('close','取消')+btn('reset','重新开始','','forward')+'</div>';
 }else{
  title='自测回顾';
  body='<div class="scroll-body results">'+e.questions.map((q,i)=>btn('slot',pad(i+1)+'　'+esc(q.cue.replace('~','___'))+'<b>'+(answered(i)?'✓ 正确':choices[i]?'再试一次':'未答')+'</b>',i,answered(i)?'correct':'')).join('')+'</div>';
 }
 panel.innerHTML='<div class="r-title"><h2 id="reader-name">'+esc(title)+'</h2>'+btn('close','×','','close-reader','aria-label="关闭"')+'</div>'+body;
 if(!panel.open)panel.showModal();
 if(kind==='full')panel.querySelector('.reader-nav [aria-pressed=true]').focus({preventScroll:true});
}

document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;
 const {act,v}=b.dataset;
 switch(act){
 case 'unit': return change(+v);
 case 'mode':quiz=!!+v;review=false;showOptions=false;break;
 case 'mask':masked=!masked;revealed.clear();break;
 case 'reveal':revealed.add(part);break;
 case 'zh':hideZh=!hideZh;break;
 case 'slot':case 'part':if(panel.open)panel.close();return go(+v);
 case 'expand':return modal('index');
 case 'prev':return go(part-1);
 case 'next':return go(part+1);
 case 'finish':if(quiz)return modal('results');if(unit<7)change(unit+1);return go(0);
 case 'pick':
   if(Object.keys(choices).some(k=>+k!==part&&choices[k]===v&&answered(+k)))return;

   choices[part]=v;review=false;showOptions=false;remember();break;
 case 'options':showOptions=!showOptions;break;
 case 'peek':review=true;break;
 case 'words':case 'redo':return modal(act);
 case 'reset':choices={};remember();panel.close();return go(0);
 case 'full':cursor=passageIndex(part);return modal('full');
 case 'browse':cursor=+v;return modal('full');
 case 'close':return panel.close();
 }
 render();
 if(['mode','mask','pick','peek'].includes(act)&&$('.tools').getBoundingClientRect().top<0) $('.tools').scrollIntoView();
});
document.addEventListener('keydown',ev=>{
 if(ev.altKey||ev.ctrlKey||ev.metaKey||$('dialog[open]'))return;
 if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();go(part+(ev.key==='ArrowRight'?1:-1))}
});
change(Math.max(0,items.indexOf(read('unit'))));
})();
