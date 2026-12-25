const fmt=(n,d=0)=>n==null?'—':n.toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d})
const signed=n=>(n>0?'+':'')+fmt(n)
const person=(v,n)=>v==null?null:v/(10*n)
const popLink='<a class="poplink" href="https://jumin.mois.go.kr/statMonth.do" target="_blank" rel="noopener">행정안전부 주민등록 인구통계 ↗</a>'
for(const x of records){
 const [prev,oldHomes,,,pop,homes,male,female]=population[x.region+'/'+x.name]
 Object.assign(x,{prev,pop,homes,male,female,delta:pop-prev,houseDelta:homes-oldHomes})
}
const popSum=(key)=>provinces.reduce((s,x)=>s+x[key],0)
const normalize=s=>s.replace(/\s/g,'').replace(/․/g,'·')
const fields=[...new Set(records.flatMap(x=>x.e?.map(a=>normalize(a[0]))||[]))]
const tile=(name,value,desc)=>`<div><small>${name}</small><b>${value}</b><small>${desc}</small></div>`
const perText=(x,v)=>v==null?'미확인':(x.kind==='발표·보도'?'약 ':'')+fmt(person(v,x.pop),1)+'만 원'
function profile(x,focus){
 const m=100*x.male/x.pop
 return `<section class="card people"><div class="line"><h2>주민등록 인구</h2><a class="poplink" href="#stats">전국 통계 ↗</a></div>
 <div class="tiles">${tile('2026년 11월 말',fmt(x.pop)+'명','10월 대비 '+signed(x.delta)+'명')}${tile('주민등록 세대',fmt(x.homes)+'세대','10월 대비 '+signed(x.houseDelta)+'세대')}${tile('세대당 인구',fmt(x.pop/x.homes,2)+'명','주민등록 인구 ÷ 세대 수')}${tile(focus?'1인당 해당 항목':'1인당 본예산',perText(x,focus?focus[1]:x.v?.[0]),'2027년 예산 ÷ 인구')}</div>
 <div class="sexbar"><i style="width:${m}%"></i></div><div class="sexlabels"><span>남성 ${fmt(x.male)}명 (${fmt(m,1)}%)</span><span>여성 ${fmt(x.female)}명 (${fmt(100-m,1)}%)</span></div>
 <p>${popLink} · 외국인 제외 · 1인당 금액은 실제 지급액과 다릅니다.</p></section>`
}
function stats(sector){
 const options=(arr,sel)=>arr.map(([v,n])=>`<option value="${v}" ${v===sel?'selected':''}>${n}</option>`).join('')
 const group=[['','광역·기초 전체'],['city','광역자치단체'],['local','기초자치단체']]
 const scopes=[...new Set(records.filter(x=>x.e).map(x=>x.scope))]
 main.innerHTML=`<div class="crumb"><a href="#all">전국 지도</a> / 인구와 예산</div>
 <section class="stathead"><p>전국 주민등록 인구　·　2026년 11월 말</p><h1>${fmt(popSum('pop'))}명</h1><p>10월 대비 ${signed(popSum('delta'))}명　·　${fmt(popSum('homes'))}세대　·　세대당 ${fmt(popSum('pop')/popSum('homes'),2)}명</p>
 <div class="sexbar"><i style="width:${100*popSum('male')/popSum('pop')}%"></i></div><div class="sexlabels"><span>남성 ${fmt(popSum('male'))}명</span><span>여성 ${fmt(popSum('female'))}명</span></div></section>
 <div class="buttons statnav"><a class="btn ${sector?'':'blue'}" href="#stats">인구·예산 공통 통계</a><a class="btn ${sector?'blue':''}" href="#sectors">세출 분야별 분석</a></div>
 <section class="card statcard"><h2>${sector?'분야별 예산과 주민 1인당 금액':'지자체별 인구와 본예산'}</h2>
 <p>${sector?'세출 내역을 확인한 '+records.filter(x=>x.e).length+'곳 중 선택한 분야가 있는 지역을 표시합니다. 비중은 해당 회계 세출 합계 기준입니다.':'전국 243곳의 인구는 모두 확인했습니다. 예산 미확인 지역은 금액을 —로 표시합니다.'} 광역과 기초는 인구가 중복되므로 따로 비교할 수 있습니다.</p>
 <div class="statfilters">
 ${sector?`<label>세출 분야<select id="field">${options(fields.map(f=>[f,f]),'사회복지')}</select></label><label>회계 범위<select id="scope">${options([['','전체 회계 범위'],...scopes.map(s=>[s,s])],'')}</select></label>`:''}
 <label>지자체 유형<select id="level">${options(group,'')}</select></label><label>시·도<select id="area">${options([['','전국'],...provinces.map(x=>[x.name,label(x.name)])],'')}</select></label>
 <label>비교 지표<select id="measure"></select></label><label>지자체 검색<input id="lookup" type="search" placeholder="예: 양평군"></label></div>
 <div id="statsBody"></div></section>
 <p>${popLink} · 2026년 10월·11월 말, 외국인 제외. 전국 합계는 16개 시·도만 합산했습니다. 1인당 금액은 2027년 예산을 11월 주민등록 인구로 나눈 값이며 실제 수령액이 아닙니다. ‘약’은 발표·보도 기준입니다. 회계 범위와 지자체 유형이 다르면 단순 비교에 주의하세요.</p>`
 const metrics={pop:['주민등록 인구','명'],delta:['전월 인구 증감','명'],homes:['세대 수','세대'],size:['세대당 인구','명',2],male:['남성 인구','명'],female:['여성 인구','명'],amount:['예산액','억 원',2],per:['1인당 예산','만 원',1],change:['예산 증감률','%',2],share:['분야 비중','%',2]}
 const keys=sector?['per','amount','share','change','pop']:Object.keys(metrics).filter(k=>k!=='share')
 $('#measure').innerHTML=options(keys.map(k=>[k,metrics[k][0]]),keys[0])
 function draw(){
  const field=$('#field')?.value,scope=$('#scope')?.value,level=$('#level').value,area=$('#area').value,term=$('#lookup').value.replace(/\s/g,''),key=$('#measure').value
  const rows=[]
  for(const x of records){
   if(level&&(level==='city')!==(x.region===x.name)||area&&x.region!==area||term&&!(x.region+fullname(x)).replace(/\s/g,'').includes(term))continue
   const j=sector?x.e?.findIndex(v=>normalize(v[0])===field):-1
   if(sector&&(!(j>=0)||scope&&x.scope!==scope))continue
   const [a,b]=(sector?x.e[j].slice(1):x.v)||[]
   rows.push({...x,j,size:x.pop/x.homes,amount:a==null?null:a/1e5,per:person(a,x.pop),share:sector?100*a/x.e.reduce((s,v)=>s+v[1],0):null,change:rate(a,b)})
  }
  rows.sort((a,b)=>(b[key]??-Infinity)-(a[key]??-Infinity))
  const valid=rows.filter(x=>x[key]!=null),max=Math.max(1,...valid.map(x=>Math.abs(x[key])))
  const [title,unit,digits]=metrics[key]
  const val=(x,k)=>x[k]==null?'—':(['per','amount','change'].includes(k)&&x.kind==='발표·보도'?'약 ':'')+(['delta','change'].includes(k)&&x[k]>0?'+':'')+fmt(x[k],metrics[k][2])+metrics[k][1]
  const middle=valid.length/2,median=valid.length?(valid[Math.floor(middle)][key]+valid[Math.ceil(middle)-1][key])/2:null
  const second=sector?['amount','share','per','change','pop']:['pop','homes','delta','per','amount']
  $('#statsBody').innerHTML=`<div class="tiles stattiles">${tile('검색 결과',rows.length+'곳',sector?field:'지자체')}${tile('지표 확인',valid.length+'곳',title)}${tile('중앙값',median==null?'—':fmt(median,digits)+unit,'표시된 유효 값 기준')}${tile('최댓값',valid.length?val(valid[0],key):'—',valid.length?fullname(valid[0]):'자료 없음')}</div>
  <div class="line"><h3>${sector?field+' · ':''}${title}</h3><small>큰 값부터 · 지역 선택 시 상세 보기</small></div>
  ${rows.map(x=>`<a class="statrow" href="#local/${x.id}${sector?'/e/'+x.j:''}"><div class="line"><b>${friend(x)}${fullname(x)}</b><strong>${val(x,key)}</strong></div>
  <div class="track"><i style="width:${Math.abs(x[key]||0)/max*100}%;background:${x[key]<0?'#c34c45':'#1875c7'}"></i></div>
  <div class="statmeta"><span>${sector?x.scope:x.kind||'예산 미확인'}</span>${second.filter(k=>k!==key).map(k=>`<span>${metrics[k][0]} ${val(x,k)}</span>`).join('')}</div></a>`).join('')||'<p>일치하는 자료가 없습니다. 지역이나 회계 범위를 변경해 보세요.</p>'}`
 }
 document.querySelectorAll('.statfilters select,.statfilters input').forEach(el=>el.oninput=draw)
 draw()
}
