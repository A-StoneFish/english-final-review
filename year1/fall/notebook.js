const notebook=(()=>{
const $=s=>document.querySelector(s);
const {id,items,data,modes}=JSON.parse($('#config').textContent);
const root=$('#workspace');
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(2,'0');
const key='freshman:fall:'+id+':';
function read(k){try{return localStorage.getItem(key+k)}catch{return null}}
function save(k,v){try{localStorage.setItem(key+k,v)}catch{}}
const book={shuffle:'M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3q3 0 5-4m2-4q2-4 5-4h3m-4 4 4-4-4-4',book:'M2 4q5-2 10 1 5-3 10-1v16q-5-2-10 1-5-3-10-1ZM12 5v16M5 9l4 1m6 0 4-1M5 13l4 1m6 0 4-1',
 eye:'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M3 3l18 18',
 pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-6 2Zm10-10 4 4M4 16l4 4M13 21h9',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',list:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',
 refresh:'M3 5v6h6M4 10a8 8 0 1 1 1 7',down:'m5 9 7 7 7-7'};
const ico=k=>'<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+book[k]+'"/></svg>';
const btn=(a,label,v='',cls='',attrs='')=>`<button type="button" class="${cls}" data-act="${a}" data-v="${esc(v)}" ${attrs}>${label}</button>`;
const press=b=>'aria-pressed="'+b+'"';
const en=(html,cls='')=>'<div class="english '+cls+'" lang="en">'+html+'</div>';
const panel=document.createElement('dialog');
panel.id='pages-reader';panel.setAttribute('aria-labelledby','reader-name');document.body.append(panel);
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>$('#'+b.dataset.open).showModal());
const tabs=[...document.querySelectorAll('.choices button')];
tabs.forEach((b,i)=>b.onclick=()=>{
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j));
 document.querySelectorAll('.panel').forEach((p,j)=>p.hidden=i!==j);
});
const directory=document.createElement('dialog');
directory.id='directory';
directory.setAttribute('aria-label','单元目录');
directory.innerHTML='<div class="r-title"><h2>单元目录</h2><button class="dismiss" aria-label="关闭">×</button></div>';
directory.append($('#units'));document.body.append(directory);
directory.onclick=ev=>{if(ev.target.closest('button'))directory.close()};
$('.logo').innerHTML=$('.logo svg').outerHTML+'大一上复习清单';
$('.logo').insertAdjacentHTML('afterend','<i class="crumb">'+(id==='matching'?'Matching':'Cloze')+'</i>');
$('.top').insertAdjacentHTML('beforeend','<div class="navigator"><button class="catalog" aria-haspopup="dialog">'+ico('list')+'单元目录</button><div class="unit-step"></div></div>');
$('.catalog').onclick=()=>directory.showModal();
const wings=document.createElement('div');
wings.className='wings';document.body.append(wings);
let selected;
const entry=i=>data[items[i]][0];
const flag=i=>'done:'+items[i]+':'+entry(i).id;
function header(unit){
 selected=unit;
 const e=entry(unit),done=read(flag(unit))==='1';
 $('.source').innerHTML='<strong id="chapter">'+esc(e.name||e.title)+'</strong><span>'+esc(e.summary)+'</span>';
 $('.heading i').textContent='Unit '+pad(unit+1)+' / Text '+(id==='matching'?'A':'B');
 $('.stamp').textContent=done?'已背':'标为已背';$('.stamp').setAttribute('aria-pressed',done);
 $('#units').innerHTML=items.map((k,i)=>btn('unit','<i>Unit '+pad(i+1)+'</i><span>'+esc(entry(i).name||entry(i).title)+'</span>'+(read(flag(i))==='1'?'✓':''),i,'',press(i===unit))).join('');
 const arrow=(delta,side,name)=>btn('unit',ico(side),unit+delta,side,'title="'+name+'" aria-label="'+name+'"'+(items[unit+delta]?'':' disabled'));
 const prev=arrow(-1,'left','上一单元'),next=arrow(1,'right','下一单元');
 $('.unit-step').innerHTML=prev+'<span>'+pad(unit+1)+' <em>/ '+pad(items.length)+'</em></span>'+next;
 wings.innerHTML=prev+next;
}
$('.stamp').onclick=()=>{save(flag(selected),read(flag(selected))==='1'?'0':'1');header(selected)};
return {$,items,data,modes,root,esc,pad,read,save,ico,btn,press,en,panel,header};
})();
