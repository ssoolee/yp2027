function bars(list,title,i,k){
 const max=Math.max(...list.flatMap(x=>x.slice(1,3))),total=list.reduce((s,x)=>s+x[1],0)
 const growth=list.filter(x=>x[2]!=null).sort((x,y)=>(y[1]-y[2])-(x[1]-x[2]))
 const top=growth[0],low=growth.at(-1)
 const insights=[top&&top[1]>top[2]?'최대 증액 · '+top[0]+' +'+won(top[1]-top[2])+'억 원':'',low&&low[1]<low[2]?'최대 감액 · '+low[0]+' −'+won(low[2]-low[1])+'억 원':''].filter(Boolean)
 return `<section class="card"><h2>${title}</h2><p>단위 억 원　 <i class="dot"></i>2027년　${growth.length?'<i class="dot past"></i>2026년':''}</p>
 ${insights.length?'<div class="insights">'+insights.join('<br>')+'</div>':''}
 ${[...list].sort((a,b)=>b[1]-a[1]).map(row=>{
 const [name,a,b]=row,linked=!!k
 const tag=linked?'a':'div'
 return `<${tag} class="bar" ${linked?'href="#local/'+i+'/'+k+'/'+list.indexOf(row)+'"':''}><div class="line"><b>${name} ${linked?'<small>세부 보기</small>':''}</b><span>${trend(a,b)}</span></div>
 <div class="meter"><i style="width:${a/(max||1)*100}%"></i><b>${won(a)}</b></div>
 ${b!=null?`<div class="meter past"><i style="width:${b/(max||1)*100}%"></i><b>${won(b)}</b></div>`:''}
 <div class="caption">${list.length>1&&title!=='본예산 규모'&&total?'비중 '+(a/total*100).toFixed(2)+'%':''} ${b!=null?'　증감 '+(a>b?'+':'')+won(a-b)+'억 원':''}</div></${tag}>`
 }).join('')}</section>`
}
function local(x,k,j){
 const focus=x[k]?.[j],region=provinces.find(p=>p.name===x.region)
 const home=`<div class="crumb"><a href="#all">전국</a> / <a href="#region/${region.id}">${label(x.region)}</a> / <a href="#local/${x.id}">${x.name}</a></div>`
 const sourceRow=`<div class="buttons">${x.source?source(x.source,x.kind==='고시·예산서'?'예산 원문':'근거 자료'):''}${x.source2?source(x.source2,'예산서 공개 페이지'):''}${source(searchURL(x),'공식 예산서 검색')}${x.id===109?'<a class="btn blue" href="../">양평군 전용 분석</a>':''}</div>`
 if(!x.v){main.innerHTML=home+`<section class="card withFriend">${portrait(x)}<h1>${fullname(x)}</h1>${mark(x)}<p>${x.note||'2027년도 확정 본예산의 금액을 확인하지 못했습니다. 예산안이나 이전 연도 수치는 포함하지 않았습니다.'}</p>${sourceRow}</section>${profile(x)}`;return}
 const [a,b]=focus?focus.slice(1,3):x.v,[g,h]=x.g
 const sum=focus?x[k].reduce((s,v)=>s+v[1],0):0
 const items=focus?focus[3]?.length?focus[3]:null:g?[['일반회계',g,h],['특별회계',a-g,b&&h?b-h:null]]:null
 main.innerHTML=home+`<section class="summary">${portrait(x)}<p>${focus?fullname(x)+' · '+x.scope:'2027년 본예산 · '+x.kind}</p><h1>${focus?focus[0]:fullname(x)}</h1><strong>${x.kind==='발표·보도'?'약 ':''}${won(a)}<small> 억 원</small></strong><p>${b?'2026년 '+won(b)+'억 원　·　전년 대비 '+(a>b?'+':'')+won(a-b)+'억 원 ('+fixed(rate(a,b))+')':'같은 범위의 전년도 예산액 미확인'}</p></section>
 ${profile(x,focus)}${sourceRow}<p>${x.note||''}</p>
 ${focus?`<section class="card"><h2>${k==='r'?'세입':'세출'} 내 비중 · ${sum?(100*a/sum).toFixed(2):'0'}%</h2><div class="stack" style="background:#e2edf8"><i style="width:${sum?100*a/sum:0}%;background:#1767cc"></i></div><p>${x.scope} 전체 ${won(sum)}억 원 중 ${won(a)}억 원 · 금액순 ${x[k].filter(v=>v[1]>a).length+1}위 / ${x[k].length}개</p></section>`:''}
 ${items&&a?`<section class="card"><h2>${focus?'세부 항목':'회계별'} 구성</h2><div class="stack">${items.map((v,l)=>`<i title="${v[0]}" style="width:${100*v[1]/a}%;background:hsl(${(211+l*103)%360} 63% 45%)"></i>`).join('')}</div><div class="keys">${items.map((v,l)=>`<span><i class="dot" style="background:hsl(${(211+l*103)%360} 63% 45%)"></i>${v[0]} ${(100*v[1]/a).toFixed(2)}%</span>`).join('')}</div></section>`:''}
 ${!focus&&(x.e||x.r)?'<h2>'+x.scope+' 분야별 분석</h2><p>세입과 세출은 같은 예산을 재원과 사용처로 나눈 금액입니다.</p><div class="analyses">'+ (x.e?bars(x.e,'세출 분야',x.id,'e'):'')+(x.r?bars(x.r,'세입 재원',x.id,'r'):'')+'</div>':''}
 ${items?bars(items,focus?'세부 항목 비교':'회계별 비교'):focus?bars(x[k],k==='e'?'세출 분야 비교':'세입 재원 비교',x.id,k):b?bars([['본예산',a,b]],'연도별 총액 비교'):'<section class="card"><h2>공개 자료 범위</h2><p>현재 총액만 확인했습니다. 회계별 분류와 전년 비교는 원자료 확인 후 제공할 수 있습니다.</p></section>'}
 <a class="btn" href="#compare/${x.id}">다른 지자체와 비교</a>`
}
function compare(id){
 const opts=sel=>counted.map(x=>`<option value="${x.id}" ${sel===x.id?'selected':''}>${fullname(x)}</option>`).join('')
 main.innerHTML=`<div class="title"><h1>지자체 예산 비교</h1></div><div class="buttons"><select id="one" aria-label="첫 지역">${opts(id)}</select><select id="two" aria-label="둘째 지역">${opts(id===97?109:97)}</select></div><div id="pair"></div>`
 const refresh=()=>{
 const pair=[$('#one'),$('#two')].map(el=>records[+el.value])
 $('#pair').innerHTML=pair[0]===pair[1]?'<p>서로 다른 지자체를 선택하세요.</p>':`<p>총액 비교입니다. 회계 범위와 행정 여건에 따라 차이가 있습니다. 발표·보도 기준은 근사치입니다.</p>`+bars(pair.map(x=>[fullname(x),...x.v]),'본예산 규모')+pair.map(x=>`<h2>${friend(x)} ${fullname(x)}</h2>${profile(x)}<a class="btn" href="#local/${x.id}">${fullname(x)} · ${x.kind}</a> `).join('')
 }
 $('#one').onchange=$('#two').onchange=refresh;refresh()
}
function render(){
 const [route,id,k,j]=location.hash.slice(1).split('/'),x=records[Number(id)]
 if(route==='friends')gallery(x)
 else if(route==='stats'||route==='sectors')stats(route==='sectors')
 else if(route==='local'&&x)local(x,['e','r'].includes(k)?k:'none',Number(j))
 else if(route==='compare')compare(x?.v?x.id:109)
 else{
 const next=route==='region'&&x?x.region:null
 if(next!==selected){filter=q='';selected=next}
 directory()
 if(next&&innerWidth<900){$('.directory').scrollIntoView({block:'start'});return}
 }
 window.scrollTo(0,0)
}
window.onhashchange=render;render()
