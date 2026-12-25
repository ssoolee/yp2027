function friend(x,large=false){
 const pos=sprites[x.id],title=fullname(x)+' · '+motifs[x.id]+' 비공식 캐릭터'
 return pos?`<span class="friend original" role="img" aria-label="${title}" style="background-position:${pos}"></span>`:`<img class="friend" src="friends/${x.id}.webp" width="320" height="320" alt="${title}" loading="${large?'eager':'lazy'}" decoding="async">`
}
function portrait(x){
 return `<a class="portrait" href="#friends/${x.id}" aria-label="${fullname(x)} 캐릭터 도감 열기">${friend(x,true)}<span>${motifs[x.id]} ↗</span></a>`
}
function gallery(target){
 main.innerHTML=`<div class="crumb"><a href="#all">전국 지도</a> / 캐릭터 도감</div><section class="title"><div><p class="kicker">전국 243개 지자체</p><h1>우리 지역 캐릭터 도감</h1><p>지역의 상징과 명소, 특산물에서 영감을 받은 비공식 창작 캐릭터입니다. 캐릭터를 선택하면 지역별 예산이 열립니다.</p></div></section>
 <div class="friendFilters"><select aria-label="시·도 선택" id="friendArea"><option value="">전국</option>${provinces.map(p=>`<option value="${p.name}">${p.name}</option>`).join('')}</select><input type="search" id="friendSearch" placeholder="지역명이나 소재 검색 · 예: 양평, 연꽃" aria-label="캐릭터 검색"><strong id="friendCount" aria-live="polite"></strong></div><div id="gallery"></div>`
 const draw=()=>{
  const term=$('#friendSearch').value.replace(/\s/g,''),area=$('#friendArea').value
  const found=records.filter(x=>(!area||area===x.region)&&(x.region+x.name+fullname(x)+motifs[x.id]).replace(/\s/g,'').includes(term))
  if(target)found.sort((a,b)=>Number(b===target)-Number(a===target))
  $('#friendCount').textContent=found.length+'곳'
  $('#gallery').innerHTML=found.map(x=>`<a href="#local/${x.id}" class="friendCard${x===target?' picked':''}">${friend(x)}<b>${fullname(x)}</b><small>${motifs[x.id]}</small></a>`).join('')||'<p>일치하는 캐릭터가 없습니다.</p>'
 }
 $('#friendSearch').oninput=$('#friendArea').onchange=draw
 draw()
}
