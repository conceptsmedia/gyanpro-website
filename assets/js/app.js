const BASE=document.documentElement.dataset.base||'/'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
function closeNav(except){all('.drop.open').forEach(d=>{if(d!==except){d.classList.remove('open');d.firstChild.setAttribute('aria-expanded',false)}})}
function mobile(open){$('#nav').classList.toggle('active',open);$('#burger').setAttribute('aria-expanded',open);$('#burger').textContent=open?'×':'☰';closeNav()}
$('#burger').onclick=()=>mobile(!$('#nav').classList.contains('active'))
all('.drop button').forEach(b=>b.onclick=()=>{let d=b.parentElement;closeNav(d);b.setAttribute('aria-expanded',d.classList.toggle('open'))})
document.addEventListener('click',e=>{if(!e.target.closest('nav,#burger'))mobile(false);else if(!e.target.closest('.drop'))closeNav()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')mobile(false)})
let index, finder=$('#finder'), inp=$('#finder input')
$('#close').onclick=()=>finder.close()
finder.onclick=e=>{if(e.target===finder)finder.close()}
const words=text=>text.toLowerCase().replace(/\b(laboratories|laboratory|labs)\b/g,'lab').replace(/\bmaths\b/g,'math').replace(/\bmathematics\b/g,'math').replace(/\b(kit|school|park|project|grade|model|programme|class|skill)s\b/g,'$1').replace(/[^a-z0-9]+/g,' ').trim()
function resultsFor(data,term){
 const q=words(term),keys=q.split(' ').filter(Boolean)
 if(!q)return data.filter(([n])=>['Schools','Composite Skill Lab','Science Parks','Parents','Contact GyanPro','Amateur Scientist'].includes(n))
 return data.map(d=>{
  const name=words(d[0]),body=words(d[2]),url=words(d[1])
  let rank=keys.every(k=>(name+' '+body+' '+url).split(' ').some(v=>v.startsWith(k)))?keys.reduce((n,k)=>n+(name.includes(k)?7:url.includes(k)?3:1),0):0
  return [d,rank+(name===q?250:name.includes(q)?70:body.includes(q)?10:0)]
 }).filter(d=>d[1]>0).sort((a,b)=>b[1]-a[1]).map(r=>r[0])
}
$('#search').onclick=async()=>{finder.showModal();inp.value='';inp.focus();$('#results').textContent='Loading…';try{if(!index)index=await fetch(BASE+'search.json').then(r=>r.json());inp.oninput()}catch{$('#results').textContent='Could not load search. Try again or use the menu.'}}
inp.oninput=()=>{if(!index)return;const r=$('#results'),list=resultsFor(index,inp.value);r.replaceChildren();list.forEach(([name,url,t,d])=>{const a=document.createElement('a'),span=document.createElement('span');a.textContent=name;a.href=url;span.textContent=d||'';a.append(span);r.append(a)});if(!list.length)r.textContent='Try “Skill Lab”, “maths” or “science kit”.'}
inp.onkeydown=e=>{if(e.key==='Enter')$('#results a')?.click()}
all('.tabs').forEach(t=>{let btns=[...t.querySelectorAll('.switch button')],panes=[...t.querySelectorAll('.pane')];let switchTo=i=>{panes.forEach((p,j)=>{p.hidden=i!==j;btns[j].setAttribute('aria-pressed',j===i)})};let slug=b=>b.textContent.toLowerCase().replaceAll(' ','-');btns.forEach((b,i)=>b.onclick=()=>{switchTo(i);if(location.pathname!==BASE)history.replaceState(null,'','#'+slug(b))});let i=btns.findIndex(b=>slug(b)===location.hash.slice(1));if(i>=0)switchTo(i)})
let f=$('#enquiry')
if(f){let params=new URLSearchParams(location.search),el=f.elements;if(params.has('group'))el.group.value=params.get('group');el.topic.value=(params.get('topic')||'').slice(0,180);if(el.topic.value.includes('Careers'))el.group.value='Careers';if(!el.group.value)el.group.value='Other';el.page.value=document.referrer||location.href
if(/thank-you\/$/.test(f.getAttribute('action')))f.setAttribute('action',BASE+'thank-you/')
f.onsubmit=e=>{if(/github\.io$/.test(location.hostname)){e.preventDefault();let n=f.querySelector('.formnote');n.textContent='Preview site: the form is checked and ready, and starts emailing enquiries once the site is published on Netlify.';n.classList.add('flash')}}}
const light=$('#light')
all('.zoom').forEach(b=>b.onclick=()=>{
 let box=light.lastElementChild
 box.innerHTML=b.innerHTML
 if(box.firstChild.style.backgroundImage.includes('room')) box.firstChild.classList.add('real')
 light.showModal()
})
if(light) light.firstElementChild.onclick=()=>light.close()
if(light) light.onclick=e=>{if(e.target===light)light.close()}
let calc=$('.planner[data-mode]')
if(calc){
 let [x,y]=all('.inputs input'),out=$('.planner output'),bar=$('.meter'),mode=Number(calc.dataset.mode)
 calc.oninput=()=>{
  let a=x.valueAsNumber,b=y.valueAsNumber
  bar.replaceChildren()
  if(!Number.isInteger(a)||!Number.isInteger(b)||!x.validity.valid||!y.validity.valid){out.textContent='Check both whole numbers';return}
  let n=Math.ceil(a/b),ratio=b/a
  if(mode<2){let word=mode?'batch':'group';out.textContent=n+' '+word+(n===1?'':mode?'es':'s');ratio=a/(n*b)}
  if(mode===2)out.textContent=+(100*ratio).toFixed(1)+'% completed'
  if(mode===3)out.textContent=Math.max(0,a-b)+' more '+(a-b===1?'set':'sets')
  if(mode===4){out.textContent=(a*b)+' minutes of viewing';return}
  let segments=mode<2?Math.min(n,30):10
  for(let k=0;k<segments;k++){let el=document.createElement('div');el.style.setProperty('--fill',Math.min(1,Math.max(0,ratio*segments-k))*100+'%');bar.append(el)}
  bar.title=mode<2?'Share of available places filled':mode===2?'Share of planned sessions completed':'Share of requirement in stock'
 }
 calc.oninput()
}
const across=$('#across')
if(across){
 across.onchange=()=>{
  let w=+across.value,h=12/w
  $('#squares').style.setProperty('--cols',w)
  $('#area').textContent=w+' × '+h+' = 12 square units. Perimeter = '+(2*w+2*h)+' units.'
 }
 across.onchange()
}
if($('#selected')){
 const link=$('#selected + .actions a'),source=new URL(link.href)
 let topic=source.searchParams.get('topic')
 function sectors(){
  const items=all('.selection input:checked').map(e=>e.value)
  $('#selected').textContent=items.length?items.length+' selected · '+items.join(', '):'Select the sectors to include in your enquiry.'
  source.searchParams.set('message',items.length?'Please share a quotation for these sectors.\n\n'+items.join('\n'):'')
  link.href=source.href
 }
 all('.selection input').forEach(e=>e.onchange=sectors);sectors()
}
if(f&&location.search&&!f.elements.message.value)f.elements.message.value=(new URLSearchParams(location.search).get('message')||'').slice(0,1200)
if($('#choices')){
 function projects(){
  const items=all('.page13 input:checked').map(el=>el.dataset.grade+' – '+el.value)
  $('#choices').textContent=items.length?items.join(' • '):'Choose one project in each area. Your selection will be included in the enquiry.'
  all('#choices + .actions a').forEach(a=>{
   const url=new URL(a.href)
   url.searchParams.set('message',items.length?'Please help us plan these projects.\n\n'+items.join('\n'):'')
   a.href=url.href
  })
 }
 all('.page13 input').forEach(el=>el.onchange=projects)
 projects()
}
;
(()=>{
 const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s))
 function setDraft(link,topic,message){
  const url=new URL(link.href)
  url.searchParams.set('topic',topic)
  url.searchParams.set('message',message)
  link.href=url.href
 }
 if(one('#pairAsk')){
  const selections=many('.labpair select')
  function update(changed){
   if(selections[0].value===selections[1].value){
    const other=selections.find(s=>s!==changed)
    other.value=String((+other.value+1)%other.options.length)
   }
   selections.forEach(s=>Array.from(s.closest('div').querySelectorAll('.laboption')).forEach((p,i)=>p.hidden=String(i)!==s.value))
   const names=selections.map(s=>s.selectedOptions[0].textContent).join(' and ')
   setDraft(one('#pairAsk'),names,'We are comparing '+names+'. Please help us review the room, equipment and teacher preparation needed for these options.')
  }
  selections.forEach(s=>s.onchange=()=>update(s));update()
 }
 if(one('#priority')){
  const priority=one('#priority'),number=one('#schools'),link=one('#brief'),scope=one('#scope')
  const topics=['Room surveys, equipment selection, teacher orientation and a first-term review.','Check which equipment works, map it to chapters and plan a teacher practice session.','Choose age groups, teaching language and batch sizes, then agree on an activity teachers can revisit.','Agree on the question to study, the available school records and the period for comparison.']
  function draft(){
   let n=number.valueAsNumber
   if(!number.validity.valid||!Number.isInteger(n)||n<1||n>10000){scope.textContent='Enter a whole number from 1 to 10,000.';link.hidden=true;return}
   link.hidden=false
   let intro=priority.value+' · '+n+(n===1?' school':' schools')
   scope.textContent=topics[priority.selectedIndex]
   setDraft(link,intro,'Our priority is to '+priority.value.toLowerCase()+' across '+n+(n===1?' school.':' schools.')+'\n\nProposed scope for discussion\n'+scope.textContent)
  }
  priority.onchange=number.oninput=draft;draft()
 }
 if(one('#space')){
  const x=one('#len'),y=one('#wid'),mode=one('#layout'),out=one('#space')
  function calc(){
   const area=Math.round(x.valueAsNumber*y.valueAsNumber*100)/100,delta=+(area-Number(mode.value)).toFixed(2)
   out.textContent=![x,y].every(e=>e.valueAsNumber>0&&e.validity.valid)||!Number.isFinite(area)?'Enter both dimensions in feet.':area+' sq ft · '+(delta===0?'Meets the minimum area exactly.':Math.abs(delta)+' sq ft '+(delta>0?'above':'below')+' the minimum for this room.')
  }
  x.oninput=y.oninput=mode.onchange=calc;calc()
 }
 if(one('#chosen')){
  const inputs=many('.trailitems input'),btns=many('.trail button')
  btns.forEach((b,i)=>b.onclick=()=>{
   btns.forEach(el=>el.setAttribute('aria-pressed',String(b===el)))
   many('.trailitems label').forEach(el=>el.hidden=i!==0&&el.dataset.topic!==b.textContent)
  })
  function update(){
   let selected=inputs.filter(x=>x.checked).map(x=>x.value)
   one('#chosen').textContent=selected.length?'My shortlist · '+selected.join(', '):'Select the exhibits you want to ask about.'
   setDraft(one('.trail a'),'Science Park exhibit specifications',selected.length?'Please send the space requirements and specifications for these exhibits.\n\n'+selected.join('\n'):'Please send me a science park exhibit list.')
  }
  inputs.forEach(el=>el.onchange=update);update()
 }
})()
;document.querySelectorAll('.printpair').forEach(button=>button.onclick=()=>window.print())
document.querySelectorAll('#nav a').forEach(link=>{if(link.pathname===location.pathname)link.setAttribute('aria-current','page')})
;
(()=>{
 const button=$('#saved'), count=button.querySelector('span'),dialog=$('#shortlist'),save=$('.saveItem'),key='gyanpro.favourites.1'
 const ids=s=>[...new Set(String(s||'').split(',').filter(x=>/^(?:[1-9]|[1-5][0-9])$/.test(x)).map(Number).filter(x=>x>1&&!(x>=52&&x<=55)&&x!==57))].slice(0,12)
 const read=()=>{try{return ids(localStorage.getItem(key))}catch{return []}}
 let list=read(),share=ids(new URLSearchParams(location.search).get('shortlist')),shared=share.length>0,items,stored=true
 function sync(){
  count.hidden=!list.length;count.textContent=list.length
  button.setAttribute('aria-label','Open shortlist, '+list.length+' saved')
  if(save){
   const current=list.includes(+save.dataset.pick)
   save.setAttribute('aria-pressed',String(current))
   save.querySelector('b').textContent=current?'Saved · View shortlist':'Save to shortlist'
  }
 }
 function persist(){
  try{localStorage.setItem(key,list.join(','));stored=true}catch{stored=false}
  sync()
 }
 async function show(){
  mobile(false)
  if(!dialog.open)dialog.showModal()
  const picks=$('#picks'),hint=$('#savedHint'),tools=$('#pickActions'),active=shared?share:list
  $('#shortTitle').textContent=shared?'Shared shortlist':'Your shortlist'
  $('#listLink').hidden=true
  tools.hidden=true
  picks.replaceChildren()
  if(!active.length){
   hint.textContent='Save a lab, kit or programme as you browse. Then send the team one enquiry about your choices.'
   for(const [text,path] of [['Compare school laboratories',BASE+'labs/#compare'],['Explore STEM programmes',BASE+'student-programmes/'],['Find a kit for home',BASE+'parents/']]){
    const a=document.createElement('a');a.href=path;a.textContent=text;picks.append(a)
   }
   return
  }
  hint.textContent='Loading your choices…'
  try{items=items||index||await fetch(BASE+'search.json').then(r=>r.json())}catch{hint.textContent='Could not load your list. Please reopen it to try again.';return}
  hint.textContent=shared?'This shared list is separate from your saved items.':active.length>=12?'Your list has 12 items. Remove one before adding another.':stored?'Saved in this browser. The share link includes only your chosen pages.':'Browser storage is off. Copy the list link before leaving.'
  const names=[]
  active.forEach(i=>{
   const [name,path]=items[i-1],row=document.createElement('div'),a=document.createElement('a'),remove=document.createElement('button')
   names.push(name);a.textContent=name;a.href=path;row.append(a)
   if(!shared){
    remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+name)
    remove.onclick=()=>{list=list.filter(k=>k!==i);persist();show();$('.dismiss').focus()};row.append(remove)
   }
   picks.append(row)
  })
  const url=new URL(BASE+'contact/',location.origin)
  url.searchParams.set('group',active.every(i=>[45,46].includes(i))?'Parent':active.some(i=>i>=47&&i<=51)?'CSR or NGO':'School or lab')
  url.searchParams.set('topic',names.length===1?names[0]:'GyanPro shortlist')
  url.searchParams.set('message','Please share details and pricing for the following.\n\n'+names.map(n=>'• '+n).join('\n'))
  tools.hidden=false;tools.querySelector('a').href=url.href
  const link=new URL(BASE,location.origin);link.searchParams.set('shortlist',active.join(','))
  $('#shareList').textContent='Copy list link'
  $('#shareList').onclick=async()=>{try{await navigator.clipboard.writeText(link.href);$('#shareList').textContent='Link copied'}catch{const input=$('#listLink');input.hidden=false;input.value=link.href;input.select()}}
 }
 button.onclick=show;all('.openSaved').forEach(el=>el.onclick=show)
 dialog.querySelector('.dismiss').onclick=()=>dialog.close()
 dialog.onclose=()=>{if(shared){shared=false;history.replaceState(null,'',location.pathname+location.hash)}}
 if(save)save.onclick=()=>{const id=+save.dataset.pick;if(!list.includes(id)&&list.length<12){list.push(id);persist()}show()}
 window.addEventListener('pageshow',()=>{if(stored)list=read();sync()})
 sync()
 if(shared)show()
})()
