const palette=['#145fc1','#008678','#7853c8','#df8a22','#4191cb','#c55179','#4d7650','#8a603b','#58698b','#a580bc','#235562','#c06037','#726021','#219dba','#932466','#754938','#466cc5']
const deltaOf=x=>x[2]-x[3]
function amount(v){
 return Math.abs(v)>0&&Math.abs(v)<1000?fmt(v,0)+'천 원':money(v)+'억 원'
}
function points(v){
 return Math.abs(v)<0.000001?'변동 없음':Math.abs(v)<.005?'0.01%p 미만 '+(v>0?'증가':'감소'):sign(v)+fmt(Math.abs(v))+'%p'
}
function intro(x,rows,key){
 const [,name,a,b]=x, all=sum(rows,y=>y[2]),prev=sum(rows,y=>y[3])
 const rank=j=>1+rows.filter(y=>y[j]>x[j]).length
 const shift=rank(3)-rank(2),group={income:'일반회계 세입',spend:'일반회계 세출',special:'특별회계'}[key]
 const rate=100*(a/b-1),base=100*(all/prev-1)
 const stats=[
 ['예산 규모 순위',rank(2)+'위 <small>/ '+rows.length+'개</small>',shift?'전년보다 '+Math.abs(shift)+'계단 '+(shift>0?'상승':'하락'):'전년과 동일'],
 [group+' 내 비중',pct(a,all),'전년 대비 '+points(100*(a/all-b/prev))],
 ['전체 증감률과의 차이',points(rate-base),group+' 전체 '+change(all,prev)]
 ]
 return `<div class="crumb"><a href="#home">예산 개요</a> / <a href="#${key}">${group}</a> / <b>${name}</b></div>
 <section class="focus"><div><p>2027년 · ${group}</p><h1>${name}</h1><div class="focusValue">${money(a)}<small> 억 원</small></div>
 <div class="swing"><b>${change(a,b)}</b> 전년 대비 ${a==b?'변동 없음':amount(Math.abs(a-b))+(a>b?' 증가':' 감소')}</div></div>
 <div class="yearBars">${[a,b].map((v,i)=>`<div><span>${2027-i}년</span><b>${money(v)}억 원</b></div><div class="track"><i style="width:${v/Math.max(a,b)*100}%"></i></div>`).join('')}</div></section>
 <div class="facts">${stats.map(([l,v,p])=>`<div><p>${l}</p><strong>${v}</strong><p>${p}</p></div>`).join('')}</div>`
}
// Select the lowest disclosed level of each revenue group, without adding parent totals.
function revenueItems(groups){
 return groups.flatMap(g=>g[5].filter(y=>y[0].endsWith('0')).flatMap(y=>{
 const parts=g[5].filter(z=>z[0].slice(0,2)==y[0].slice(0,2)&&!z[0].endsWith('0'))
 return parts.length?parts:[y]
 }))
}
function composition(items,a,b,label){
 const sorted=sort(items)
 return panel(head(label+' 구성 변화','각 연도 예산에서 차지하는 비중')+
 [2,3].map(j=>`<div class="strip"><span>${2029-j}년</span><div>${sorted.map((y,i)=>`<i style="width:${100*y[j]/(j==2?a:b)}%;background:${palette[i%palette.length]}" title="${y[1]} ${pct(y[j],j==2?a:b)}"></i>`).join('')}</div></div>`).join('')+
 '<div class="mix muted"><span>항목</span><span>2027년</span><span>비중 변화</span></div>'+
 sorted.map((y,i)=>`<div class="mix"><span><i class="dot" style="background:${palette[i%palette.length]}"></i>${y[1]}</span><b>${pct(y[2],a)}</b><span>${points(100*(y[2]/a-y[3]/b))}</span></div>`).join(''))
}
function movements(items,label){
 const order=[...items].sort((x,y)=>Math.abs(deltaOf(y))-Math.abs(deltaOf(x)))
 const max=Math.max(...items.map(x=>Math.abs(deltaOf(x))),1)
 const plus=sum(items,x=>Math.max(deltaOf(x),0)),minus=sum(items,x=>Math.min(deltaOf(x),0))
 const lead=order[0],v=deltaOf(lead)
 const explain=v?`변동액이 가장 큰 항목은 <b>${lead[1]}</b>입니다. ${amount(Math.abs(v))} ${v>0?'증가':'감소'}해 이 분야 ${v>0?'증액':'감액'}분의 ${pct(v,v>0?plus:minus)}를 차지합니다.`:'전년과 모든 항목의 예산액이 같습니다.'
 return panel(head(label+' 증감 분석','2026년 대비 · 절댓값이 큰 순',`<div class="tabs"><button class="on" aria-pressed="true" onclick="sortChanges(this,'amount')">증감액순</button><button aria-pressed="false" onclick="sortChanges(this,'rate')">증감률순</button></div>`)+
 '<p class="axisHint">막대 길이는 증감액 기준입니다. 신규 항목은 증감률순에서 마지막에 표시합니다.</p>'+
 `<div class="balance"><span>감액 ${amount(Math.abs(minus))}</span><span>증액 ${amount(plus)}</span></div>`+
 '<div class="changes">'+order.map(y=>{const d=deltaOf(y),w=Math.abs(d)/max*50
 return `<div class="movement" data-amount="${Math.abs(d)}" data-rate="${y[3]?Math.abs(d/y[3]):-1}"><div><b>${y[1]}</b><span>${sign(d)}${amount(Math.abs(d))}　${change(y[2],y[3])}</span></div><div class="axis"><i class="${d>0?'gain':'loss'}" style="width:${w}%;left:${d<0?50-w:50}%"></i></div></div>`}).join('')+'</div>'+note(explain))
}
function analysisGroup(items,x,rows,label,key){
 const [,name,a,b]=x
 if(items.length>1)return '<div class="analysis">'+composition(items,a,b,label)+movements(items,label)+'</div>'
 const peers=rows.filter(y=>y!==x).sort((u,v)=>Math.abs(u[2]-a)-Math.abs(v[2]-a)).slice(0,3)
 const group={spend:'세출 분야',income:'세입 재원',special:'특별회계'}[key]
 const set=sort([x,...peers]),max=Math.max(...set.flatMap(y=>y.slice(2,4)))
 return '<div class="analysis">'+panel(head(label+' 세부 항목','고시에 수록된 단일 항목')+`<h2>${items[0][1]}</h2><div class="solo">${money(a)}억 원</div><p>전년도 ${money(b)}억 원 · ${change(a,b)}</p>`+note(`이 항목이 ${name} ${label}의 전액을 차지합니다. 전년 대비 ${a==b?'변동이 없습니다.':amount(Math.abs(a-b))+(a>b?' 늘었습니다.':' 줄었습니다.')}`))+
 panel(head(group+' 규모 비교','올해 예산액이 가까운 3개 항목과 비교 · 단위 억 원')+set.map(y=>`<a class="peer ${y===x?'selected':''}" href="${url(y)}"><b>${y[1]}</b><span>${money(y[2])}　${change(y[2],y[3])}</span><div class="track"><i style="width:${100*y[2]/max}%"></i></div></a>`).join(''))+'</div>'
}

function sortChanges(button,field){
 const list=button.closest('.panel').querySelector('.changes')
 const sorted=[...list.children].sort((a,b)=>b.dataset[field]-a.dataset[field])
 list.replaceChildren(...sorted)
 for(const other of button.parentElement.children){
  other.classList.toggle('on',other===button)
  other.setAttribute('aria-pressed',String(other===button))
 }
}
