const topics=[
 ['👥','인구','주민등록 인구','pop','명'],
 ['🏠','세대','주민등록 세대 수','homes','세대'],
 ['💛','사회복지','1인당 사회복지 예산','사회복지','만 원'],
 ['🩺','보건','1인당 보건 예산','보건','만 원']
]
const orders=[['source','자료 우선','📑'],['pop','인구순','👥'],['per','1인당 예산순','🪙'],['money','예산 규모순','🏦'],['name','가나다순','🔤'],['rate','증감률순','📈']]
const sprites={79:'left top',222:'right top',115:'left bottom',97:'right bottom'}
let topic=0
function highlights(){
 const [,,label,key,unit]=topics[topic],budget=topic>=2
 const rows=records.filter(x=>x.name!==x.region).map(x=>{
  const j=x.e?.findIndex(row=>normalize(row[0])===key)
  const value=budget?(x.scope==='일반회계'&&j>=0?person(x.e[j][1],x.pop):null):x[key]
  return {x,j,value}
 }).filter(row=>row.value!=null).sort((a,b)=>b.value-a.value)
 const result=[rows[0],rows.at(-1)].map(({x,j,value},side)=>
 `<a class="extreme" href="#local/${x.id}${budget?'/e/'+j:''}">
 <i aria-hidden="true" style="${sprites[x.id]?'background-position:'+sprites[x.id]:'background:none'}">${sprites[x.id]?'':'🏙️'}</i>
 <div><span>${side?'↘ 최저':'↗ 최고'} · ${side?rows.length:1}위</span><b>${fullname(x)} ↗</b><strong>${fmt(value,budget?1:0)}<small>${unit}</small></strong></div></a>`).join('')
 $('#leaders').innerHTML=`<div class="leadcopy"><h2>${label}</h2><p>${budget?'2027년 일반회계 세출을 확인한 기초지자체 '+rows.length+'곳 비교 · 2026년 11월 인구 기준':'2026년 11월 말 · 전국 기초지자체 '+rows.length+'곳 비교'}</p></div>${result}`
 document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.topic)===topic))
}
function mountHero(){
 $('#hero').innerHTML=`<div class="topics" role="group" aria-label="최고·최저 비교 항목">${topics.map(([icon,name],i)=>`<button data-topic="${i}">${icon} ${name}</button>`).join('')}</div><div id="leaders" aria-live="polite"></div>`
 $('#hero').onclick=e=>{const b=e.target.closest('[data-topic]');if(b){topic=Number(b.dataset.topic);highlights()}}
 highlights()
 $('#orders').innerHTML=orders.map(([k,n,icon])=>`<button data-sort="${k}"><span aria-hidden="true">${icon}</span>${n}</button>`).join('')
 $('#orders').onclick=e=>{
  const b=e.target.closest('[data-sort]')
  if(!b)return
  sortBy=b.dataset.sort
  listing()
  if(innerWidth<900) $('.directory').scrollIntoView({block:'start'})
 }
}
function activeOrder(){
 document.querySelectorAll('[data-sort]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sort===sortBy))
 $('#currentOrder').textContent=orders.find(o=>o[0]===sortBy)[1]
}
