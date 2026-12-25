function overview(){
 const [a,b]=total
 const icons=[
 'M3 9h18L12 3 3 9ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
 'm2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
 'M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z'
 ]
 const cards=[['일반회계',...G.v,'spend','전체 예산'],['특별회계',a-G.v[0],b-G.v[1],'special','전체 예산'],['사회복지',...G.e.find(x=>x[0]=='080').slice(2,4),'spend/080','일반회계']]
 return `<section class="hero overview">${art()}<h1>2027년 양평군 총예산</h1>
 <div class="line"><div class="big">${money(a)}<small> 억 원</small></div><div class="badge">전년 대비 ${change(a,b)}</div></div>
 <p>2026년 ${money(b)}억 원 <span>·</span> ${money(b-a)}억 원 감소</p></section>
 <div class="metrics">${cards.map(([n,v,w,link,ref],i)=>{
 const share=pct(v,i==2?G.v[0]:a)
 return `<a href="#${link}" style="--accent:${['#1261c9','#008677','#7151c9'][i]}"><div class="metricTitle"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>${n}<span class="trend">전년 대비 ${change(v,w)}</span></div><strong>${money(v)}<small> 억 원</small></strong><div class="share"><div><i style="width:${share}"></i></div>${ref}의 ${share}</div></a>`}).join('')}</div>`
}
function openSearch(){
 const box=$('dialog'),input=box.querySelector('input')
 input.value=''
 results('')
 box.showModal()
 input.focus()
}
function results(q){
 const clean=s=>s.replace(/[\s·ㆍ]/g,'')
 const entries=[...G.e,...G.r,...acc].map(x=>{
 const d=x[0].startsWith('s')?D[+x[0].slice(1)]:null
 const items=d?[...d.e,...d.r].flatMap(y=>[y,...y[5]]):x[5]
 const match=items.find(y=>clean(y[1]).includes(clean(q)))
 if(!clean(x[1]).includes(clean(q))&&!match)return ''
 const label=d?'특별회계':G.e.includes(x)?'세출':'세입'
 const sub=clean(x[1]).includes(clean(q))?'':' · '+match[1]
 return `<a class="row" href="${url(x)}" onclick="this.closest('dialog').close()"><span><small>${label}${sub}</small><br>${x[1]}</span><b>${money(x[2])}억 원</b></a>`
 })
 $('#matches').innerHTML=entries.join('')||'<p>일치하는 항목이 없습니다. 다른 검색어를 입력해 주세요.</p>'
}
