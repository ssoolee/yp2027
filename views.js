let exact=false
function table(rows,title,t,link=false,level=false){
let f=x=>exact?fmt(x,0):money(x)
return panel(head(title,'단위 '+(exact?'천 원':'억 원')+' · 구성비는 2027년 기준',`<button onclick="exact=!exact;render()">${exact?'억':'천'} 원 단위로 보기</button>`)+`<div class="scroll"><table><thead><tr>${['구분','2027년','2026년','증감액','증감률','구성비','고시'].map(n=>'<th>'+n+'</th>').join('')}</tr></thead><tbody>${rows.map(x=>{let [c,n,a,b,p]=x;return `<tr><td class="${level&&(title=='세출 명세'?c=='sub0':!c.endsWith('00'))?c.endsWith('0')?'sub':'minor':''}">${link?'<a href="'+url(x)+'">'+n+'</a>':n}</td><td><b>${f(a)}</b></td><td>${f(b)}</td><td>${sign(a-b)+f(Math.abs(a-b))}</td><td>${change(a,b)}</td><td>${pct(a,t)}</td><td><a target="_blank" href="budget.pdf#page=${p}">${p}쪽</a></td></tr>`}).join('')}</tbody></table></div>`+(level?'<p>들여쓴 항목은 상위 항목에 포함됩니다.</p>':''))}
function compare(a,title){
let max=Math.max(...a.flatMap(x=>x.slice(2,4))),top=[...a].sort((a,b)=>Math.abs(b[2]-b[3])-Math.abs(a[2]-a[3]))[0],d=top[2]-top[3]
return panel(head(title,'단위 억 원','<div class="muted"><i class="dot" style="background:#2565ed"></i>2027년　<i class="dot" style="background:#baccdf"></i>2026년</div>')+sort(a).map(x=>`<div class="pair"><div class="row">${x[1]}<strong>${money(x[2])}</strong>${change(x[2],x[3])}</div>${[2,3].map(j=>`<div class="rail" title="${2029-j}년 ${money(x[j])}억 원"><i style="width:${x[j]/max*100}%;background:${j==2?'#2565ed':'#baccdf'}"></i></div>`).join('')}</div>`).join('')+note(`<b>${top[1]}</b> 예산은 전년 대비 ${d?fmt(Math.abs(d),0)+'천 원 '+(d>0?'증가':'감소')+'했습니다.':'변동이 없습니다.'}`))}
function render(){
let [key,id]=location.hash.slice(1).split('/'),links={home:'예산 개요',income:'세입 분석',spend:'분야별 세출',special:'특별회계'}
if(!Object.keys(links).includes(key))key='home'
$('nav').innerHTML=Object.entries(links).map(([k,n])=>`<a href="#${k}" class="${k==key?'on':''}">${n}</a>`).join('')
let special=key=='special',rev=key=='income',rows=special?acc:rev?G.r:G.e,x=rows.find(y=>y[0]==id),t=special?total[0]-G.v[0]:G.v[0],html='',grid=(l,r)=>'<div class="grid"><div>'+l+'</div><div>'+r+'</div></div>'
if(key=='home'){
html=overview()+grid(donut(G.r,'일반회계 세입 구성','세입 합계')+panel(head('세입 감소의 주요 항목','일반회계 · 전년 대비')+'조정교부금 등은 <b>337.59억 원</b>, 시·도비보조금 등은 <b>290.64억 원</b> 줄었습니다.'),ranking(G.e)+note('사회복지 예산은 일반회계의 <b>'+pct(G.e[5][2],t)+'</b>입니다. 전년보다 363.24억 원 줄어 13개 분야 중 감소액이 가장 큽니다.'))+mosaic()+compare([['','전체',...total],['','일반회계',...G.v],['','특별회계',...total.map((v,i)=>v-G.v[i])]],'회계별 예산 비교')
}else{
let [c,n,a,b,p,children]=x||['',special?'특별회계':rev?'일반회계 세입':'일반회계 세출',t,special?total[1]-G.v[1]:G.v[1]]
html=(x?intro(x,rows,key):hero(n+(special&&x?' 특별회계':''),[a,b],[['2026년 예산',money(b)+'억 원'],['전년 대비',diff(a-b)+'억 원'],...(x?[[special?'특별회계 내 비중':'일반회계 내 비중',pct(a,t)]]:[])]))+`<div class="links"><a href="#${key}" class="${!x?'on':''}">전체</a>${sort(rows).map(y=>`<a href="${url(y)}" class="${x==y?'on':''}">${y[1]}</a>`).join('')}</div>`
if(!x)html+=(key=='spend'?ranking(rows):grid(donut(rows,n+' 구성','합계'),compare(rows,'전년도와 비교')))+table(sort(rows),n+' 상세',a,true)
else if(special){
let d=D[+c.slice(1)]
if(c=='s1')html+=panel('고시 6쪽의 투자자산처분 증감은 △6,028,157천 원, 유보자금은 △50,000천 원으로 표기됐습니다. 두 연도 예산액의 차이는 각각 +6,028,157천 원과 −1,993,733천 원으로, 아래 표는 이 계산값을 사용합니다.')
const sources=revenueItems(d.r)
html+=analysisGroup(sources,x,rows,'세입',key)
html+=d.e.length>1?analysisGroup(d.e,x,rows,'세출',key):panel(head('세출 · '+d.e[0][5][0][1],'특별회계 세출 전액')+'2026년 '+amount(b)+' · 2027년 '+amount(a)+' · '+change(a,b))
html+=table(d.r.flatMap(y=>[y,...y[5]]),'세입 명세',a,false,true)+table(d.e.flatMap(y=>[y,...y[5].map(z=>['sub0',...z.slice(1)])]),'세출 명세',a,false,true)
}else{
let leaf=rev?revenueItems([x]):children
if(c=='160')html+=panel('예산총칙 제3조의 일반회계 예비비는 10억 원입니다. 이 화면은 세출표 160 예비비의 31.52억 원을 반영했습니다. 고시에는 차액의 설명이 없습니다.')
html+=analysisGroup(leaf,x,rows,rev?'세입':'세출',key)+table(children,'세부 내역',a,false,rev)
}}
$('main').innerHTML=html+`<footer>양평군 고시 제2026-211호 · 2026년 12월 24일 고시 · 2027년도 일반 및 특별회계 예산<br>2026년은 고시의 전년도예산액입니다. 회계별 예산을 합산했으며 내부거래를 포함합니다. 증감은 천 원 단위 원액으로 계산하고 억 원 표시는 반올림했습니다.<details><summary>원문과 계산 기준 확인</summary>일반회계 예비비는 총칙 10억 원과 세출표 31.52억 원이 달라 분야별 합계에는 세출표를 적용했습니다. 상수도사업의 투자자산처분과 유보자금 증감은 두 연도 금액으로 다시 계산했습니다. 일시차입 한도는 256.93억 원, 일반회계 지방채 한도는 512억 원이며 실제 차입액을 뜻하지 않습니다.</details></footer>`
const selected=$('.links .on');if(selected)selected.parentNode.scrollLeft=selected.offsetLeft-selected.parentNode.offsetLeft-(selected.parentNode.clientWidth-selected.offsetWidth)/2;
$('nav .on').setAttribute('aria-current','page');document.title=(x?.[1]||links[key])+' | 2027 양평군 예산'
}
onhashchange=()=>{render();scrollTo(0,0)};render()
