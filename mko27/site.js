const $=s=>document.querySelector(s), main=$('#main')
const records=areas.map(([region,name],id)=>({id,region,name,...budgets[id]}))
const provinces=records.filter(x=>x.region===x.name)
const short=['서울','부산','대구','인천','대전','울산','세종','경기','강원','충북','충남','전북','전남광주','경북','경남','제주']
const label=r=>short[provinces.findIndex(p=>p.name===r)]
const fullname=x=>x.name===x.region?x.name:label(x.region)+' '+x.name
const won=(v,n=2)=>v==null?'—':(v/1e5).toLocaleString('ko-KR',{maximumFractionDigits:n,minimumFractionDigits:n})
const rate=(a,b)=>b?(a/b-1)*100:null
const fixed=n=>n==null?'—':(n>0?'+':'')+n.toFixed(2)+'%'
const trend=(a,b)=>b?`<span class="${a>b?'up':a<b?'down':''}">${fixed(rate(a,b))}</span>`:'—'
const counted=records.filter(x=>x.v),primary=counted.filter(x=>x.kind==='고시·예산서')
const mark=x=>`<span class="pill ${(x.e||x.r)?'full':x.kind==='고시·예산서'?'doc':x.v?'news':''}">${x.e?'분야별 분석':x.r?'세입 분석':x.kind||'금액 미확인'}</span>`
const searchURL=x=>'https://www.google.com/search?q='+encodeURIComponent('site:go.kr '+fullname(x)+' 2027년도 본예산 일반 특별회계 예산 고시')
const source=(u,l)=>`<a class="btn" href="${u}" target="_blank" rel="noopener noreferrer">${l}</a>`
let selected=null,q='',filter='',sortBy='source',tilt=35
const targets={'서울':[86,80],'인천':[73,153],'경기':[195,41],'강원':[335,65],'충북':[280,197],'충남':[133,245],'대전':[116,300],'세종':[110,190],'경북':[362,221],'대구':[481,280],'울산':[490,336],'부산':[458,410],'경남':[304,353],'전북':[202,324],'전남광주':[173,413],'제주':[254,559]}
const anchors={'서울':[202,134],'경기':[229,114],'인천':[181,137],'충북':[273,211],'전남광주':[192,413],'강원':[315,92],'경북':[356,222],'충남':[177,241],'경남':[295,355]}
function mapSVG(){
 const t=tilt*Math.PI/180,k=Math.cos(t),z=Math.sin(t),yy=y=>260+(y-290)*k
 let labels='',land=''
 const colors=['#60c7dc','#69c3f1','#74d7c9','#559dea','#5baddd','#87bdf8','#48b8b7']
 for(const [name,path,px,py] of [...boundaries].sort((a,b)=>a[3]-b[3])){
  const p=provinces.find(v=>v.name===name),n=label(name),active=selected===name,[x,y]=targets[n],[ax,ay]=anchors[n]||[px,py],h=(active?42:19)*z
  const paint=active?'#ffc665':colors[provinces.indexOf(p)%colors.length]
  const trans=`translate(0 ${yy(0)}) scale(1 ${k})`
  const id='shape'+p.id
  land+=`<g data-zone="${p.id}" class="land"><defs><path id="${id}" d="${path}" fill-rule="evenodd"/></defs>${Array.from({length:Math.ceil(h/2)},(_,j)=>`<use href="#${id}" transform="translate(0 ${-2*j}) ${trans}" fill="${active?'#b87c27':'#236697'}" stroke="${active?'#b87c27':'#236697'}" stroke-width="1.8"/>`).join('')}<use class="face" href="#${id}" transform="translate(0 ${-h}) ${trans}" fill="${paint}" stroke="#e7f9ff" stroke-width="1.5"/><title>${name} 지역 조회</title></g>`
  const ty=yy(y)-11,by=yy(ay)-h,w=n.length*16+21
  labels+=`${Math.abs(x-ax)>40||Math.abs(y-ay)>32?`<path d="M${ax},${by} L${x},${ty}" pointer-events="none" stroke="#cbeafd" fill="none" stroke-width="1.4"/><circle cx="${ax}" cy="${by}" r="3.5" fill="white"/>`:''}<a href="#region/${p.id}" aria-label="${name} 조회" class="pin ${active?'active':''}"><rect x="${x-w/2}" y="${ty-16}" width="${w}" height="32" rx="9"/><text x="${x}" y="${ty+6}" text-anchor="middle">${n}</text></a>`
 }
 return `<svg viewBox="0 -48 565 620" aria-label="대한민국 16개 시도 입체 지도" role="group">${land}${labels}</svg>`
}
function directory(){
 main.innerHTML=`<section class="title"><div><p class="kicker">2027 회계연도</p><h1>전국 지자체 예산 한눈에</h1><p>시·도를 선택하거나 지자체 이름으로 2027년 본예산을 찾아보세요.</p></div><div class="dashlinks"><a class="btn" href="#stats">인구·예산 통계</a><a class="btn blue" href="#sectors">분야별 분석</a><a class="btn" href="#compare">지자체 비교</a></div></section>
 <div class="overview"><div><span>전국 지자체</span><b>243곳</b></div><div><span>고시·예산서 확인</span><b>${primary.length}곳</b></div><div><span>발표·보도 기준</span><b>${counted.length-primary.length}곳</b></div><div><span>금액 미확인</span><b>${243-counted.length}곳</b></div></div>
 <div class="split"><section class="map"><div class="line"><b>대한민국 예산 지도</b><button id="reset">전국 보기</button></div><div id="terrain"></div><div class="line controls"><label for="tilt">기울기</label><input id="tilt" type="range" min="0" max="48" value="${tilt}"><output>${tilt}°</output><span>16개 시·도</span></div></section>
 <section class="card directory"><div class="line"><h2 id="region"></h2><span id="count"></span></div><input id="query" type="search" aria-label="전국 지자체 검색" placeholder="전국 검색 · 예: 서울 중구, 양평군"><div class="line filters"><select id="filter" aria-label="자료 구분"><option value="">모든 자료</option><option>분야별 분석</option><option>고시·예산서</option><option>발표·보도</option><option>금액 미확인</option></select><select id="order" aria-label="정렬"><option value="source">자료 우선</option><option value="pop">인구순</option><option value="per">1인당 예산순</option><option value="money">예산 규모순</option><option value="name">가나다순</option><option value="rate">증감률순</option></select></div><div class="item legend"><span>지자체</span><span>2027년 · 억 원</span><span>증감률</span></div><div id="items"></div></section></div>
 <section class="card"><h2>자료를 읽는 방법</h2><p>세출 분야별 분석은 ${counted.filter(d=>d.e).length}곳, 세입 재원별 분석은 ${counted.filter(d=>d.r).length}곳에서 볼 수 있습니다. 전년도 비교가 가능한 ${counted.filter(d=>d.v[1]).length}곳만 증감률을 표시합니다. ‘약’은 발표·보도 기준 금액입니다.</p></section>`
 const draw=()=>$('#terrain').innerHTML=mapSVG()
 draw()
 $('#terrain').onclick=e=>{const zone=e.target.closest('[data-zone]');const dest=zone?'#region/'+zone.dataset.zone:e.target.closest('.pin')?.getAttribute('href');if(dest){e.preventDefault();q=filter='';if(location.hash===dest)render();else location.hash=dest}}
 $('#tilt').oninput=e=>{tilt=+e.target.value;$('output').textContent=tilt+'°';draw()}
 $('#reset').onclick=()=>{q=filter='';selected=null;sortBy='source';if(location.hash==='#all')directory();else location.hash='all'}
 $('#query').value=q;$('#filter').value=filter;$('#order').value=sortBy
 $('#query').oninput=e=>{q=e.target.value;listing()}
 $('#filter').onchange=e=>{filter=e.target.value;listing()}
 $('#order').onchange=e=>{sortBy=e.target.value;listing()}
 listing()
}
function listing(){
 const term=q.replace(/\s/g,'')
 let set=records.filter(x=>term?(x.region+x.name+fullname(x)).replace(/\s/g,'').includes(term):!selected||x.region===selected)
 if(filter)set=set.filter(x=>filter==='분야별 분석'?(x.e||x.r):filter==='금액 미확인'?!x.v:x.kind===filter)
 const score=x=>(x.e||x.r)?0:x.kind==='고시·예산서'?1:x.v?2:3
 set.sort((a,b)=>sortBy==='pop'?b.pop-a.pop:sortBy==='per'?(person(b.v?.[0],b.pop)??-1)-(person(a.v?.[0],a.pop)??-1):sortBy==='money'?(b.v?.[0]||0)-(a.v?.[0]||0):sortBy==='rate'?(rate(...(b.v||[]))??-999)-(rate(...(a.v||[]))??-999):sortBy==='name'?a.name.localeCompare(b.name,'ko'):score(a)-score(b))
 $('#region').textContent=term?'전국 검색 결과':selected||'전국 지자체'
 $('#count').textContent=set.length+'곳'
 $('#items').innerHTML=set.map(x=>`<a class="item" href="#local/${x.id}"><div><b>${fullname(x)}</b>${mark(x)}<small style="display:block;color:#506984">인구 ${fmt(x.pop)}명 · 1인당 ${perText(x,x.v?.[0])}</small></div><b>${x.kind==='발표·보도'?'약 ':''}${won(x.v?.[0])}</b><span>${trend(...(x.v||[]))}</span></a>`).join('')||'<p>검색 결과가 없습니다. 검색어나 자료 구분을 바꿔 보세요.</p>'
 $('#items').scrollTop=0
}
