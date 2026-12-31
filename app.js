
'use strict';
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog');
const paths={
home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
compare:'M12 3v17m-5 1h10M3 7l9-2 9 2M5 7l-3 8a4 4 0 0 0 7 0L5 7m14 0-4 8a4 4 0 0 0 7 0l-3-8M2 15h7m6 0h7',
write:'M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M18 3a2.2 2.2 0 0 1 3 3L11 16l-4 1 1-4ZM16 5l3 3',
history:'M4 10a8 8 0 1 1 1 7M4 4v6h6m2-3v6l4 2',
help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4.5 2.5Q12 12 12 14m0 3h.1',
user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21c0-8 16-8 16 0',
cal:'M4 5h16v15H4zM8 3v4m8-4v4M4 10h16M8 15h.2m4 0h.2m4 0h.2',
plus:'M12 5v14M5 12h14',close:'m6 6 12 12M6 18 18 6',spark:'M10 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9ZM19 2v6m-3-3h6m-3 12v4m-2-2h4',
filter:'M3 6h5m4 0h9M3 18h3m4 0h11M3 12h11m4 0h3M12 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0m6 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0m-8 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
award:'M6.5 3h11v5c0 8-11 8-11 0V3Zm0 2H3c0 5 1.2 6 5 6m9.5-6H21c0 5-1.2 6-5 6M12 14v4m-4 3c0-4 8-4 8 0Z',
list:'m3 6 2 2 3-4m3 2h10m-18 6 2 2 3-4m3 2h10m-18 6 2 2 3-4m3 2h10',
search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',book:'M12 6C9 4 6 4 2.5 4v14c3.5 0 6.5 0 9.5 2 3-2 6-2 9.5-2V4C18 4 15 4 12 6Zm0 0v14',
box:'m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10',save:'M3 4h14l4 4v13H3zM8 4v6h8V4M8 21v-7h8v7',copy:'M8 8h13v13H8zM4 15H3V3h12v1',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2'
};
const icon=k=>k?`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`:'';
const e=x=>String(x??'').replace(/[&<>"']/g,l=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[l]));
const b=(act,t,cl='',id='',ic='',attrs='')=>`<button type="button" data-act="${act}" data-id="${e(id)}" class="${cl}" ${attrs}>${icon(ic)}${e(t)}</button>`;
const ib=(a,k,t)=>b(a,'','flat sq','',k,`aria-label="${t}" title="${t}"`);
const opt=(map,value)=>Object.entries(map).map(([k,t])=>`<option value="${e(k)}" ${k===value?'selected':''}>${e(t)}</option>`).join('');
const row=(a,z,cl='')=>`<div class="row ${cl}">${a}${z}</div>`;
const heading=(t,k='')=>`<h2>${icon(k)}${e(t)}</h2>`;
const pages={home:'오늘의 추천',library:'후보함',write:'작업실',history:'선택 이력',compare:'판단 비교'};
let sequence=0;
const nextId=()=>'entry-'+(++sequence);
const todayKST=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
let c=automatic(todayKST()),d='shopping',page='home',log=[],state='체험판 · 새로고침하면 기록이 초기화돼요',loaded=false,busy=false,timeout,previous,filter='all',search='',studio='dot',pinned='',drafts={},checks={},game={goal:'smart'},answer=null;
const notice=t=>{clearTimeout(timeout);$('#toast').textContent=t;$('#toast').className='on';timeout=setTimeout(()=>$('#toast').className='',3000)};
const inDomain=(type,domain=d)=>log.filter(x=>x.domain===domain&&x.kind===type);
const items=()=>pool('opportunity');
const score=()=>rank('opportunity');
function getPlan(ref){return score().all.find(p=>p.ref===ref)}
const current=()=>getPlan(studio)||score().best||score().all[0];
function popup(title,html,wide=false){
 modal.innerHTML=row(heading(title),ib('close','close','닫기'),'modalHead')+`<div class="body">${html}<div id="error" role="alert"></div></div>`;
 const label=modal.querySelector('h2');label.id='modalTitle';label.tabIndex=-1;
 modal.className=wide?'wide':'';
 if(!modal.open){guardModal();modal.showModal()}else $('#modalTitle')?.focus();
 modal.scrollTop=0;
}
function err(t){if(modal.open)$('#error').textContent=t;else notice(t)}
async function sync(event){
 if(busy)return;
 busy=true;
 try{
  const prior=log;
  if(event){
    if(event.domain==='opportunity')for(const entry of Object.values(journeys))if(entry.settings.history)entry.previous=null;
    log=log.filter(x=>x.domain!==event.domain||x.ref!==event.ref||x.kind!==event.kind);
    if(event.op==='save')log.unshift({...event,changed:Date.now()});
  }
  started=loaded=true;
  if(event){rotated='';answer=null;if(page==='write'&&event.kind==='option'&&event.op==='remove')page='library';}
  if(event){
   previous=null;
   if(pinned===event.ref)pinned='';
   if(event.kind==='option'&&event.op==='remove')delete drafts[event.ref];
   if(event.kind!=='choice'||event.op==='remove'){
     finishPopup();notice(event.op==='remove'?'삭제하고 추천을 다시 계산했어요.':'후보를 저장했어요.');
   }else {clearTimeout(timeout);$('#toast').textContent='';$('#toast').className=''}
  }
  render();
  if(event?.kind==='choice'&&event.op==='save')saved(event,prior);
 }catch(error){console.error(error);err('처리 중 문제가 생겼어요. 다시 시도해 주세요.')}
 finally{busy=false}
}
const listTags=(a,cls='')=>a.map(t=>`<span class="badge ${cls}">${e(t)}</span>`).join('');
const evidence=a=>`<div class="tags">${a.map(v=>listTags([v.factor+' · 선호 '+v.prefer+' / 기피 '+v.avoid],v.prefer>v.avoid?'fav':v.prefer<v.avoid?'avoid':'')).join('')}</div>`;
const status=p=>`<span class="badge ${p.status}">${statusNames[p.status]}</span>`;
const tile=p=>`<span class="tile ${p.ref}">${icon(({dot:'award',icst:'code',sense:'book',chart:'compare',nim:'box',paw:'spark'})[p.ref]||'plus')}</span>`;
const when=(p,day=c.day)=>{let n=Math.round((Date.parse(p.date)-Date.parse(day))/86400000);return !p.date?'일정 미확인':p.ref==='sense'?'잠정 등록일':n<0?'기한 지남':n===0?'당일 확인':'D-'+n};

function schedule(p){
 if(p?.usable&&p.cost==null)return '<section class="panel"><h2>예상 시간 미확인</h2><p>후보를 수정해 예상 준비 시간을 추가할 수 있어요.</p>'+b('edit','후보 수정','',p.ref)+'</section>';
 if(!p?.usable)return `<section class="panel">${heading('예상 작업 시간','clock')}<p>${e(p?.reason||'먼저 준비할 후보를 선택하세요.')}</p></section>`;
 const done=p.tasks.filter(t=>checks[p.ref+t[0]]),time=total(done);
 return `<section class="panel">${row(heading('예상 작업 시간','clock'),`<strong>${done.length} <small>/ ${p.tasks.length}</small></strong>`)}
 <progress value="${time}" max="${p.cost}" aria-label="예상 시간 기준 진행률"></progress>
 ${p.tasks.map(([t,m],i)=>`<label class="task"><input type="checkbox" data-task="${i}" data-ref="${p.ref}" ${checks[p.ref+t]?'checked':''}><span>${e(t)}</span><small>${m}분</small></label>`).join('')}
 ${row('<span>남은 예상 시간</span>',`<b>${fmtAmount(p.cost-time,'분')}</b>`,'total')}
 ${page==='home'?b('studio','작업실 열기','full',p.ref,'write'):''}</section>`;
}

function rows(){
 const s=score();
 return s.all.filter(x=>(filter==='all'||x.status===filter)&&[x.title,x.type,x.project,x.source].join(' ').toLowerCase().includes(search.toLowerCase())).map(x=>`<button class="opp" data-act="details" data-id="${x.ref}">${tile(x)}<span><b>${e(x.title)}</b><small>${e(x.type)} · ${e(x.project)} ${x.chosen?'· '+actions[x.chosen.action]:''}</small></span><span class="when">${when(x)}<small>${e(x.date?.slice(5).replace('-','. '))}</small></span>${status(x)}</button>`).join('')||'<p class="empty">조건에 맞는 기회가 없습니다.</p>';
}
function inbox(s){
 return `<section class="panel inbox">${row(heading('기회함  '+s.all.length),`<div class="buttons">${ib('search','search','기회 검색')}${ib('add','plus','새 기회 추가')}</div>`)}<div id="searchbox" ${search?'':'hidden'}><input type="search" id="search" value="${e(search)}" placeholder="공고명이나 프로젝트로 찾기"></div>
 <div class="tabs">${Object.entries({all:'전체',...statusNames}).map(([k,t])=>b('filter',t+(k==='all'?'':' '+s.all.filter(a=>a.status===k).length),'flat',k,'',`aria-pressed="${filter===k}"`)).join('')}</div><div id="rows">${rows()}</div></section>`;
}
function feed(){
 return `<section class="panel feed">${heading('닷과 비교하기','spark')}<p>선택 기준을 담은 요청문을 복사해 닷에게 직접 물어보세요.</p>${b('helpDot','요청문 미리 보기','flat mint')}</section>`;
}
function learned(){
 const a=aggregate(d,log,true);
 return `<section class="panel">${row(heading('내 선택 기준','filter'),`<strong>${a.count}건</strong>`)}${a.factors.length?evidence(a.factors):'<p>선호와 기피 요소를 기록하면 이 분야에만 반영해요.</p>'}${b('record','선택 기록 추가','full','','plus')}</section>`;
}

const areaIcons={opportunity:'award',shopping:'bag',travel:'plane',career:'case',project:'box',devops:'code',life:'home'};
Object.assign(paths,{bag:'M5 7h14l2 14H3L5 7Zm4 2V6a3 3 0 0 1 6 0v3',plane:'m2 13 8-3V5a2 2 0 0 1 4 0v5l8 3v3l-8-1v4l3 2v1l-5-1-5 1v-1l3-2v-4l-8 1z',case:'M3 7h18v14H3zM8 7V4h8v3M3 12q9 4 18 0M12 12v4',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',won:'M4 6l4 12 4-12 4 12 4-12M2 11h20',cycle:'M3 5v5h5M3 10a9 9 0 0 1 16-3M21 19v-5h-5m5 0a9 9 0 0 1-16 3',library:paths.list,check:'M4 12l5 5L20 6',more:'M9 6l6 6-6 6',bell:'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3zM10 20q2 3 4 0'});
const brief=p=>[duration(p),...facts(p).map(([k,v])=>k+' '+v)].filter(Boolean).join(' · ');
const timeText=p=>fmtAmount(p.cost,'분');
function stats(p,compact=false){
 const list=facts(p);


 return `<dl class="metrics ${compact?'compact':''}">${list.map(([k,v],i)=>`<div><dt>${icon(['clock','won','cal'][i])}${e(k)}</dt><dd class="${v==='미확인'?'uncertain':''}">${e(v)}</dd></div>`).join('')}</dl>${duration(p)?'<div class="year"><b>'+duration(p)+'</b> · 준비와 참여 시간 합계</div>':''}${p.date?'<small>마감 '+e(p.date)+'</small>':''}`;
}
function totalPrice(p){
 if(p.domain!=='shopping')return '';
 const value=annual(p);
 return `<div class="year">1년 예상 지출 <b>${fmtAmount(value,'원')}</b> · 구매가와 12개월 유지비</div>`;
}
function basis(p){
 if(p.example)return '체험용 가상 예시예요. 시간과 비용은 예시로 설정한 값입니다.';
 if(p.kind==='option')return '저장한 예상값이에요. 비워 둔 항목은 비교할 때 미확인으로 남겨요.';
 return '예상 시간과 비용을 확인하세요.';
}
const workBreakdown=p=>p.tasks?.length&&p.cost!=null?`<ul class="parts">${p.tasks.map(([t,n])=>`<li><span>${e(t)}</span><b>${fmtAmount(n,'분')}</b></li>`).join('')}</ul>`:'';
const groupBar=(canAdd=false)=>`<div class="areas">${Object.entries(domains).map(([k,t])=>b('domain',t,'',k,areaIcons[k],`aria-pressed="${d===k}"`)).join('')}${canAdd?b('add','후보 추가','addEntry','','plus'):''}</div>`;
let rotated='',sortIndex=-1,activeNav=false,started=false;
const personal=p=>{
 const up=p.matches?.filter(t=>t.prefer>t.avoid).map(t=>t.factor)||[];
 const down=p.matches?.filter(t=>t.prefer<t.avoid).map(t=>t.factor)||[];
 return [up.length?'선호한 요소 · '+up.slice(0,2).join(', '):'',down.length?'주의할 요소 · '+down.slice(0,2).join(', '):''].filter(Boolean).join(' / ');
};

const dotInfo=()=>b('info','체험판 안내','flat mint');
const priorities={};
function pool(domain=d,history=log){
 const own=history.filter(x=>x.domain===domain&&x.kind==='option');
 if(domain==='opportunity')return [...own.map(x=>({...x,type:'추가한 기회',why:x.fact||'참여 조건을 확인하세요.',ask:'참가 자격과 접수 기한을 확인하세요.'})),...seeds(domain)];
 return own.length?own:seeds(domain);
}
function rank(domain=d,history=log,opts=c){
 return bestOrder(domain,pool(domain,history),opts,history,domain==='opportunity'?pinned:'',priorities[domain]||'');
}
const domainOptions=()=>rank().all;
const explainExtra=p=>`<small class="extra">${extraFields[p.domain][0]} · ${e(extraValue(p))}</small>`;
function rankWhy(p,all){
 const lines=[];
 if(p.ref===pinned)lines.push('내가 고정한 후보예요.');
 if(p.goal===(page==='compare'?game.goal:c.goal))lines.push('목표와 일치해요. '+goals[c.goal]);
 if(priorities[d])lines.push(priorities[d]+' 우선');
 const val=personal(p);
 if(val)lines.push(val);
 else if(p.preference){lines.push(p.learnedFocus?'선택 이력 · '+p.learnedFocus+' 중시':p.preference>0?'이전 선택과 잘 맞아요.':'이전 선택에서 아쉬웠던 점이 있어요.')}
 if(d==='shopping'&&annual(p)!=null){
  const cheap=byMetric(all.filter(x=>annual(x)!=null),1)[0];
  if(cheap&&annual(cheap)>annual(p))lines.push(cheap.title+'보다 1년에 '+fmtAmount(annual(cheap)-annual(p),'원')+' 저렴해요.');
 }
 if(all.length>1){
  for(const [name,w,v] of p.parts)if(v===1&&['예상 비용','시간'].includes(name)){
   if(name==='시간')lines.push(d==='shopping'?'배송이 가장 빨라요.':'예상 시간이 가장 짧아요.');
   else if(!lines.some(s=>s.includes('저렴해요')))lines.push(p.purchaseOnly?'확인된 구매가가 가장 낮아요.':'예상 비용이 가장 낮아요.');
  }
 }
 if(p.pros?.length&&!lines.length)lines.push(p.pros.slice(0,2).join(' · '));
 return lines.length?lines:[p.reason||'예상값과 후보의 특징을 함께 살펴보세요.'];
}
function rationale(p){
 if(!p.parts)return '<p>'+e(p.reason||'현재 추천에서 제외했어요.')+'</p>';
 const assess=v=>v==null?'차이 없음·정보 부족':v>0.51?'유리':v<0.49?'불리':'중립';
 return `<h3>추천 기준</h3><p>${e(rankWhy(p,rank().ranked).join(' · '))}</p>
 ${p.risks.length?'<p class="warn">확인할 점 · '+e(p.risks.join(', '))+'</p>':''}
 <details><summary>항목별 반영 비중 보기</summary>${p.parts.map(([n,w,v])=>row(e(n)+' '+w+'%','<small>'+assess(v)+'</small>')).join('')}
 <p>직접 고른 우선 기준과 기회 목표를 먼저 적용해요. 정보가 없으면 중립으로 두고, 숫자와 특징은 같은 분야 안에서 비교해요. 쇼핑은 1년 지출을 비교하고, 이를 계산할 수 있는 후보가 두 개 미만이면 구매가를 비교해요. 프로젝트와 생활은 초기 비용과 12개월 비용을 합산해요. 비중은 체험용 초기값이에요.</p></details>`;
}
function focusBar(){
 return `<label class="focusLabel">우선 기준<select id="priority">${opt(Object.fromEntries([['','종합 추천'],...profiles[d].focus.map(x=>[x,x+(x==='연봉'?' 높은 순':x===labels[d][0]||['총 소요 시간','참여 시간','완료까지'].includes(x)?' 짧은 순':' 낮은 순')])]),priorities[d]||'')}</select></label>`;
}
function difference(p,first){
 if(!first||first.ref===p.ref)return '';
 const domain=p.domain,shopping=domain==='shopping',annualKnown=shopping&&annual(p)!=null&&annual(first)!=null;
 const timeIndex=domain==='opportunity'?4:domain==='devops'?2:0;
 const moneyIndex=annualKnown?3:domain==='career'?2:1;
 const timeLabel=({shopping:'배송',opportunity:'총 소요',devops:'완료까지'})[domain]||labels[domain][0];
 const moneyLabel=annualKnown?'1년 지출':labels[domain][moneyIndex];
 const diff=(label,key,unit)=>{
  const a=metric(p,key),b=metric(first,key);
  if(a==null||b==null||a===b)return '';
  return label+' '+(a>b?'+':'−')+fmtAmount(Math.abs(a-b),unit);
 };
 const pieces=[diff(timeLabel,timeIndex,timeIndex===4?'분':units(domain)[timeIndex]),diff(moneyLabel,moneyIndex,'원')].filter(Boolean);
 return pieces.length?'1위 대비  '+pieces.join('  ·  '):'';
}
function spotlight(s){
 const p=s.ranked[activeIndex(s)];
 const wrap=(body,cl='')=>`<section class="spot ${cl}"><div class="spotbody"><div class="eyebrow">${icon('spark')} 내가 선택할수록, 닷은 나를 닮아갑니다.</div>${body}</div></section>`;
 const ask=b('helpDot','닷에게 물어보기','flat','','spark');
 if(!s.ranked.length){
  const last=s.done[0];
  return wrap(`<h1>${last?'선택을 마쳤어요':'지금 추천할 후보가 없어요'}</h1><p>${last?e(last.title)+' · 선택 이력에서 이유와 만족도를 남길 수 있어요.':'후보함에서 보류한 항목과 필요한 조건을 확인해 보세요.'}</p>
  <div class="buttons">${last&&d==='opportunity'?b('studio','작업 이어가기','primary',last.ref):b('page','후보함 열기','primary','library')}${b('add','새 후보 추가','','','plus')}${ask}</div>`,'emptySpot');
 }
 if(d!=='opportunity'&&!p.example&&s.all.length===1){
  return wrap(`<h1>${e(p.title)}</h1>
   ${stats(p)}${totalPrice(p)}${explainExtra(p)}
   <div class="buttons">${b('add','비교 후보 추가','primary','','plus')}${b('record','이걸로 결정','',p.ref,'','data-go="1"')}${b('optionDetails','판단 근거','flat',p.ref)}${ask}</div>`,'emptySpot');
 }
 const opp=d==='opportunity',lead=s.best?.ref===p.ref;
 const title=p.title;
 const why=rankWhy(p,s.ranked);
 const delta=difference(p,s.best);
 const label=lead?(s.ranked.length===1?'남은 후보':'트윈 추천'):s.ties.includes(p)?'공동 1위':(s.ranked.indexOf(p)+1)+'위';
 const first=b('record',opp?'진행 결정':'이걸로 결정','primary',p.ref,'check','data-go="1"');
 return wrap(`<div class="kicker">${label} <i></i> ${d==='shopping'&&p.example?'무선 키보드':domains[d]}${p.example?' · 가상 예시':''}${p.date?' · '+when(p):''}</div>
 <h1>${e(title)}</h1><p>${e(delta||why.slice(0,2).join(' · '))}</p>
 ${stats(p)}${totalPrice(p)}
 <div class="traits">${e(p.tags.slice(0,3).join(' · '))} ${explainExtra(p)}</div>
 <div class="buttons">${opp?b('studio','초안 보기','primary',p.ref,'write'):first}${b(opp?'details':'optionDetails','판단 근거','flat',p.ref)}</div>
 <div class="spotlinks">${opp?first:d==='shopping'?b('annual','1년 비용 비교하기','flat mint','','compare'):b('page','후보 비교하기','flat mint','library','compare')}${ask}</div>`);
}
// Browsing is independent of scoring. Only a decision changes the history.
function activeIndex(s){
 return Math.max(0,s.ranked.findIndex(p=>p.ref===rotated));
}
function stepIndex(index,delta,count){
 return count?(index+delta+count)%count:-1;
}
function compactFacts(p){
 const [t,fee,third]=metricValues(p);
 const time=fmtAmount(t,units(p.domain)[0]),money=fmtAmount(fee,'원');
 switch(p.domain){
  case 'shopping':return ['배송 '+time,annual(p)==null?'구매가 '+money:'1년 '+fmtAmount(annual(p),'원')];
  case 'opportunity':return [t==null||third==null?(t==null?'참여 '+fmtAmount(third,'분'):'준비 '+time):'총 '+fmtAmount(t+third,'분'),fee===0?'무료':money];
  case 'travel':return ['왕복 '+time,'1인 '+money];
  case 'career':return ['통근 '+time,third==null?'교통비 '+money:'연봉 '+fmtAmount(third,'원')];
  case 'project':return ['초기 '+time,'초기 '+money];
  case 'devops':return [third==null?'검수 '+time:'완료 '+fmtAmount(third,'시간'),money];
  default:return [time,third>0?'월 '+fmtAmount(third,'원'):'초기 '+money];
 }
}
function fields(s){
 const n=s.ranked.length,at=activeIndex(s);
 if(!n)return '';
 const bars=s.ranked.map((p,i)=>{
  const tie=s.ties.length>1&&s.ties.includes(p);
  const [time,cost]=compactFacts(p);
  return `<button class="candidateBar" data-act="preview" data-id="${e(p.ref)}" aria-controls="candidateCard" aria-pressed="${i===at}">
   <span class="place">${tie?'공동 1':i+1}</span><b>${e(p.title)}</b><span class="brief"><span>${e(time)}</span><span>${e(cost)}</span></span></button>`;
 }).join('');
 return `<section id="options" aria-label="${domains[d]} 추천 목록">
 <div class="row pickHeader"><h2>${domains[d]} 추천</h2>
 ${n>1?`<div class="pager"><span class="swipeHint">좌우로 밀어 비교</span>${ib('prevCard','more','이전 후보')}<span id="position">${at+1} / ${n}</span>${ib('nextCard','more','다음 후보')}</div>`:''}</div>
 <div class="candidateList">${bars}</div></section>`;
}
const scoutGoals={quick:'짧은 준비 시간',fit:'기존 결과물 활용',cash:'현금 상금',award:'공식 수상·후속 진출'};
const scoutTypes={all:'전체 공모전',story:'AI 활용 사례·콘텐츠',gov:'정부·공공기관 공모전',tech:'데이터·개발 경진대회'};
const personas={
 dev:['직장인 개발자','트윈 데모',60,'닷과 만든 트윈의 추천 전후 화면을 공개할 수 있어요.'],
 student:['대학생','정책 제안서',360,'수업에서 만든 정책 제안서를 포트폴리오에 남기고 싶어요.'],
 founder:['스타트업 대표','시제품',720,'작동하는 시제품을 보유하고 실증 파트너를 찾고 있어요.'],
 creator:['크리에이터','편집 영상',240,'기존 촬영본을 재편집해 채널에 소개할 수 있어요.']
};
const fieldOffers=[
 ['dot27','전국 닷생자랑','경험 공유','story','dev',40,0,'TOP 3 · Pro 100 한 달','닷과 해본 일 한 가지를 글이나 화면으로 공유','“내가 왜 골랐는지도 기억해 줄래?” 닷과 함께 ‘닮다’를 만들었어요. 공모전 하나를 거절하고 이유를 고르면 다음 추천이 바뀌는 체험판입니다. 여러분의 닷은 얼마나 여러분을 닮았나요?'],
 ['idea','청년 정책 아이디어전','정책 기획','gov','student',210,150,'기관장상','정책 문제와 해결책을 한 장으로 정리','지원 정보를 놓치는 청년을 위해 마감 전에 자격과 준비물을 알려 주는 서비스를 제안합니다.'],
 ['pilot','지역 혁신 실증 지원','사업화','gov tech','founder',540,0,'실증 공간 · 기업 매칭','시제품 시연과 현장 검증 계획 제출','현장 실증 파트너와 함께 시제품 사용 전후의 업무 시간을 측정하고 개선점을 검증하겠습니다.'],
 ['video','우리 동네 30초','숏폼','story gov','creator',150,200,'공식 채널 상영','직접 촬영한 동네 영상 재편집','첫 3초에 익숙한 골목을 보여주고, 주민의 하루를 따라가며 동네의 숨은 매력을 소개합니다.'],
 ['code','오픈 기술 챌린지','개발','tech','dev',4800,1000,'전문가 멘토링','전체 소스 공개 및 시연'],
 ['note','AI 활용 한 줄 팁','경험 공유','story','',15,0,'커뮤니티 소개','도움이 된 질문 한 줄과 결과 소개','“내가 놓친 조건을 먼저 찾아줘”라는 질문으로 후보를 고르기 전에 제약부터 확인해요.'],
 ['test','앱 사용성 리포트','제품 검증','tech','',55,30,'개선안 피드백','사용성 문제와 개선 화면 제출','선택 직후 순위가 달라진 이유를 바로 확인할 수 있도록 전후 비교를 제안합니다.'],
 ['micro','공공서비스 한 줄 개선','정책 제안','gov','',25,10,'제안 채택 시 소개','불편한 점과 개선안 한 줄씩 작성','지원서 작성 전에 필수 첨부파일 목록을 먼저 보여주면 중도 이탈을 줄일 수 있습니다.']
].map(([key,title,kind,types,asset,mins,cash,benefit,task,draft])=>({key,title,kind,types:types.split(' '),asset,mins,cash,benefit,task,draft}));
const feedback={quick:'더 짧은 준비',money:'현금 상금',reuse:'기존 결과물 활용'};
let persona='dev',journeys={};
// Keep the original project context and consent inside each mock profile.
const newScout=()=>({type:'all',goal:'fit',cycle:'매일 오전 9시',context:'',history:false,project:true,preference:true,connected:false});
const journey=()=>journeys[persona]??={skips:[],done:{},settings:newScout()};
let scout=journey().settings;
function changeProfile(id){
 if(!Object.hasOwn(personas,id))return;
 persona=id;
 scout=journey().settings;
}
function availableTime(context,budget){
 const text=context.normalize('NFKC');
 // Accept explicit availability only. A deadline or a task duration is not a budget.
 const pattern=/(가용\s*시간\s*[:=]?\s*|^|[^\d.,])(?:(\d{1,4}(?:\.\d+)?)\s*시간(?:\s*(\d{1,3})\s*분)?|(\d{1,4})\s*분)\s*(가능|여유|남음)?/gu;
 for(const [,prefix,h,part,m,suffix] of text.matchAll(pattern)){
  if(!suffix&&!prefix.startsWith('가용'))continue;
  return Math.min(budget,Math.round(Number(h||0)*60)+Number(part||m||0));
 }
 return budget;
}
const reusePaths={
 dev:{test:'트윈 데모의 추천 전후 화면을 사용성 자료로 활용'},
 student:{micro:'정책 제안서의 개선안을 한 문장으로 활용'},
 founder:{test:'시제품의 사용 흐름을 검증 사례로 활용'},
 creator:{dot27:'닷으로 편집한 경험이 있다면 영상 일부를 활용'}
};
function discover(who,settings,skips,rows){
 const [name,asset,budget]=personas[who];
 const project=settings.project!==false;
 const limit=project?availableTime(settings.context,budget):60;
 const historyFactors=settings.history?aggregate('opportunity',rows).factors:[];
 const ranked=[],excluded=[];
 for(const item of fieldOffers){
  const {key,mins,cash,types}=item;
  if(settings.type!=='all'&&!types.includes(settings.type))continue;
  const blocks=[];
  if(key==='code')blocks.push('전체 소스 공개 필수 · 비공개 조건과 충돌');
  if(mins>limit)blocks.push('가용 시간보다 '+(mins-limit)+'분 초과');
  if(skips.some(x=>x.key===key))blocks.push('직접 제외');
  if(blocks.length){excluded.push({...item,blocks});continue}
  const match=project&&item.asset===who,short=mins<=35,award=['idea','video'].includes(key);
  const route=project&&reusePaths[who][key];
  const tags=[(match||route)&&'기존 결과물 활용',short&&'짧은 준비 시간',cash&&'직접 지원·보상',key==='test'&&'제품 검증',award&&'공개 포트폴리오'].filter(Boolean);
  const historyNet=historyFactors.reduce((sum,f)=>tags.includes(f.factor)?sum+f.prefer-f.avoid:sum,0);
  const boost={quick:Math.max(0,100-mins),fit:match?40:0,cash:cash?45+Math.min(20,cash/10):0,award:award||key==='pilot'?50:0}[settings.goal];
  const pref=settings.preference!==false&&skips.at(-1)?.why;
  const learned=({quick:Math.max(0,100-mins),money:cash?90+cash/10:0,reuse:match||route?90:0})[pref]||0;
  const points=(match?25:0)+boost+learned+Math.max(-30,Math.min(30,historyNet*12))-mins/100;
  const why=[match?asset+' 활용 가능':route?route:short?'짧은 준비':'준비 시간 충족',boost&&settings.goal!=='fit'&&scoutGoals[settings.goal],historyNet?'선택 이력 '+(historyNet>0?'선호':'기피'):'',learned&&feedback[pref]+' 반영'].filter(Boolean);
  ranked.push({...item,points,why});
 }
 ranked.sort((a,b)=>b.points-a.points);
 return {ranked,excluded,limit};
}
function tourOptions(action="persona"){
 return `<div class="buttons profilePick">${Object.entries(personas).map(([id,[name]])=>b(action,name,id===persona?'primary':'flat',id,'',`aria-pressed="${id===persona}"`)).join('')}</div>`;
}
const mockURL='https://demo.dalm.invalid/mcp';
function mockServer(){
 return `<section class="mockServer"><div class="mockTop"><b>DALM Personal Twin</b><span class="mockBadge">DEMO</span></div>
 <code>${mockURL}</code><small>MCP 시연용 가짜 주소 · 실제 접속 불가</small></section>`;
}
function tour(){
 const [name,asset,budget,context]=personas[persona];
 popup('닷과 내 다음 기회 찾기',`
 <div class="eyebrow">01 / 03　가상 프로필 선택</div>
 <h3>누구의 기준으로 찾을까요?</h3>${tourOptions()}
 <section class="panel"><strong>${asset} 보유 · ${budget}분 가능</strong>
 <p>${context}</p><small>공통 조건 · 소스 비공개</small></section>
 ${mockServer()}
 <div class="buttons">${b('runTour',scout.connected?'내 조건으로 발굴':'닷 연결 체험','primary','','spark')}${scout.connected?b('setupScout','발굴 설정','flat'):''}${journey().skips.length||scout.connected?b('resetTour','이 프로필 초기화','flat'):''}</div>`,true);
}
function setupMock(){
 const [name,asset,budget]=personas[persona];
 const scope=(id,label,detail)=>`<label class="mockScope"><input type="checkbox" id="grant-${id}" ${scout[id]?'checked':''}><span><b>${label}</b><small>${detail}</small></span></label>`;
 popup('닷과 트윈 연결하기',`<div class="eyebrow">MCP 모의 연결 · 가상 계정</div>
 ${mockServer()}
 <h3>닷이 무엇을 참고할까요?</h3>
 <small>${name} · 이 체험에서만 적용돼요.</small>
 <div class="scopeList">
 ${scope('project','가상 프로젝트와 작업 요약',asset+' · '+budget+'분 가능'+(budget===60?'':' / 끄면 60분'))}
 ${scope('preference','거절 이유','가장 최근 이유로 다음 순위를 조정해요.')}
 ${scope('history','내 선택 이력 집계','기회·지원 분야의 선호와 기피만 반영해요.')}
 </div>
 <small>개인 메모와 다른 GPT 대화는 읽지 않아요.<br>로그인이나 외부 전송은 없어요.</small>
 <div class="buttons">${b('approveMock',scout.connected?'권한 적용':'모의 연결하기','primary','','spark')}${b(scout.connected?'setupScout':'tour','뒤로','flat')}</div>`);
}
function setScopes({project,preference,history}){
 const j=journey();
 if(project!==scout.project||preference!==scout.preference||history!==scout.history)j.previous=null;
 Object.assign(scout,{project,preference,history,connected:true});
 if(!project){
  scout.context='';
  if(scout.goal==='fit')scout.goal='quick';
 }else if(scout.goal==='quick')scout.goal='fit';
 for(const skip of j.skips)if(!preference||(!project&&skip.why==='reuse'))skip.why='';
}
function disconnectMock(){
 setScopes({project:false,preference:false,history:false});
 scout.connected=false;
 tour();
}
function scoutStart(){if(scout.connected)results();else setupMock()}
const findNow=()=>discover(persona,scout,journey().skips,log);
const prize=x=>x.cash?'최고 '+x.cash+'만 원':x.key==='dot27'?'현금 미기재':'현금 없음';
function rankChange(before,ranked){
 if(!before)return '';
 return `<div class="movement" aria-label="재발굴 전후 순위">${before.map((x,i)=>{
  const pos=ranked.findIndex(y=>y.key===x.key);
  const delta=i-pos;
  return `<div><span>${x.title}</span><small>${i+1}위 → ${pos<0?'제외':(pos+1)+'위'}</small><b class="${pos<0?'removed':delta>0?'rise':''}">${pos<0?'제외':delta===0?'유지':delta>0?'↑ '+delta:'↓ '+(-delta)}</b></div>`;
 }).join('')}</div>`;
}
function results(){
 const j=journey(),{ranked,excluded,limit}=findNow(),last=j.skips.at(-1);
 const count=ranked.length+excluded.length;
 const steps=[
  ['닷',count+'건 탐색'],
  ['조건',excluded.length+'건 제외'],
  ['트윈',ranked.length+'건 비교']
 ];
 const cards=ranked.map((x,i)=>{
  const old=j.previous?.findIndex(y=>y.key===x.key);
  return `<section class="panel offer ${i===0?'leadOffer':''}">
  <div class="eyebrow">${i+1}위 · ${x.kind} · ${x.key==='dot27'?'실제 공지 2027.01.01까지':'가상 공고'}</div>
  <div class="offerTitle"><h3>${x.title}</h3>${old>=0&&i<old?`<span class="jump">↑ ${old-i}</span>`:''}</div>
  <strong>${prize(x)} · ${x.mins}분</strong>
  <p>${x.benefit}</p><small>${x.task}</small>
  <p class="reason">${x.why.join(' · ')}</p>
  <div class="buttons">${b('assign','닷에게 초안 맡기기',i?'flat':'primary',x.key)}${b('reject','제외하고 다시 찾기','flat',x.key)}</div></section>`;
 });
 const more=cards.length>3?`<details class="moreOffers"><summary>나머지 ${cards.length-3}건 보기 · 총 ${cards.length}건</summary>${cards.slice(3).join('')}</details>`:'';
 popup('트윈의 비교 결과',`<div class="eyebrow">02 / 03　모의 발굴 · ${limit}분 가능</div>
 ${tourOptions("switchResult")}
 <div class="scoutSteps" aria-label="모의 발굴 과정">${steps.map(([name,t])=>`<div><b>${name}</b><span>${t}</span></div>`).join('')}</div>
 <small>${scoutTypes[scout.type]} · 2026.12.31 모의 발굴<br>닷생자랑 외 가상 공고 · 준비 시간 추정</small>
 ${last?`<div class="rerank"><b>${fieldOffers.find(x=>x.key===last.key).title} 제외</b>${last.why?' · '+feedback[last.why]+' 우선':''}
 ${j.previous?`<details><summary>순위 변화 · ${j.previous[0].title} → ${ranked[0]?.title||'맞는 후보 없음'}</summary>${rankChange(j.previous,ranked)}</details>`:''}
 ${b('reflect','내 선택의 결과 보기','flat mint','','spark')}</div>`:''}
 ${excluded.length?`<details class="blocked"><summary>제외 사유 ${excluded.length}건 ${excluded.some(x=>x.key==='code')?'· 상금 1,000만 원 포함':''}</summary>${excluded.map(x=>`<p><b>${x.title}</b> · ${x.mins}분<br>${x.blocks.join(' / ')}</p>`).join('')}</details>`:''}
 ${cards.length?cards.slice(0,3).join('')+more:'<p class="note">조건을 만족하는 후보가 없어요. 발굴 대상과 가용 시간을 확인하세요.</p>'}
 <div class="buttons">${b('setupScout','발굴 설정','flat')}${b('liveCompare','실제 공고 비교','flat',scout.goal)}${b('tour','프로필 변경','flat')}${last?b('resetTour','이 프로필 초기화','flat'):''}</div>`,true);
}
function reflection(back=''){
 const j=journey(),last=j.skips.at(-1),{ranked}=findNow(),lead=ranked[0];
 const old=j.previous?.findIndex(x=>x.key===lead?.key)??-1;
 const moved=old>0,topic=last&&feedback[last.why];
 const skipped=last&&fieldOffers.find(x=>x.key===last.key);
 const title=!last?'다음엔 무엇을 바꿔볼까요?':!lead?'조건에 맞는 기회가 없어요.':!topic?'선택한 공고를 제외했어요.':'닷이 당신을 조금 더 알아갔어요.';
 const message=!last?'후보 하나를 제외하고 이유를 골라 보세요. 그 기준으로 나머지 후보를 다시 비교해요.':
   !topic?'거절 이유는 반영하지 않았어요.':
   '‘'+skipped.title+'’ 제외 · 새 기준은 ‘'+topic+'’입니다.';
 const result=!last||!lead?'':`<div class="finalPick">
  <span>${moved?'추천 순위 변화':old===0?'1위 유지':'현재 추천'}</span>
  <strong>${lead.title}</strong>
  <div class="finalMetric">${moved?'<span>'+ (old+1)+'위</span> → ':''}1위</div>
  <small>${lead.mins}분 · ${prize(lead)} · ${lead.key==='dot27'?'실제 공지':'가상 공고'}</small>
 </div>`;
 popup('내 선택의 결과',`<div class="reflection">
  <div class="eyebrow">${icon('spark')} 닮다 · ${personas[persona][0]}</div>
  <h3>${title}</h3><p>${message}</p>${result}
  ${last&&lead&&topic?'<p class="question">당신의 닷은 얼마나 당신을 닮아 있을까요?</p>':''}
  <small>선택 기록은 이 가상 프로필에만 남아요. 새로고침하면 사라지고 실제 닷 계정은 바뀌지 않아요.</small>
  <div class="buttons">${b('returnTour','추천 다시 보기','primary')}${back?b('assign','초안으로 돌아가기','flat',back):b('tour','다른 프로필 체험','flat')}</div>
 </div>`,true);
}

function rejectOffer(x){
 if(!scout.preference)return popup('이 공고를 제외할까요?',`<p>${x.title} · 거절 이유는 저장하지 않아요.</p><div class="buttons">${b('learn','제외하기','primary',x.key+':')}${b('returnTour','취소','flat')}</div>`);
 popup('다음엔 무엇을 우선할까요?',`<p>${x.title}을 제외하고 나머지 후보도 다시 정렬해요.</p>
 <div class="buttons">${Object.entries(feedback).filter(([id])=>scout.project||id!=='reuse').map(([id,label])=>b('learn',label,'flat mint',x.key+':'+id)).join('')}</div>
 <small>현재 가상 프로필에만 저장하고 가장 최근 기준을 적용해요.</small>${b('returnTour','취소','flat')}`);
}
function assignment(x){
 const j=journey(),checks=j.done[x.key]??=[];
 const tasks=[x.task,'공개 범위와 개인정보 확인',x.key==='dot27'?'원글 댓글 또는 영상 태그 방식 확인':'제출 요건과 마감 확인'];
 const weights=[Math.ceil(x.mins*.6),Math.floor(x.mins*.2)];
 weights.push(x.mins-weights[0]-weights[1]);
 popup('닷의 작업 초안',`<div class="eyebrow">03 / 03　${x.title} · 모의 위임</div>
 <p>${personas[persona][0]} · ${x.why.join(' · ')}</p>
 <label>초안 직접 수정<textarea id="tourDraft" rows="5">${e(j['draft_'+x.key]??x.draft)}</textarea></label>
 <div class="buttons">${b('reflect','내 선택의 결과 보기','primary',x.key)}${b('copyTour','초안 복사','flat mint')}${b('returnTour','후보 다시 보기','flat')}</div>
 <h3>준비 순서 · <span id="leftTime"></span></h3>
 ${tasks.map((task,i)=>`<label class="task"><input type="checkbox" data-progress="${i}" ${checks[i]?'checked':''}><span>${task}</span><small>${weights[i]}분</small></label>`).join('')}
 <small>예시 문구를 실제 경험에 맞게 수정하세요. 자동 게시·제출하지 않아요.</small>
 <div class="buttons">${b('reject','다른 기회 발굴','flat',x.key)}${b('tour','프로필 변경','flat')}</div>
 <div class="making">${b('making','이 체험판도 닷과 만들었어요','flat mint',x.key,'code')}</div>`,true);
 const remaining=()=>$('#leftTime').textContent=weights.reduce((sum,v,i)=>sum+(checks[i]?0:v),0)+'분 남음';
 remaining();
 modal.querySelectorAll('[data-progress]').forEach(el=>el.onchange=()=>{checks[el.dataset.progress]=el.checked;remaining()});
 $('#tourDraft').oninput=ev=>j['draft_'+x.key]=ev.target.value;
}

function scoutDialog(){
 if(!scout.connected)return setupMock();
 const goals={...scoutGoals};
 if(!scout.project)delete goals.fit;
 else delete goals.quick;
 const grants=[scout.project&&'프로젝트',scout.preference&&'거절 이유',scout.history&&'선택 집계'].filter(Boolean);
 popup('닷 발굴 설정',`
 <div class="eyebrow">DEMO · MCP 모의 연결 완료</div>
 <section class="mockServer ready"><b>닷 → DALM Personal Twin</b>
 <small>${personas[persona][0]} · ${grants.join(' · ')||'추가 권한 없음'}</small>
 <small>모의 도구 · 공고 비교 / 추천 순위 조정</small></section>
 <div class="buttons mockActions">${b('editMock','연결 권한 변경','flat mint')}${b('disconnectMock','모의 연결 해제','flat')}</div>
 <section id="scoutFields">
 <div class="mockGrid">
 <label>발굴 대상<select id="scoutType">${opt(scoutTypes,scout.type)}</select></label>
 <label>우선 기준<select id="scoutGoal">${opt(goals,scout.goal)}</select></label>
 <label>희망 주기<select id="scoutCycle">${opt(Object.fromEntries(['매일 오전 9시','매주 월요일 오전 9시','이번 한 번'].map(x=>[x,x])),scout.cycle)}</select></label></div>
 <p id="detected" aria-live="polite"></p>
 <small>예시 공고로 체험해요. 실제 검색·예약·전송은 없어요.</small>
 <div class="buttons">${b('runTour','맞춤 발굴 체험','primary','','spark')}${b('tour','프로필 변경','flat')}</div>
 <details class="guideBox"><summary>${scout.project?'작업 요약과 ':''}자동 생성 요청문 보기</summary>
 ${scout.project?`<label>직접 입력하는 작업 요약 (선택) · “가용시간:10분”처럼 입력하면 더 짧은 시간만 반영해요. 나머지 내용은 요청문에만 포함돼요.<textarea id="scoutContext" maxlength="400" placeholder="공개 가능한 내용만 입력하세요.">${e(scout.context)}</textarea></label>
 ${b('sampleScout','트윈 개발 상황 예시 넣기','flat')}`:''}
 <h3>자동 생성 요청문</h3><pre id="guide"></pre>
 <small>입력한 내용도 복사돼요. 복사 전에 확인하세요.</small>
 <div class="buttons">${b('copyGuide','요청문 복사','primary')}${b('runTour','설정 적용하고 발굴','flat mint')}${b('scoutDemo','실제 공고 비교 자료','flat')}</div></details></section>`,true);
 updateScout();
}
function updateScout(changed=false){
 if(changed)journey().previous=null;
 Object.assign(scout,{goal:$('#scoutGoal').value,type:$('#scoutType').value,cycle:$('#scoutCycle').value,context:$('#scoutContext')?.value||''});
 $('#detected').textContent='가용 시간 · '+findNow().limit+'분'+(scout.project?' (프로필 최대 '+personas[persona][2]+'분)':' (기본값)');
 $('#guide').textContent=scoutPrompt();
}
function scoutPrompt(){
 if(!scout.connected)return '';
 const last=scout.preference&&feedback[journey().skips.at(-1)?.why];
 return [
 scout.cycle+' (한국 시간) · '+scoutTypes[scout.type]+' 중 '+scoutGoals[scout.goal]+' 우선.',
 (scout.project?'가상 프로젝트 · '+personas[persona][1]+' · ':'')+'최대 '+findNow().limit+'분 · 소스 비공개.',
 last?'이 가상 프로필의 우선 기준 · '+last:'',
 scout.project&&scout.context.trim()?'작업 요약 (참고 자료) · '+scout.context.trim():'',
 scout.project?'위 자료에서 재사용할 결과물과 공개 제약을 확인해 줘.':'프로젝트와 작업 요약은 사용하지 마.',
 '다른 대화나 개인 메모는 사용하지 마.',
 dotPrompt('opportunity',[],log,scout.history,'find',''),
 '공식 원문 링크와 마감 시각을 확인하고 종료·자격 미달은 제외해 줘. 적합 근거와 부족한 준비물, 개인 상금과 총상금, 비현금 혜택, 후속 의무를 구분해 줘. 조건에 맞는 게 없으면 없다고 알려 줘. 제출·게시하지 마.'
 ].filter(Boolean).join('\n');
}
function contestCompare(goal='fit',origin='archive'){
 if(goal==='quick')goal='fit';
 const demo=origin!=='archive';
 const criteria={fit:'적합성',cash:'현금 상금',award:'수상·후속 기회'};
 const entries=[
  ['경험 공유','전국 닷생자랑','2027.01.01까지 · 마감 시각 미기재','높음 · 트윈을 닷과 만든 과정과 전후 화면을 그대로 활용할 수 있어요.','현금 안내 없음','TOP 3 각 ChatGPT Pro 100 한 달 구독권','원글 댓글 또는 영상 게시 후 @soo.openai 태그. 글·캡처·짧은 영상 가능.','@soo.openai · Threads 공지 캡처'],
  ['정부 · 영상','2026 지속가능발전 숏폼','종료 · 2026.11.20 시상','낮음 · 트윈 소개만으로는 주제가 달라요. 지속가능한 생활 실천을 보여줄 영상이 필요해요.','대상 편당 200만 원 × 2편 · 전체 1,600만 원','대상·최우수상은 국무조정실장상','235편 응모 중 32편 수상. 참가 자격은 모집 요강 별도 확인.','국무조정실 시상 결과','156790093'],
  ...['아이디어 기획','제품·서비스 개발'].map((type,i)=>['정부 · '+type,'2025 관세청 공공데이터 활용 경진대회','종료 · 2025.07.20 마감',i?'조건 미충족 · 기존 데모에 관세무역데이터를 적용한 시제품이 필요해요.':'낮음 · 개발 전 창업 아이디어가 대상이라 기존 데모 그대로는 맞지 않아요.','두 부문 합계 600만 원 · 개별 상금 미확인','관세청장상 · 부문별 최우수작은 범정부 대회 추천','개인·팀 가능. 관세무역데이터 활용 필수. 서면 및 발표 심사.','관세청 모집 공고','156681843'])
 ];
 const current=findNow(),dot=current.ranked.find(x=>x.key==='dot27'),blocked=current.excluded.find(x=>x.key==='dot27');
 const eligible=!demo||!!dot;
 if(demo){
  entries[0][3]=dot?'시간 조건 충족 · '+dot.why.join(' · ')+' · 닷 활용 경험을 확인하세요.':'제외 · '+(blocked?.blocks.join(' / ')||'발굴 대상 밖');
  for(const item of entries.slice(1))item[3]='종료된 사례 · 추천 제외';
 }
 const summary=!eligible?(blocked?'닷생자랑 제외 · '+blocked.blocks.join(' / ')+'. 다른 실제 사례는 모두 종료됐어요.':'현재 발굴 대상에 접수 가능한 실제 사례가 없어요. 종료된 사례만 표시합니다.'):
 goal==='cash'?'접수 가능한 실제 공고 중 현금 상금이 확인된 사례가 없어요.':
 goal==='award'?'공식 상장·후속 진출이 명시된 실제 사례는 모두 종료됐어요.':
 demo?'닷생자랑은 준비 시간 조건에 맞아요. 아래에서 제출 방법과 혜택을 확인하세요.':'공고 당시 닷생자랑은 기존 트윈 시연 화면을 활용할 수 있었어요.';
 let order={fit:[0,1,2,3],cash:[1,2,3,0],award:[2,3,1,0]}[goal];
 if(demo)order=order.filter(i=>({all:true,gov:i>0,tech:i>=2,story:i<2})[scout.type]);
 popup('실제 공고 비교',`
 <small>2026.12.31 기준 · ${demo?personas[persona][0]+' · '+scoutTypes[scout.type]+' · '+current.limit+'분':'트윈 데모 출품 사례 · 전체 자료'}</small>
 <div class="buttons">${Object.entries(criteria).map(([k,v])=>b(origin==='results'?'liveCompare':demo?'demoGoal':'contests',v,k===goal?'primary':'flat',k,'',`aria-pressed="${k===goal}"`)).join('')}</div>
 ${demo?(origin==='results'?b('returnTour','맞춤 결과로 돌아가기','flat'):b('setupScout','설정으로 돌아가기','flat')):''}
 <p><strong>${summary}</strong></p>
 <small>종료된 대회는 유형 비교용입니다. 모의 발굴의 가상 공고는 제외했어요.</small>
 ${order.map(i=>{
 const [type,name,date,fit,cash,award,req,source,id]=entries[i];
 return `<article class="panel"><div class="eyebrow">${type}</div><h3>${name}</h3><small>${date}</small>
 ${[goal,...Object.keys(criteria).filter(k=>k!==goal)].map((k,j)=>`<p><b>${{fit:'적합성',cash:'상금',award:'혜택'}[k]}</b> · ${j?({fit,cash,award})[k]:`<strong>${({fit,cash,award})[k]}</strong>`}</p>`).join('')}
 <p>${req}</p><small>${id?`<a target="_blank" rel="noopener noreferrer" href="https://m.korea.kr/briefing/pressReleaseView.do?newsId=${id}">${source} ↗</a>`:source}</small></article>`;
 }).join('')}`,true);
}

let showIntro=true;
function intro(){
 if(!showIntro)return `<div class="buttons startAgain">${b('tour','닷과 기회 찾기','primary','','spark')}${b('intro','체험 소개','flat')}</div>`;
 return `<section class="showcase" aria-labelledby="introTitle">
 <div class="showText">
 <div class="eyebrow">${icon('spark')} 전국 닷생자랑　/　닮다 DALM</div>
 <h1 id="introTitle">내가 선택할수록,<br><em>닷은 나를 닮아갑니다.</em></h1>
 <p>내가 무엇을 골랐는지, 왜 골랐는지.<br>트윈이 그 이유를 다음 추천에 반영해요.</p>
 <div class="buttons">${b('tour','나만의 닷 체험하기','primary','','spark')}${b('browseAll','전체 기능 둘러보기','flat')}</div>
 <small>60초 모의 체험 · 실제 계정 연결 없이 공모전 고르기</small>
 </div>
 <div class="showSteps">
 <div><strong>01</strong><span>닷의 탐색</span><small>공고와 혜택을 한곳에</small></div>
 <div><strong>02</strong><span>트윈의 비교</span><small>시간과 공개 조건 확인</small></div>
 <div><strong>03</strong><span>나의 결정</span><small>선택 이유로 다음 추천 바꾸기</small></div>
 </div></section>
 <div class="making">${b('making','이 체험판도 닷과 만들었어요','flat mint','','code')}<small>개발 과정과 검증 기록 보기</small></div>`;
}
function making(back=''){
 const repo='https://github.com/hoseuk0917-rgb/provy-twin-demo';
 const link=(sha,label)=>`<a href="${repo}/commit/${sha}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
 popup('닷과 함께 만든 과정',`<div class="eyebrow">닮다 · 개발 기록</div>
 <h3>“내가 왜 골랐는지도 기억해 줄래?”</h3>
 <p>이 질문에서 출발해 닷과 함께 추천 규칙을 설계하고, 브라우저에서 실행되는 체험판을 만들었어요.</p>
 <ol class="buildLog">
 <li>${link('59ec6a08793d21ef315b25d41b615502e375fa07','발굴 설정과 공고 비교')}<p>상금 전체 규모와 개인이 받는 혜택을 구분하고, 닷에게 보낼 요청문을 만들었어요.</p></li>
 <li>${link('ea5be541cb007b74c819985c5d5ffaeb19b050d2','개인별 순위와 거절 사유')}<p>같은 후보를 네 가지 프로필로 비교하고, 거절 이유에 따라 다시 정렬하도록 구현했어요.</p></li>
 <li>${link('a4f4e8cbfeb4cec37372b4fbda3c25b189069386','추천 규칙 검증')}<p>초기 시험 통과 뒤 모바일 화면에서 ‘1시간 30분’을 30분으로 읽는 문제를 발견했어요. 복합 시간과 프로필별 재추천을 시험에 추가했어요.</p></li>
 </ol>
 <small>위 링크는 GitHub 개발 기록입니다. 체험 중 공고 탐색과 초안 작성은 미리 준비한 자료를 사용해요. 실제 GPT 대화를 조회하거나 공모전에 제출하지 않아요.</small>
 <div class="buttons">${back?b('assign','내 초안으로','primary',back):b('tour','직접 체험하기','primary')}</div>`,true);
}

function home(){
 const s=rank();
 return `${intro()}<section class="chooseArea" aria-label="분야 선택">${groupBar(true)}</section>
 ${previous&&d==='opportunity'?row(`<span>${e(previous.msg)} · ${e(previous.plan)} → ${e(short(s.best))}</span>`,b('undo','되돌리기','flat mint'),'note'):''}
 ${d==='opportunity'?b('setupScout','닷 발굴 설정','primary','','spark')+b('contests','닷생자랑 vs 정부 공모전 · 적합성·상금 비교','flat mint','fit','award'):''}
 ${fields(s)}
 <div id="candidateCard" role="region" aria-label="후보 상세" aria-roledescription="슬라이드" ${s.ranked.length>1?'tabindex="0"':''}>${spotlight(s)}</div>
 <span class="srOnly" id="cardChange" role="status"></span>
 <div class="toolrow">${focusBar()}${b('page','모두 보기','flat','library','list')}${d==='opportunity'?b('settings','추천 조정','flat','','filter'):''}${b('page','판단 비교 체험','flat','compare','compare')}</div>
 ${s.done.length||s.held.length?b('page','결정·보류 내역 보기','flat mint','library'):''}`;
}

function revealBar(){
 const btn=$('.candidateBar[aria-pressed=true]');
 if(!btn)return;
 const rail=btn.parentElement;
 const top=btn.getBoundingClientRect().top-rail.getBoundingClientRect().top;
 if(top<0)rail.scrollTop+=top;
 else if(top+btn.offsetHeight>rail.clientHeight)rail.scrollTop+=top+btn.offsetHeight-rail.clientHeight;
}
function browse(delta,ref='',focusBar=false){
 if(page!=='home')return;
 const s=rank(),i=activeIndex(s),n=s.ranked.length;
 const j=ref?s.ranked.findIndex(x=>x.ref===ref):stepIndex(i,delta,n);
 if(j<0||i===j)return;
 const next=s.ranked[j],card=$('#candidateCard');
 rotated=next.ref;
 remember(true);
 const bars=main.querySelectorAll('.candidateBar');
 bars[i].setAttribute('aria-pressed','false');
 bars[j].setAttribute('aria-pressed','true');
 if(focusBar)bars[j].focus({preventScroll:true});
 revealBar();
 $('#position').textContent=`${j+1} / ${n}`;
 const keepFocus=card.contains(document.activeElement);
 card.innerHTML=spotlight(s);
 if(keepFocus)card.focus({preventScroll:true});
 $('#cardChange').textContent=`${j+1} / ${n} · ${next.title} · ${compactFacts(next).join(' · ')}`;
 card.firstElementChild.classList.add((delta||j-i)>0?'fromRight':'fromLeft');
}
main.addEventListener('keydown',ev=>{
 if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey||!ev.target.closest('#candidateCard,.candidateBar,.pager'))return;
 if(ev.key!=='ArrowLeft'&&ev.key!=='ArrowRight')return;
 ev.preventDefault();
 browse(ev.key==='ArrowRight'?1:-1,'',ev.target.matches('.candidateBar'));
});
function swipeStep(dx,dy,width){
 if(Math.abs(dx)<Math.min(70,Math.max(32,width*.11))||Math.abs(dx)<Math.abs(dy)*1.45)return 0;
 return dx<0?1:-1;
}
let drag=null,ignoreClick=false;
function clearDrag(){
 if(drag){
  drag.card.classList.remove('dragging');
  drag.card.style.removeProperty('--drag');
  drag=null;
 }
}
main.addEventListener('pointerdown',ev=>{
 ignoreClick=false;
 clearDrag();
 const card=ev.target.closest('#candidateCard[tabindex]');
 if(!card||!ev.isPrimary||ev.button!==0)return;
 drag={card,x:ev.clientX,y:ev.clientY,id:ev.pointerId,moving:false};
});
main.addEventListener('pointermove',ev=>{
 if(!drag||drag.id!==ev.pointerId)return;
 const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
 if(!drag.moving){
  if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx))return clearDrag();
  if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy)*1.45)return;
  drag.moving=true;
  drag.card.setPointerCapture(ev.pointerId);
  drag.card.classList.add('dragging');
 }
 drag.card.style.setProperty('--drag',Math.max(-75,Math.min(75,dx*.45))+'px');
});
document.addEventListener('pointerup',ev=>{
 if(!drag||ev.pointerId!==drag.id)return;
 const step=swipeStep(ev.clientX-drag.x,ev.clientY-drag.y,drag.card.clientWidth);
 ignoreClick=drag.moving||!!step;
 clearDrag();
 if(step)browse(step);
});
main.addEventListener('pointercancel',clearDrag);
main.addEventListener('lostpointercapture',ev=>{if(ev.target===drag?.card)clearDrag()});
main.addEventListener('click',ev=>{
 if(ignoreClick&&ev.detail&&ev.target.closest('#candidateCard')){
  ev.preventDefault();ev.stopPropagation();ignoreClick=false;
 }
},true);

function choiceBadge(p){
 return p.chosen?listTags([actions[p.chosen.action]],'check'):d==='opportunity'?status(p):'';
}
function optionDetails(id){
 const p=domainOptions().find(x=>x.ref===id);if(!p)return;
 popup('후보 살펴보기',`<small>${domains[d]}${p.example?' · 예시':''}</small><h2>${e(p.title)} ${choiceBadge(p)}</h2>${stats(p,true)}${totalPrice(p)}${explainExtra(p)}<p>${e(basis(p))}</p>
 <div class="tags">${listTags(p.tags)}</div>${rationale(p)}${evidence(p.matches)}
 <div class="buttons">${p.chosen?b('record','결정 수정','primary',p.ref):b('record','이걸로 선택','primary',p.ref,'check','data-go="1"')+b('record','보류 또는 건너뛰기','flat',p.ref)}</div>${p.example?'':`<div class="buttons">${b('edit','후보 수정','flat mint',p.ref)}${b('remove','삭제','flat danger',p.ref)}</div>`}`);
}
function library(){
 const opp=d==='opportunity',a=rank();
 const sorted=sortIndex<0?a.ranked:byMetric(a.ranked,sortIndex);
 const cards=xs=>xs.map(x=>`<button class="item" data-act="${opp?'details':'optionDetails'}" data-id="${x.ref}">${row(`<b>${e(x.title)} ${x.example?'<small>예시</small>':''}</b>`,choiceBadge(x)||icon('more'))}${stats(x,true)}${totalPrice(x)}${explainExtra(x)}<small>${e(x.tags.join(' · '))}</small>${!x.usable?'<small>'+e(x.reason)+'</small>':''}${evidence(x.matches)}</button>`).join('');
 return `<div class="grid"><div class="stack"><section class="panel shelf">${row(heading(domains[d]+' 비교'),b('add','후보 추가','','','plus'))}
 ${focusBar()}<div class="sorts">${[['추천순',-1],...(opp?[['총 소요 시간 짧은 순',4]]:[]),[labels[d][0]+' 짧은 순',0],[labels[d][1]+' 낮은 순',1],...(d==='shopping'?[['1년 비용 낮은 순',3]]:[])].map(([t,i])=>b('sort',t,'flat',i,'',`aria-pressed="${sortIndex===i}"`)).join('')}</div>
 <p>${sortIndex<0?(a.ties.length>1?'추천 점수가 같은 후보는 이름순이에요.':'홈과 같은 추천 순서예요. 후보를 눌러 이유를 확인하세요.'):'보기 순서만 바뀌어요. 미확인은 마지막에 표시해요.'}</p>
 ${cards(sorted)||'<p>미결 후보가 없어요.</p>'}
 ${a.done.length?'<h3>결정한 후보</h3>'+cards(a.done):''}
 ${a.held.length?'<h3>보류·건너뛰기·조건 확인</h3><p>후보를 열어 결정을 수정하거나 기록을 삭제할 수 있어요.</p>'+cards(a.held):''}</section>
 ${opp?`<details><summary>기회 이름과 상태로 검색</summary>${inbox(a)}</details>`:''}</div><aside>${feed()}${learned()}${opp?b('settings','추천 조정','','','filter'):''}</aside></div>`;
}


function historyPage(){
 const rows=inDomain('choice');
 return `<div class="grid"><section class="panel">${row(heading(domains[d]+' · '+rows.length+'건'),b('record','선택 기록','primary','','plus'))}<p>${state} · 저장한 결정만 집계합니다.</p>
 ${rows.map(x=>`<article class="record">${row(`<b>${e(x.title)}</b>${listTags([actions[x.action]])}`,b('record','수정','flat mint',x.ref))}<small>${new Date(x.changed).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})} · ${e(x.context)}</small>${x.focus?'<p>중요한 수치 · '+e(x.focus)+'</p>':''}${x.rating?'<p>사용 후 평가 · '+(x.rating===1?'만족':'아쉬움')+'</p>':''}<p>${e(x.reason)}</p><div class="tags">${listTags(x.up.map(t=>'선호 · '+t),'fav')}${listTags(x.down.map(t=>'기피 · '+t),'avoid')}</div></article>`).join('')||'<p class="empty">결정을 저장하면 여기에 표시됩니다.</p>'}</section><aside>${learned()}${feed()}</aside></div>`;
}
function formLabel(name,title,value='',attrs=''){
 return `<label>${title}<input name="${name}" value="${e(value)}" ${attrs}></label>`;
}
const submit=t=>`<button class="primary" type="submit">${t}</button>`;
const short=p=>p?.title||'추천 보류';

function prefs(){
 popup('기회 추천 조정',`<form id="prefs"><p>그대로 두면 마감일과 준비 상태, 선택 이력으로 추천해요.</p>
 <label>우선 목표<select name="goal">${opt({...goals,smart:'자동 추천'},c.goal)}</select></label>
 <details><summary>참여 조건과 일정</summary>
 ${formLabel('day','판단 기준일',c.day,'type="date" min="2000-01-01" max="2100-12-31" required')}
 ${Object.entries({story:'경험 공유 글 포함',noLive:'실시간 영어 발표 필수인 기회 제외'}).map(([k,t])=>`<label class="task">${t}<input name="${k}" type="checkbox" ${c[k]?'checked':''}></label>`).join('')}
 </details>
 <div class="buttons">${submit('추천에 적용')}${b('defaults','자동 추천으로 복원','flat')}</div></form>`);
}
function details(id){
 const p=getPlan(id),obj=score(),other=obj.ranked.find(x=>x.ref!==id);
 popup('판단 근거',`${row(heading(p.title),status(p))}<p>${e(p.date||'일정 미확인')} · ${e(p.source)}</p>
 ${stats(p,true)}${explainExtra(p)}${rationale(p)}<p>${e(basis(p))}</p>${workBreakdown(p)}
 <h3>판단에 반영한 내용</h3><p>${e(p.reason)} ${p.stage==='review'?'지금은 공개 자료만 검토할 수 있어요.':''}</p>
 <div class="tags">${listTags(p.tags)}</div>${p.matches.length?evidence(p.matches):'<p>직접 일치하는 선호 태그가 없어요.</p>'}
 ${other?`<div class="note">다른 후보 · ${e(other.title)}<br>${e(brief(other))}<br>${e(other.stage==='review'?other.ask:other.reason)}</div>`:''}
 <details><summary>출처와 확인할 사항</summary><p>${e(p.fact)}</p><p>${e(p.ask)}</p><p>${e(p.shift)}</p>${p.url?`<a href="${e(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer">원문 열기</a>`:''}</details>
 <div class="buttons">${b('studio',p.status==='ready'?'초안 보기':'메모 보기','primary',id)}${b('record','결정 기록','',id)}${b('settings','추천 조정','flat')}</div>
 <div class="buttons">${p.usable?b('pin',pinned===id?'고정 해제':'첫 화면에 고정','flat mint',id):''}${p.kind==='option'?b('edit','후보 수정','flat mint',id)+b('remove','삭제','flat danger',id):''}</div>`);
}
function amounts(v){
 const values=metricValues({...v,domain:d});
 return `<h3>예상 시간과 비용</h3><small>아는 항목만 입력하세요. 무료일 때만 0원을 입력해요.</small><div class="estimateInputs">${labels[d].map((k,i)=>formLabel('metric'+i,k+' ('+units(d)[i]+')',values[i]??'',`type="number" placeholder="미확인" min="${d==='opportunity'&&i===0?1:0}" max="${d==='opportunity'&&i===0?525600:9999999999999}"`)).join('')}</div>`;
}

function customInput(voting){
 return `<div class="addFactor"><input id="customFactor" aria-label="직접 입력할 요소" placeholder="내 기준 직접 입력 · 최대 24자" maxlength="24" autocomplete="off">${voting?b('customUp','선호')+b('customDown','기피'):b('customTag','추가')}</div><small id="factorHelp" role="status">직접 쓴 기준과 메모는 요청문에 포함되지 않아요.</small>`;
}
function checkTag(t,on=false){
 return `<label class="checkTag"><input type="checkbox" name="tag" value="${e(t)}" ${on?'checked':''}>${e(t)}</label>`;
}
function voteRow(t,old){
 return row(`<span>${e(t)}</span>`,`<div class="buttons">${['up','down'].map((side,i)=>b('vote',i?'기피':'선호',side,t,'',`aria-label="${e(t)} ${i?'기피':'선호'}" aria-pressed="${!!old?.[side].includes(t)}"`)).join('')}</div>`);
}
function customAdd(act){
 const field=$('#customFactor'),msg=$('#factorHelp'),t=field.value.trim().replace(/ +/g,' ');
 if(!clean(d,[t],true).length){msg.textContent='이 분야에서 쓸 수 있는 짧은 단어로 입력해 주세요.';field.focus();return}
 if(act==='customTag'){
  const box=[...modal.querySelectorAll('[name=tag]')].find(el=>el.value===t);
  if(box)box.checked=true;
  else $('#tagOptions').insertAdjacentHTML('afterbegin',checkTag(t,true));
 }else{
  const side=act==='customUp'?'up':'down';
  const button=[...modal.querySelectorAll('.votes .'+side)].find(el=>el.dataset.id===t);
  if(button){
   if(button.getAttribute('aria-pressed')!=='true')button.click();
   $('.votes').prepend(button.closest('.row'));
  }else $('.votes').insertAdjacentHTML('afterbegin',voteRow(t,{up:side==='up'?[t]:[],down:side==='down'?[t]:[]}));
  $('.votes').scrollTop=0;
 }
 msg.textContent=t+' · '+({customUp:'선호',customDown:'기피',customTag:'후보 요소'})[act]+'에 추가했어요. 저장하면 반영돼요.';
 field.value='';
}
function candidate(v={}){
 const is=d==='opportunity';
 popup(v.kind==='option'?'후보 수정':'후보 추가',`<form id="option" data-ref="${v.kind==='option'?v.ref:'custom-'+(v.ref||nextId())}">${formLabel('title',is?'기회 이름':'비교할 후보',v.title,'required maxlength="90"')}
 ${amounts(v)}
 ${formLabel('extra',extraFields[d][0]+(extraFields[d][1]?' ('+extraFields[d][1]+')':''),v.extra??'',extraFields[d][1]?'type="number" placeholder="선택" min="0" max="'+(d==='career'?7:99999999)+'"':'maxlength="70" placeholder="선택"')}
 ${is?`<div class="pair">${formLabel('date','마감일',v.date,'type="date" min="2000-01-01" max="2100-12-31"')}
 <label>참가 조건<select name="stage">${opt({check:'미확인',ok:'자격·기한 확인',applied:'이미 신청',ineligible:'자격 미달'},v.stage)}</select></label></div>
 <label>준비할 내용<textarea name="fact" maxlength="500">${e(v.fact||v.summary)}</textarea></label>
 <details><summary>출처와 목표 추가</summary><div class="pair">${formLabel('source','기관 또는 출처',v.source,'maxlength="60"')}${formLabel('project','관련 프로젝트',v.project,'maxlength="60"')}
 ${formLabel('track','트랙',v.track,'maxlength="40"')}${formLabel('edition','회차',v.edition,'maxlength="40"')}</div>
 <label>목표<select name="goal">${opt({other:'미정',...Object.fromEntries(Object.entries(goals).slice(1))},v.goal||'other')}</select></label>
 ${formLabel('url','원문 주소',v.url,'type="url" placeholder="https://" maxlength="500"')}</details>`:''}
 <h3>후보의 특징</h3><div class="tags" id="tagOptions">${factorsFor(d,log).map(t=>checkTag(t,v.tags?.includes(t))).join('')}</div>${customInput(false)}
 ${submit('후보 저장')}</form>`,is);
}
function record(id,preselect=false){
 const old=inDomain('choice').find(x=>x.ref===id),p=d==='opportunity'?getPlan(id):domainOptions().find(x=>x.ref===id);
 const tags=[...new Set([...(p?.tags||[]),...(old?.up||[]),...(old?.down||[]),...factorsFor(d,log)])];
 const first=Math.min(p?.tags.length||3,4);
 popup(old?'내 선택 수정':'결정 기록',`<form id="choice" data-ref="${id||nextId()}">
 ${p?`<h2>${e(p.title)}</h2><input type="hidden" name="title" value="${e(p.title)}"><small>${p.example?'예시 · ':''}${e(brief(p))}</small>`:formLabel('title','무엇을 결정했나요?',old?.title,'required maxlength="90"')}
 <div class="tags">${Object.entries(actions).map(([k,t])=>`<label class="checkTag"><input type="radio" name="action" value="${k}" ${(preselect?'go':old?.action)===k?'checked':''} required>${t}</label>`).join('')}</div>
 <h3>어떤 점이 중요했나요? <small>선택 사항</small></h3>
 <small>선호·기피를 고르면 다음 ${domains[d]} 추천에 반영해요.</small>
 <div class="votes">${tags.slice(0,first).map(t=>voteRow(t,old)).join('')}</div>
 <label>중요한 수치<select name="focus">${opt(Object.fromEntries([['','선택 안 함'],...profiles[d].focus.map(t=>[t,t+(t==='연봉'?' 높을수록':t===labels[d][0]||['총 소요 시간','참여 시간','완료까지'].includes(t)?' 짧을수록':' 낮을수록')])]),old?.focus||'')}</select></label>
 ${old?`<label class="rating" ${preselect||old.action==='go'?'':'hidden'}>사용 후 평가<select name="rating">${opt({'0':'아직 평가하지 않음','1':'만족','-1':'아쉬움'},String(old.rating||0))}</select></label>`:''}
 <details><summary>다른 기준과 메모 추가</summary><div class="votes">${tags.slice(first).map(t=>voteRow(t,old)).join('')}</div>${customInput(true)}
 <label>나만 볼 메모<textarea name="reason" maxlength="290">${e(old?.reason)}</textarea></label></details>
 <small>이 탭에만 저장돼요. 새로고침하면 지워져요.</small>
 <div class="buttons">${submit('선택 저장')}${old?b('forget','기록 삭제','flat danger',id):''}</div></form>`);
}

function saved(x,prior){
 const pre=aggregate(d,prior,true),post=aggregate(d,log,true);
 const old=prior.find(r=>r.kind==='choice'&&r.domain===d&&r.ref===x.ref);
 const active=!!(x.up.length||x.down.length||x.focus||x.rating);
 const delta=[...new Set([...x.up,...x.down,...old?.up||[],...old?.down||[]])].map(t=>{
  const show=(a,k)=>a.factors.find(f=>f.factor===t)?.[k]||0;
  return row(`<span>${e(t)}</span>`,`<small>선호 ${show(pre,'prefer')} → ${show(post,'prefer')} · 기피 ${show(pre,'avoid')} → ${show(post,'avoid')}</small>`);
 }).join('');
 const after=rank();
 // Compare the same remaining pool on both sides, keeping the chosen item out.
 const base=prior.filter(r=>r.kind!=='choice'||r.ref!==x.ref||r.domain!==d);
 const before=old?rank(d,prior):rank(d,[...base,{...x,up:[],down:[],focus:'',rating:0}]);
 const place=(result,p)=>result.ties.includes(p)?1:result.ranked.indexOf(p)+1;
 const changes=after.ranked.map(p=>({p,from:place(before,before.ranked.find(z=>z.ref===p.ref)),to:place(after,p)})).filter(v=>v.from&&v.from!==v.to);
 const showRanks=changes.length?changes.map(v=>row(e(v.p.title),`<strong>${v.from}위 → ${v.to}위</strong>`)).join(''):after.ranked.length?'남은 후보의 순서는 그대로예요.':'다음에 이 분야의 후보를 추가하면 비교할 수 있어요.';
 const message=active?'이 기준을 다음 '+domains[d]+' 추천에 반영했어요.':old?'이 기록의 선호 기준을 비웠어요.':'결정만 저장했어요. 이유를 추가하면 다음 추천에 반영해요.';
 popup('선택을 저장했어요',`<div class="eyebrow">${icon('check')}${domains[d]} · ${actions[x.action]}</div><h2>${e(x.title)}</h2>
 <p>${message}</p><div class="changes">${delta}${x.focus?row('중요한 수치',e(x.focus)):''}${x.rating?row('사용 후 평가',x.rating>0?'만족':'아쉬움'):''}</div>
 <h3>남은 후보 순위 변화</h3><div class="changes">${showRanks}</div>
 ${after.best?`<p>다음 후보 · <strong>${e(after.best.title)}</strong><br>${e(rankWhy(after.best,after.ranked)[0])}</p>`:''}
 <div class="buttons">${b('page','추천 다시 보기','primary','home')}${active?'':b('record','이유 추가','',x.ref)}${page==='write'?b('close','작업 이어가기'):b('page','선택 이력 보기','','history')}</div>`);
}
function dotDialog(){
 const s=rank();
 const items=[...s.ranked,...s.done];
 const requestMode=items.length?'compare':'find';
 popup('닷에게 물어보기',`<p>요청문을 확인하고 복사한 뒤 닷에 직접 붙여 넣으세요. 자동 전송되지 않아요.</p>
 <div class="tags">${[['compare','현재 후보 비교'],['find','새 후보 찾기']].map(([value,label])=>`<label class="checkTag"><input type="radio" name="request" value="${value}" ${requestMode===value?'checked':''}>${label}</label>`).join('')}</div>
 <div id="shareList">${items.map(x=>`<label class="task"><input type="checkbox" name="share" value="${e(x.ref)}" ${x.example&&!x.chosen?'checked':''}><span>${e(x.title)}</span><small>${x.example?'예시':'직접 입력'}</small></label>`).join('')}</div>
 <label class="task"><input type="checkbox" id="shareFactors" checked>기본 선호 집계와 우선 기준 포함</label>
 <small>선택한 후보의 이름·수치와 마감일을 포함해요. 메모, 직접 쓴 기준, 출처는 제외해요.</small>
 <pre id="guide"></pre>${b('copyGuide','요청문 복사','primary')}`);
 updateDot();
}
function updateDot(){
 const all=rank().ordered,mode=$('input[name=request]:checked').value;
 $('#shareList').hidden=mode==='find';
 const selected=mode==='find'?[]:[...modal.querySelectorAll('[name=share]:checked')].map(el=>all.find(p=>p.ref===el.value)).filter(Boolean);
 const include=$('#shareFactors').checked,disabled=mode==='compare'&&!selected.length;
 $('#guide').textContent=disabled?'비교할 후보를 선택해 주세요.':dotPrompt(d,selected,log,include,mode,include?priorities[d]:'');
 $('[data-act=copyGuide]').disabled=disabled;$('#error').textContent='';
}
function compare(){
 const opp=d==='opportunity',opts={...c,goal:game.goal};
 const candidates=rank().ranked;
 const list=opp?items().filter(p=>!inDomain('choice').some(x=>x.ref===p.ref)):candidates;
 const s=bestOrder(d,list,opts,log,'',priorities[d]);
 const costKey=d==='shopping'&&!s.ranked.some(x=>x.purchaseOnly)?3:1;
 const base=opp?s.ranked.slice().sort((a,b)=>a.date.localeCompare(b.date))[0]:byMetric(s.ranked.filter(x=>metric(x,costKey)!=null),costKey)[0];
 const pick=s.all.find(x=>x.ref===answer?.ref);
 const box=(label,item,reason)=>`<div class="box"><small>${label}</small><h3>${e(item?.title||'보류')}</h3><p>${e(reason)}</p></div>`;
 const value=pick?brief(pick):'선택하지 않았어요.';
 return `<section class="panel"><div class="eyebrow">${icon('compare')} ${domains[d]} · 선택 실험</div><h2 class="gamehead">지금 하나만 고른다면?</h2><p>현재 후보에서 하나를 골라 트윈의 판단과 비교해 보세요. 연습 결과는 저장하지 않아요.</p>
 ${opp?`<div><label>목표<select id="gg">${opt(goals,game.goal)}</select></label></div>`:''}
 <div class="three">${s.all.map(p=>`<button data-act="pick" data-id="${p.ref}" aria-pressed="${pick?.ref===p.ref}">${icon(areaIcons[d])}<b>${e(p.title)}</b><small>${e(brief(p))}</small>${!p.usable?'<span class="warn">'+e(p.reason)+'</span>':''}</button>`).join('')}</div>
 ${!s.all.length?'<p>먼저 새 후보를 추가하세요.</p>':answer?`<div class="three">${box('나',pick,value)}${box(opp?'마감 우선':d==='shopping'&&costKey===1?'구매가 우선':'비용 우선',base,base?brief(base)+(costKey===3?' · 1년 '+fmtAmount(annual(base),'원'):''):'비교할 후보가 없어요.')}${box('트윈 기준',s.best,s.best?rankWhy(s.best,s.ranked).join(' '):s.ties.length?'동점이에요.':'조건을 확인하세요.')}</div>${b('retry','다시 선택')}`:b('pick','모두 보류','','none')}
 ${b('page','추천으로 돌아가기','flat mint','home')} </section>`;
}


function newDraft(p){
 if(!p.usable)return `${p.title} · 확인 메모\n\n${p.reason}\n\n다음 단계\n${p.ask}`;
 if(p.ref==='dot'){
 const flip='준비에 약 '+timeText(p)+'이 걸릴 것으로 예상해요.';
 return ['비슷한 선택을 할 때마다 AI에게 내 취향을 처음부터 설명한 적 있나요?','저는 닷과 함께 다음 선택을 돕는 ‘닮다’를 만들었어요. 제가 고른 이유를 기록하면 다음에는 무엇을 먼저 검토할지 달라져요.',`이번에는 ‘${p.format}’ 구성을 골랐어요. ${flip}`,'쇼핑에서 중요하게 본 AS 조건은 여행을 고를 땐 따라오지 않아요. 여행에서는 이동 시간이나 동행자의 취향을 따로 기록할 수 있거든요.','지금 읽고 계신 글의 초안도 이 화면에서 나왔어요. 여러분이라면 어떤 결정을 닷과 함께 내리고 싶으세요?'].join('\n\n');
 }
 return [p.title+' · '+p.format,p.fact,p.tasks.map(([t,m],i)=>`${i+1}. ${t} (${fmtAmount(m,'분')})`).join('\n'),p.stage==='review'?p.why:`${p.project}에서 공개 가능한 결과와 검증 방법을 정리합니다.`,'확인할 사항\n'+p.ask,p.url].filter(Boolean).join('\n\n');
}
const fresh=(p,settings=c)=>({plan:structuredClone(p),settings:{...settings},completed:p.tasks.filter(([t])=>checks[p.ref+t]).map(([t])=>t),key:JSON.stringify([settings,p.status,p.format,p.title,p.fact,p.estimates,p.tasks,p.date]),body:newDraft(p),desc:p.format+' · 예상 '+timeText(p)});
function desk(){
 const target=current(),id=target.ref,x=drafts[id]??={...fresh(target),history:[]};
 const p=x.plan;
 const formats=id==='dot'&&target.usable?Object.entries(media).map(([key,name])=>{
  const candidate=plan(samples[0],{...c,medium:key});
  return [key,name+' · 예상 '+timeText(candidate)];
 }):null;
 return `<div class="grid"><section class="panel">${row(heading(p.status==='ready'?'준비한 초안':'검토 메모','write'),status(p))}
 <p>내용을 확인한 뒤 진행 여부를 남겨 주세요. 외부에는 게시되지 않아요.</p>${stats(p,true)}
 <label>작업할 기회<select id="studio">${opt(Object.fromEntries(items().map(x=>[x.ref,x.title])),id)}</select></label>
 ${formats?`<label>만들 콘텐츠<select id="medium">${opt(Object.fromEntries(formats),x.settings.medium)}</select></label>`:''}
 ${fresh(target).key!==x.key?`<div class="note">이전 글과 계획을 함께 보존했어요. 새 조건을 적용하려면 초안을 비교하세요. ${b('rewrite','새 초안 비교','flat mint')}</div>`:''}
 ${row('<b>본문</b>',`<div class="buttons">${x.history.length?b('versions','이전 버전','flat'):''}${b('rewrite','다시 작성','flat')}</div>`)}
 <textarea id="draft" aria-label="초안 편집" rows="8" maxlength="20000">${e(x.body)}</textarea>
 ${row('<small>규칙 기반 서식 · 이 탭에서만 유지</small>',`<small id="chars">${[...x.body].length}자</small>`)}
 <div class="buttons">${b('record',target.chosen?'결정 수정':'결정 기록','primary',id,'check')}${b('copy','본문 복사','','','copy')}${b('save','TXT 저장','flat','','save')}</div><p>직접 편집한 글은 탭을 닫기 전에 저장하세요.</p></section>
 <aside><div id="schedule">${schedule(p)}</div><section class="panel">${row(heading('최종 확인'),b('details','근거 보기','flat mint',id))}<p>${e(p.ask)}</p><small>${e(basis(p))}</small></section></aside></div>`;
}

function foot(){
 $('footer').innerHTML=`<small>${icon('lock')} ${state} · 초안은 직접 저장</small>${b('info','데이터 및 이용 안내','flat')}`;
}

function render(){
 $('nav').innerHTML=Object.entries(pages).filter(([k])=>k!=='compare').map(([k,t])=>b('page',t,'',k,k,k===page?'aria-current="page"':'')).join('');
 $('#util').innerHTML=dotInfo();
 const multi=page==='library'||page==='history';
 const title=page==='home'?'':row(`<h1>${pages[page]}</h1>`,`<div class="buttons">${page==='compare'?'<small>체험용 예시</small>':page==='write'?b('settings','추천 조정','flat','','filter'):b('helpDot','닷에게 물어보기','flat','','spark')}</div>`,'heading');
 main.className=page==='home'?'wrap landing':'wrap';
 main.innerHTML=title+(multi?groupBar():'')+({home,write:desk,compare,history:historyPage,library})[page]();
 if(page==='home')revealBar();
 foot();document.title='닮다 DALM · '+pages[page];
}



// Store only navigation metadata in browser history. Inputs live in this document.
const route=()=>({twin:3,d,page,sortIndex,rotated,studio});
function remember(replace=false){
 const state=route();
 if(history.state?.twin===3&&JSON.stringify(history.state)===JSON.stringify(state))return;
 if(history.state?.dialog)replace=true;
 history[replace?'replaceState':'pushState'](state,'');
}
function go(k,order=-1){
 modal.close();
 const wasSame=k===page&&history.state?.dialog;
 if(k==='write'&&d!=='opportunity')d='opportunity';
 if(k==='compare'){answer=null;game={goal:c.goal}}
 page=k;sortIndex=order;
 if(k==='home'&&!rank().ranked.some(p=>p.ref===rotated))rotated='';
 if(wasSame)finishPopup();else remember();render();main.focus({preventScroll:true});scrollTo(0,0);
}
addEventListener('popstate',ev=>{
 modal.close();
 const s=ev.state;
 if(s?.twin!==3||!Object.hasOwn(domains,s.d)||!Object.hasOwn(pages,s.page))return;
 d=s.d;page=s.page;sortIndex=s.sortIndex;rotated=s.rotated;studio=s.studio;
 if(page==='write'&&!getPlan(studio)){page='library';remember(true)}
 answer=null;render();
});
// A dialog gets a temporary guard on the current view, including on first visit.
function guardModal(){
 if(history.state?.twin===3&&!history.state.dialog)history.pushState({...route(),dialog:true},'');
}
function finishPopup(){
 if(history.state?.dialog&&history.state.page===page&&history.state.d===d){
  closePopup();
 }else{modal.close();remember(true)}
}
function closePopup(){
 if(history.state?.dialog){modal.close();history.back()}else modal.close();
}
modal.addEventListener('cancel',ev=>{ev.preventDefault();closePopup()});
function setC(n){
 previous={c,pinned,plan:short(score().best),msg:'추천 조정'};
 c=n;pinned=rotated='';if(page==='library')go('home');else {finishPopup();render()}
}
function previewDraft(p,settings){
 const next=fresh(p,settings);
 popup('초안 비교',`<div class="pair"><div><h3>현재 글</h3><pre>${e(drafts[p.ref].desc)}<br>${e(drafts[p.ref].body)}</pre></div><div><h3>새 초안</h3><pre>${e(next.desc)}<br>${e(next.body)}</pre></div></div><div class="buttons">${b('close','현재 글 유지')}${b('replace','새 초안 사용','primary',settings.medium)}</div>`,true);
}
function revise(version){
 const p=current(),a=drafts[p.ref];
 a.history.push({key:a.key,body:a.body,desc:a.desc,plan:a.plan,settings:a.settings,completed:a.completed});
 Object.assign(a,version);finishPopup();render();
}
function versionText(dr){
 const x=dr.plan;
 return [x.title+' · '+dr.desc,dr.body,dr.settings.day+' · '+brief(x),x.usable&&x.cost!=null?x.tasks.map(([t,m])=>(dr.completed.includes(t)?'[완료] ':'[ ] ')+t+' · '+fmtAmount(m,'분')).join('\n'):x.cost==null?'예상 시간 미확인':x.reason,x.ask,x.url||x.source].join('\n\n');
}
function restoreDraft(index){
 const id=current().ref,dr=drafts[id],version=dr.history.splice(index,1)[0];
 if(!version)return;
 c={...version.settings};
 for(const [t] of version.plan.tasks)checks[id+t]=version.completed.includes(t);
 revise(version);
}


async function copyText(t){
 try{await navigator.clipboard.writeText(t);if(modal.open)$('#error').textContent='복사 완료';else notice('복사했어요.')}
 catch{if($('#tourDraft'))$('#tourDraft').select();else if($('#guide'))window.getSelection().selectAllChildren($('#guide'));else if($('#draft'))$('#draft').select();err('직접 선택해서 복사하세요.')}
}
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('button[data-act]');if(!el)return;
 const {act,id}=el.dataset;activeNav=true;
 switch(act){
 case 'page':if(id==='write'&&page!=='write')studio=score().best?.ref||studio;go(id);break;
 case 'domain':showIntro=false;d=id;previous=null;rotated='';sortIndex=-1;remember();render();if(page==='home')scrollTo(0,0);break;
 case 'preview':browse(0,id);break;
 case 'prevCard':browse(-1);break;
 case 'nextCard':browse(1);break;
 case 'sort':sortIndex=Number(id);remember(true);render();break;
 case 'optionDetails':optionDetails(id);break;

 case 'annual':go('library',3);break;
 case 'resetDemo':location.reload();break;
 case 'close':closePopup();break;

 case 'settings':prefs();break;
 case 'defaults':setC(automatic(todayKST()));break;
 case 'undo':c=previous.c;pinned=previous.pinned;previous=null;render();break;
 case 'add':candidate();break;
 case 'edit':candidate(inDomain('option').find(x=>x.ref===id));break;
 case 'pin':rotated='';pinned=pinned===id?'':id;previous=null;go('home');break;
 case 'details':details(id);break;
 case 'filter':filter=id;$('#rows').innerHTML=rows();for(const k of document.querySelectorAll('[data-act=filter]'))k.setAttribute('aria-pressed',String(k.dataset.id===id));break;
 case 'search':search='';$('#rows').innerHTML=rows();$('#searchbox').hidden=!$('#searchbox').hidden;$('#search').value='';$('#search').focus();break;
 case 'record':record(id,el.dataset.go==='1');break;
 case 'customUp':case 'customDown':case 'customTag':customAdd(act);break;
 case 'vote':{
 const next=el.getAttribute('aria-pressed')!=='true';
 for(const other of el.parentElement.children)other.setAttribute('aria-pressed',String(other===el&&next));break;
 }
 case 'remove':case 'forget':{
 const kind=act==='forget'?'choice':'option';
 const old=log.find(x=>x.ref===id&&x.kind===kind&&x.domain===d);
 if(old)popup('기록 삭제',`<p>${e(old.title)} · 이 ${kind==='choice'?'결정과 추천 반영':'후보'}만 삭제합니다.</p><div class="buttons">${b('close','취소')}${b('delete','삭제','danger',id,'',`data-kind="${kind}"`)}</div>`);break;
 }
 case 'delete':await sync({op:'remove',domain:d,kind:el.dataset.kind,ref:id});break;
 case 'sync':if(modal.open)modal.close();await sync();if(loaded)notice('선택 기준을 반영했어요.');break;
 case 'studio':studio=id;go('write');break;
 case 'copy':await copyText($('#draft').value);break;
 case 'save':{
 const x=current(),dr=drafts[x.ref],a=document.createElement('a');
 const text=versionText(dr);
 a.download='DALM_'+dr.settings.day+'.txt';a.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);break;
 }
 case 'rewrite':previewDraft(current(),c);break;
 case 'replace':c={...c,medium:id};revise(fresh(current()));break;
 case 'versions':popup('이전 버전',drafts[current().ref].history.map((x,i)=>`<details><summary>${e(x.desc)} · ${i+1}번째 버전</summary><pre>${e(x.body)}</pre>${b('restore','글과 계획 복원','',i)}</details>`).join(''));break;
 case 'restore':restoreDraft(+id);break;
 case 'pick':answer={ref:id};render();break;
 case 'retry':answer=null;render();break;
 case 'intro':showIntro=true;render();scrollTo(0,0);break;
 case 'browseAll':showIntro=false;render();main.focus({preventScroll:true});scrollTo(0,0);break;
 case 'making':making(id);break;
 case 'tour':tour();break;
 case 'switchResult':changeProfile(id);scoutStart();break;
 case 'persona':changeProfile(id);tour();break;
 case 'runTour':scoutStart();break;
 case 'reflect':reflection(id);break;
 case 'returnTour':results();break;
 case 'resetTour':delete journeys[persona];changeProfile(persona);tour();break;
 case 'assign':case 'reject':{
   const x=findNow().ranked.find(item=>item.key===id);
   if(x)(act==='assign'?assignment:rejectOffer)(x);
   break;
 }
 case 'learn':{
   const [key,why]=id.split(':'),before=findNow().ranked;
   if(before.some(x=>x.key===key)&&(scout.preference?Object.hasOwn(feedback,why)&&(scout.project||why!=='reuse'):why==='')){
    journey().previous=before.map(({key,title})=>({key,title}));
    journey().skips.push({key,why});results();
   }
   break;
 }
 case 'copyTour':await copyText($('#tourDraft').value);break;
 case 'setupScout':scoutDialog();break;
 case 'editMock':setupMock();break;
 case 'disconnectMock':disconnectMock();break;
 case 'approveMock':
   setScopes({project:$('#grant-project').checked,preference:$('#grant-preference').checked,history:$('#grant-history').checked});
   scoutDialog();break;
 case 'sampleScout':$('#scoutContext').value='[가상 예시] 닷과 만든 트윈 체험판이 있어요. 오늘 1시간 가능하고 본체 코드는 비공개예요.';updateScout(true);break;
 case 'liveCompare':contestCompare(id,'results');break;
 case 'demoGoal':contestCompare(id,'settings');break;
 case 'scoutDemo':contestCompare(scout.goal,'settings');break;
 case 'contests':contestCompare(id);break;
 case 'helpDot':dotDialog();break;
 case 'copyGuide':await copyText($('#guide').innerText);break;
 case 'info':popup('닮다 체험판',`<h3>1. 추천을 확인하세요</h3><p>일반 비교 후보는 가상 예시예요. 60초 체험에서는 닷생자랑만 실제 공고이고, 실제 공고 비교 화면에는 종료된 정부 사례도 있어요. 직접 추가하면 해당 분야의 예시 대신 내 후보를 비교해요. 기회·지원에서는 예시도 함께 표시해요.</p><h3>2. 결정하고 바뀐 순위를 보세요</h3><p>시간·비용과 분야별 특징을 함께 봐요. 선호·기피와 중요한 수치를 남기면 같은 분야의 다음 추천에 반영해요. 최근 기록에 더 큰 비중을 주며, 선택 이력에서 만족도를 추가하거나 기록을 고칠 수 있어요.</p><h3>3. 닷에게 물어보세요</h3><p>이 체험판은 개인 계정과 연결되지 않아요. 요청문을 복사해서 직접 전달하세요. 입력은 현재 페이지에서만 유지돼요. 새로고침하거나 페이지를 떠나면 지워져요. 개인정보는 입력하지 마세요.</p><div class="buttons">${b('helpDot','요청문 만들기','primary')}${b('resetDemo','기록 지우고 다시 시작','flat danger')}</div>`);break;

 }
});
document.addEventListener('submit',async ev=>{
 ev.preventDefault();const f=ev.target,fd=new FormData(f),v=Object.fromEntries(fd);
 if(f.id==='prefs')return setC({medium:c.medium,day:v.day,goal:v.goal,noLive:!!v.noLive,story:!!v.story});
 if($('#customFactor')?.value.trim()){err('입력한 요소를 먼저 추가하거나 지워 주세요.');$('#customFactor').focus();return}
 const x={domain:d,ref:f.dataset.ref,title:v.title.trim(),kind:f.id,op:'save'};
 if(!x.title)return err('제목을 입력하세요.');
 if(f.id==='option'){
  x.extra=v.extra.trim()?(extraFields[d][1]?Number(v.extra):v.extra.trim()):null;
  x.estimates=[0,1,2].map(i=>v['metric'+i]?Number(v['metric'+i]):null);
  x.tags=clean(d,fd.getAll('tag'),true);
  if(d==='opportunity'){
   if(v.url&&!safeUrl(v.url))return err('로그인 정보가 없는 https 주소를 사용하세요.');
   Object.assign(x,{source:v.source.trim()||'직접 입력',project:v.project.trim()||'개인',date:v.date,cost:x.estimates[0],goal:v.goal,stage:v.stage,track:v.track.trim(),edition:v.edition.trim(),url:v.url.trim(),fact:v.fact.trim()});
   if(x.stage==='ok'&&!x.date)return err('자격과 기한을 확인했다면 마감일을 입력해 주세요.');
   if(items().some(a=>a.ref!==x.ref&&sameItem(x,a)))return err('같은 기관·주소·트랙·회차가 이미 있습니다.');
  }else if(x.extra===null&&!x.tags.length&&x.estimates.every(n=>n==null))return err('예상 시간, 비용, 특징 중 하나를 입력해 주세요.');
  filter='all';search='';
 }else{
  const get=side=>[...f.querySelectorAll('.'+side+'[aria-pressed=true]')].map(n=>n.dataset.id);
  const target=rank().all.find(p=>p.ref===x.ref);
  const last=inDomain('choice').find(r=>r.ref===x.ref);
  Object.assign(x,{focus:v.focus||'',features:target?.tags||last?.features||[],rating:v.action==='go'?Number(v.rating||0):0,up:get('up'),down:get('down'),action:v.action,reason:v.reason.trim(),context:inDomain('choice').find(r=>r.ref===x.ref)?.context||(d==='opportunity'?(getPlan(x.ref)?brief(getPlan(x.ref)):goals[c.goal]):(domainOptions().find(p=>p.ref===x.ref)?.example?'비교 예시 · ':'')+domains[d]+' 선택')});

 }
 await sync(x);
});

document.addEventListener('input',ev=>{
 const a=ev.target;
 if(a.closest('#scoutFields'))updateScout(true);
 if(a.id==='search'){search=a.value;$('#rows').innerHTML=rows()}
 if(a.id==='draft'){drafts[current().ref].body=a.value;$('#chars').textContent=[...a.value].length+'자'}
});
document.addEventListener('change',ev=>{
 const a=ev.target;
 if(a.name==='action'&&$('.rating'))$('.rating').hidden=a.value!=='go';
 if(a.matches('[name=request],[name=share],#shareFactors'))return updateDot();
 if(a.id==='priority'){priorities[d]=a.value;rotated='';sortIndex=-1;remember(true);render();$('#priority')?.focus({preventScroll:true});return}
 if(a.id==='goal')setC({...c,goal:a.value});
 if(a.id==='medium'){
  const settings={...c,medium:a.value};
  a.value=drafts.dot.settings.medium;
  previewDraft(rank('opportunity',log,settings).all.find(p=>p.ref==='dot'),settings);
 }
 if(a.id==='studio'){studio=a.value;remember(true);render()}
 if(a.id==='gg'){game={goal:a.value};answer=null;render()}
 if(a.hasAttribute('data-task')){
  const dr=drafts[a.dataset.ref],p=dr.plan,t=p.tasks[+a.dataset.task];
  checks[p.ref+t[0]]=a.checked;dr.completed=p.tasks.filter(([name])=>checks[p.ref+name]).map(([name])=>name);$('#schedule').innerHTML=schedule(p);
 }
});
remember(true);sync();
