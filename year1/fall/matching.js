// A response belongs to a question, never to its position in the shuffled list.
(()=>{
const {$,items,data,modes,root,esc,pad,read,save,ico,btn,press,en,panel,header}=notebook;
let unit,article,letters,letter,choices,order,quiz=false;
const state=()=>items[unit]+':'+article.id;
const key=kind=>kind+':'+state();
const questions=()=>article.questions;
const matches=k=>questions().filter(q=>q.answer===k);
const positionKey=()=>key(quiz?'practiceLetter':'studyLetter');
const count=()=>Object.keys(choices).length;
const shuffled=()=>order.some((id,pos)=>id!==pos);
function load(kind){
 try{return JSON.parse(read(key(kind)))}catch{return null}
}
function change(i){
 if(!items[i])return;
 unit=i;save('unit',items[i]);article=data[items[i]][0];letters=Object.keys(article.paragraphs);
 const old=load('quiz'),saved=load('order'),ids=questions().map((q,j)=>j);
 choices={};
 for(const j of ids)if(letters.includes(old?.[j]))choices[j]=old[j];
 order=Array.isArray(saved)&&saved.length===ids.length&&ids.every(j=>saved.includes(j))?saved:ids;
 header(i);go(read(positionKey())||letters[0]);
}
function shuffle(){
 const ids=questions().map((q,i)=>i);
 if(!shuffled()){
  for(let i=ids.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  if(ids.every((id,i)=>id===i))ids.push(ids.shift());
 }
 order=ids;save(key('order'),JSON.stringify(order));drawChoices();
 $('.utilities').innerHTML=utilities();
}
function marked(text,qs,field){
 const ranges=qs.map(q=>{
  const phrase=q[field],at=text.toLowerCase().indexOf(phrase.toLowerCase());
  return {at,end:at+phrase.length,no:q.no};
 }).sort((a,b)=>a.at-b.at);
 let html='',start=0;
 for(const {at,end,no} of ranges){
  if(at<start)continue;
  html+=esc(text.slice(start,at))+'<mark class="tint-'+(qs.length>1&&no===qs[1].no?'2':'1')+'">'+esc(text.slice(at,end))+'</mark>';
  start=end;
 }
 return html+esc(text.slice(start));
}
function source(k,withZh,showHints){
 const p=article.paragraphs[k],qs=showHints?matches(k):[];
 return (p.heading?'<div class="subhead">'+esc(p.heading)+(withZh?'<small>'+esc(p.headingZh)+'</small>':'')+'</div>':'')+
 en(marked(p.en,qs,'evidence'),'passage-en')+(withZh?'<p class="meaning">'+marked(p.translation,qs,'evidenceZh')+'</p>':'');
}
function pair(q,i,withZh){
 return '<div class="matched-card tone-'+(i+1)+'"><div class="pair-no">No. '+pad(q.no)+'</div>'+
 en(marked(q.en,[q],'cue'),'question')+(withZh?'<p class="meaning">'+marked(q.zh,[q],'cueZh')+'</p>'+
 '<div class="reason">'+ico('pen')+'<div><b>匹配依据</b>'+esc(q.why)+'</div></div>':'')+'</div>';
}
function notes(){
 const qs=matches(letter),p=article.paragraphs[letter];
 const next=letters.findIndex((l,i)=>i>letters.indexOf(letter)&&matches(l).length);
 if(!qs.length)return '<div class="unpaired"><svg aria-hidden="true"><use href="#match"/></svg><strong>本段没有对应题干</strong><p>'+esc(p.zh)+'</p>'+
 (next>=0?btn('part','下一个匹配段 '+letters[next]+ico('right'),letters[next]):'')+'</div>';
 return qs.map((q,i)=>pair(q,i,true)).join('');
}
function utilities(){
 return (quiz?btn('shuffle',ico('shuffle')+(shuffled()?'恢复原序':'打乱选项'),'','tool-link',press(shuffled()))+
 btn('redo',ico('refresh')+'重做本篇')+btn('check','核对答案','','tool-link grade'):
 btn('index',ico('list')+'整篇速记','','tool-link')+btn('full',ico('book')+'原文','','tool-link'));
}
function rows(){
 return order.map((i,pos)=>{
  const q=questions()[i],k=choices[i];
  return btn('pick','<b class="socket">'+(k||'')+'</b><span lang="en">'+esc(q.en)+'</span>',i,
   'statement'+(k?' filled':''),press(k===letter)+' aria-label="'+esc('第'+(pos+1)+'题，'+(k?'已选 '+k:'未选')+'，'+q.en)+'"');
 }).join('');
}
function drawChoices(){
 const list=$('.statements');
 list.innerHTML=rows();
 $('.score-count').textContent='已填 '+count()+' / '+order.length;
}
function assign(b){
 const i=+b.dataset.v,keyboard=b.matches(':focus-visible');
 if(choices[i]===letter)delete choices[i];else choices[i]=letter;
 save(key('quiz'),JSON.stringify(choices));
 const old=$('.statements').scrollTop;
 drawChoices();
 $('.statements').scrollTop=old;
 if(keyboard)$('.statement[data-v="'+i+'"]').focus({preventScroll:true});
}
// Long passages keep their translation in the same pane. Provide a shortcut if it is below the fold.
function updateFold(){
 const pane=$('.recite .passage-scroll');
 if(!pane)return;
 const link=$('.read-on');
 if(pane.scrollHeight<=pane.clientHeight+1){delete pane.dataset.fold;return}
 const atEnd=pane.scrollTop+pane.clientHeight>=pane.scrollHeight-2;
 pane.dataset.fold=atEnd?'top':'bottom';
 link.querySelector('span').textContent=atEnd?'回到原文':'跳至译文';
}
window.addEventListener('resize',updateFold);
function go(k,demo=false){
 letter=letters.includes(k)?k:letters[0];if(!demo)save(positionKey(),letter);
 const i=letters.indexOf(letter),last=i===letters.length-1;
 const p=article.paragraphs[letter];
 root.innerHTML='<div class="tools"><div class="study-switch">'+modes.map((m,j)=>btn('mode',ico(j?'pen':'book')+m,j,'',press(+quiz===j))).join('')+
 '</div><div class="utilities">'+utilities()+'</div></div>'+
 '<div class="parallel '+(quiz?'practice':'recite')+'"><div class="leaf"><div class="leaf-title"><i>Par '+letter+'</i>'+
 (quiz?'<span>段落原文</span>':'<strong>'+esc(p.label)+'</strong>'+btn('scroll','<span>跳至译文</span>'+ico('down'),'','read-on'))+'</div><div class="passage-scroll'+(p.en.length>430?' long':'')+'" tabindex="0">'+source(letter,!quiz,!quiz)+'</div></div>'+
 (quiz?'<div class="answer-leaf"><div class="answer-top">匹配题干<small class="score-count" aria-live="polite"></small></div><div class="statements"></div></div>':
 '<div class="annotation">'+notes()+'</div>')+'</div>'+
 '<div class="move">'+btn('prev',ico('left')+'上一段','','',i?'':'disabled')+
 '<div class="letter-strip">'+letters.map(l=>btn('part',l,l,'',l===letter?'aria-current="step"':'')).join('')+'</div>'+
 '<label class="letter-select">段落 <select aria-label="跳转到段落">'+letters.map(l=>'<option '+(l===letter?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+
 btn(last?(quiz?'check':'first'):'next',(last?(quiz?'核对答案':'回到首段'):'下一段')+ico('right'),'','forward')+'</div>';
 $('.letter-select select').onchange=ev=>go(ev.target.value);
 if(!quiz){
  $('.passage-scroll').onscroll=updateFold;
  updateFold();
 }else{
  drawChoices();
  const list=$('.statements'),active=$('.statement[aria-pressed=true]');
  if(active)list.scrollTop=active.offsetTop-(list.clientHeight-active.offsetHeight)/2;
 }
}
// Use an actual match. Temporarily assign the preceding paragraph, then correct it.
notebook.tour=()=>{
 const original={quiz,choices,order,letter};
 const q=questions().findIndex(q=>letters.indexOf(q.answer)>0);
 const correct=questions()[q].answer,prev=letters[letters.indexOf(correct)-1];
 const option='.statement[data-v="'+q+'"]';
 choices={};order=questions().map((_,i)=>i);quiz=false;go(correct,true);
 return {
  restore(){({quiz,choices,order,letter}=original);go(letter,true)},
  steps:[
   ['.passage-en mark','先看原文里标出的线索'],
   ['.matched-card .question mark','对照题干，看同一意思怎么改写'],
   ['[data-act=index]','整篇速记可以回看全部配对'],
   ['[data-act=mode][data-v="1"]','切到匹配自测'],
   [option,'试点题干，填入当前段号 '+prev,()=>{quiz=true;go(prev,true)}],
   ['[data-act=next]','刚填了 '+prev+'，再读下一段',()=>{choices[q]=prev;drawChoices()}],
   [option,'发现 '+correct+' 更合适？再点这道题',()=>go(correct,true)],
   [option,'已改成 '+correct+'，再点一次可取消',()=>{choices[q]=correct;drawChoices()}],
   ['[data-act=shuffle]','只打乱题干，段落顺序不变'],
   ['.utilities [data-act=check]','做完在这里核对答案']
  ]
 };
};
function modal(kind){
 let title,body;
 if(kind==='full'){
  title=article.title;
  body='<details class="instruction"><summary>原题要求</summary><p lang="en">'+esc(article.direction)+'</p></details><div class="scroll-body originals">'+letters.map(k=>
   '<div class="duo"><div><div class="pair-no">Par '+k+'</div>'+source(k,false,true)+'</div><div>'+
   (matches(k).map((q,i)=>pair(q,i,false)).join('')||'<span class="dash">—</span>')+'</div></div>').join('')+'</div>';
 }else if(kind==='index'){
  title='整篇速记';
  body='<div class="scroll-body overview">'+questions().map((q,i)=>btn('locate','<i>'+pad(q.no)+'</i><span lang="en">'+esc(q.cue)+'</span><b class="letter">'+q.answer+'</b><span>'+esc(article.paragraphs[q.answer].label)+'</span>',q.answer)).join('')+'</div>';
 }else if(kind==='redo'){
  title='重新自测？';body='<p>只清除本单元的自测答案。</p><div class="reader-foot">'+btn('close','取消')+btn('reset','重新开始','','forward')+'</div>';
 }else{
  title='答对 '+questions().filter((q,i)=>choices[i]===q.answer).length+' / '+order.length+' 题';
  body='<div class="scroll-body overview grading">'+order.map((i,pos)=>{
   const q=questions()[i],v=choices[i],ok=v===q.answer;
   return btn('review','<i>'+pad(pos+1)+'</i><span lang="en">'+esc(q.en)+'</span><b>'+(ok?'✓ '+v:(v||'—')+' → '+q.answer)+'</b>',q.answer,ok?'correct':'incorrect','title="查看匹配依据"');
  }).join('')+'</div>';
 }
 panel.dataset.view=kind;
 panel.innerHTML='<div class="r-title"><h2 id="reader-name">'+esc(title)+'</h2>'+btn('close','×','','close-reader','aria-label="关闭"')+'</div>'+body;
 panel.showModal();
}
function step(delta){const k=letters[letters.indexOf(letter)+delta];if(k)go(k)}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;
 const {act,v}=b.dataset;
 switch(act){
 case 'unit':return change(+v);
 case 'mode':quiz=!!+v;return go(read(positionKey())||letters[0]);
 case 'scroll':{
  const pane=$('.passage-scroll');
  pane.scrollTop=pane.dataset.fold==='top'?0:pane.scrollHeight;
  return updateFold();
 }
 case 'prev':return step(-1);
 case 'next':return step(1);
 case 'first':return go(letters[0]);
 case 'part':return go(v);
 case 'pick':return assign(b);
 case 'shuffle':return shuffle();
 case 'redo':case 'full':case 'index':case 'check':return modal(act);
 case 'locate':case 'review':panel.close();quiz=false;return go(v);
 case 'close':return panel.close();
 case 'reset':choices={};save(key('quiz'),'{}');panel.close();return go(letters[0]);
 }
});
document.addEventListener('keydown',ev=>{
 if(ev.altKey||ev.ctrlKey||ev.metaKey||$('dialog[open]')||ev.target.closest('select'))return;
 if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();step(ev.key==='ArrowRight'?1:-1)}
});
change(Math.max(0,items.indexOf(read('unit'))));
document.fonts.ready.then(updateFold);
})();
