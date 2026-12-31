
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
let c=automatic(todayKST()),d='shopping',page='home',log=[],state='체험판 · 새로고침하면 기록이 초기화돼요',loaded=false,busy=false,timeout,previous,filter='all',search='',studio='dot',pinned='',drafts={},checks={},game={goal:'smart',minutes:null},answer=null;
const notice=t=>{clearTimeout(timeout);$('#toast').textContent=t;$('#toast').className='on';timeout=setTimeout(()=>$('#toast').className='',3000)};
const inDomain=(type,domain=d)=>log.filter(x=>x.domain===domain&&x.kind===type);
const items=()=>[...inDomain('option','opportunity').map(v=>({...v,type:'추가한 기회',why:v.fact||'준비할 내용을 검토해 보세요.',ask:'참가 자격과 접수 기한을 확인하세요.'})),...samples];
const score=()=>recommendations(items(),c,log,pinned);
function getPlan(ref){return score().all.find(p=>p.ref===ref)}
const current=()=>getPlan(studio)||score().best||score().all[0];
function popup(title,html,wide=false){
 modal.innerHTML=row(heading(title),ib('close','close','닫기'),'modalHead')+`<div class="body">${html}<div id="error" role="alert"></div></div>`;
 modal.className=wide?'wide':'';
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function err(t){if(modal.open)$('#error').textContent=t;else notice(t)}
async function sync(event){
 if(busy)return;
 busy=true;
 try{
  if(event){
    log=log.filter(x=>x.domain!==event.domain||x.ref!==event.ref||x.kind!==event.kind);
    if(event.op==='save')log.unshift({...event,changed:Date.now()});
  }
  started=loaded=true;
  if(event){rotated='';sortIndex=-1;if(page==='write'&&event.kind==='option'&&event.op==='remove')page='library';}
  if(event){modal.close();previous=null;pinned='';notice(event.op==='remove'?'삭제하고 추천을 다시 계산했어요.':'저장하고 추천에 반영했어요.')}
  if(!modal.open&&(page!=='write'||event))render();else foot();
  if(event?.kind==='choice'&&event.op==='save')saved(event);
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
 ${row('<span>남은 예상 시간</span>',`<b>${p.cost-time}분</b>`,'total')}
 ${page==='home'?b('studio','작업실 열기','full',p.ref,'write'):''}</section>`;
}

function rows(){
 const s=score();
 return s.all.slice().sort((a,z)=>Number(z===s.best)-Number(a===s.best)||Number(z.usable)-Number(a.usable)||z.net-a.net).filter(x=>(filter==='all'||x.status===filter)&&[x.title,x.type,x.project,x.source].join(' ').toLowerCase().includes(search.toLowerCase())).map(x=>`<button class="opp" data-act="details" data-id="${x.ref}">${tile(x)}<span><b>${e(x.title)}</b><small>${e(x.type)} · ${e(x.project)} ${x.chosen?'· '+actions[x.chosen.action]:''}</small></span><span class="when">${when(x)}<small>${e(x.date?.slice(5).replace('-','. '))}</small></span>${status(x)}</button>`).join('')||'<p class="empty">조건에 맞는 기회가 없습니다.</p>';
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
const brief=p=>facts(p).map(([k,v])=>k+' '+v).join(' · ');
const timeText=p=>fmtAmount(p.cost,'분');
function stats(p,compact=false){
 const list=facts(p);
 if(p.ref==='dot'&&p.cost>20)list[0][0]='글·자료 준비';
 if(p.ref==='dot')list[2]=['마감',Number(p.date.slice(5,7))+'월 '+Number(p.date.slice(8))+'일'];
 return `<dl class="metrics ${compact?'compact':''}">${list.map(([k,v],i)=>`<div><dt>${icon(['clock','won','cal'][i])}${e(k)}</dt><dd class="${v==='미확인'?'uncertain':''}">${e(v)}</dd></div>`).join('')}</dl>`;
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
const groupBar=()=>`<div class="areas">${Object.entries(domains).map(([k,t])=>b('domain',t,'',k,areaIcons[k],`aria-pressed="${d===k}"`)).join('')}</div>`;
let rotated='',sortIndex=-1,activeNav=false,started=false;
const personal=p=>{
 const up=p.matches?.filter(t=>t.prefer>t.avoid).map(t=>t.factor)||[];
 const down=p.matches?.filter(t=>t.prefer<t.avoid).map(t=>t.factor)||[];
 return [up.length?'선호한 요소 · '+up.slice(0,2).join(', '):'',down.length?'주의할 요소 · '+down.slice(0,2).join(', '):''].filter(Boolean).join(' / ');
};
const dotInfo=()=>b('info','체험판 안내','flat mint');
function domainOptions(){
 const custom=inDomain('option');
 const options=custom.length?custom:examples[d].map(([title,...ids],i)=>({title,ref:'example-'+d+i,domain:d,tags:ids.map(n=>traits[d][n]),example:true,estimates:illustrative[d][i]}));
 return options.map(x=>({...x,...signals(d,x.tags,log),chosen:inDomain('choice').find(a=>a.ref===x.ref)})).sort((a,b)=>b.net-a.net);
}
function scenario(){
 const opp=d==='opportunity',s=opp?score():null,arr=opp?s.ranked:domainOptions();
 const active=arr.filter(x=>!['skip','wait'].includes(x.chosen?.action));
 const leader=opp?s.best:arr.length>1&&active[0]?.net>0&&active[0].net>(active[1]?.net??0)?active[0]:null;
 const selected=arr.find(x=>x.ref===rotated);
 return {opp,s,arr,leader,selected,p:selected||leader};
}
function nextItem(id){
 const {arr}=scenario(),idx=arr.findIndex(p=>p.ref===id);
 rotated=arr[(idx+1)%arr.length]?.ref||'';
 go('home');
}
function lead(p){
 const tag=personal(p);

 if(p.domain!=='opportunity')return tag||'저장된 기준과 비용을 비교하고 마음에 드는 쪽을 골라 보세요.';
 if(p.ref==='dot')return (when(p)==='D-1'?'내일 마감이에요. ':'')+(p.cost===20?'Provy Twin을 써 본 이야기로 글 한 편을 준비했어요.':'소개글과 함께 '+(p.cost===60?'비교 화면 두 장':'화면과 짧은 영상')+'을 준비해 보세요.');
 if(p.stage==='review')return '참여 조건을 확인하기 전, '+p.format+'부터 만들어 볼 수 있어요.';
 return p.fact||'이 기회의 준비 내용과 마감일을 확인해 보세요.';
}
function spotlight(a){
 const {p,opp,arr,leader,selected,s}=a;
 const wrap=(body,cl='')=>`<section class="spot ${cl}"><div class="spotbody"><div class="eyebrow">${icon('spark')} 닷과 함께 고르는 나의 다음 선택</div>${body}</div></section>`;
 if(!started)return wrap('<h1>추천을 준비하고 있어요</h1><p>선택 이력과 후보를 확인하고 있어요.</p>','emptySpot');
 if(!p){
  if(d==='shopping'&&arr[0]?.example&&!inDomain('choice').length){
    const cheap=byMetric(arr,1)[0],better=byMetric(arr,3)[0];
    return wrap(`<h1>살 때 싼 제품이<br>1년 뒤에도 쌀까요?</h1><p>${fmtAmount(metricValues(cheap)[1],'원')}짜리 구독형보다 ${fmtAmount(metricValues(better)[1],'원')}짜리 기본형이<br> 1년 동안 <strong>${fmtAmount(annual(cheap)-annual(better),'원')}</strong> 더 저렴해요.</p>
    <div class="buttons">${b('annual','1년 비용 비교하기','primary','','compare')}${b('add','직접 추가','flat','','plus')}</div><small class="disclaimer">가상 제품 3종 · 새로고침하면 기록이 지워져요</small>`,'emptySpot');
  }
  if(!opp&&arr.length===1)return wrap(`<h1>${e(arr[0].title)}와 비교할<br>후보를 하나 더 알려주세요</h1>${stats(arr[0])}<div class="buttons">${b('add','비교 후보 추가','primary','','plus')}${b('optionDetails','후보 보기','',arr[0].ref)}</div>`);
  if(!opp||s.ties.length>1)return wrap(`<h1>${opp?'어느 기회가 더 끌리나요?':({shopping:'어떤 제품이 더 끌리나요?',travel:'어떤 여행을 떠나고 싶나요?',project:'무엇부터 만들어 볼까요?',career:'어떤 일자리가 더 끌리나요?',life:'어떤 방식이 더 편할까요?',devops:'어떻게 개발을 맡길까요?'})[d]}</h1><p>${arr[0]?.example?'예시로 먼저 비교해 보세요. 실제 후보도 추가할 수 있어요.':'후보의 시간과 비용을 보고 하나를 골라 보세요.'}</p><div class="buttons">${b('showOptions','후보 비교하기','primary','','compare')}${b('add','직접 추가','flat','','plus')}</div>`,'emptySpot');
  const old=s.all.find(x=>x.chosen?.action==='go'&&x.usable);
  return wrap(`<h1>${old?'진행 중인 작업을 이어갈까요?':'지금 추천할 새 기회가 없어요'}</h1><p>${old?e(old.title):'후보함에서 보류한 기회와 확인할 내용을 살펴보세요.'}</p><div class="buttons">${old?b('studio','작업 이어가기','primary',old.ref,'write'):b('page','후보함 열기','primary','library','list')}${b('settings','추천 조정','flat','','filter')}</div>`,'emptySpot');
 }
 const label=selected&&selected!==leader?'다른 후보':p.example?(opp?'가상 예시':'선택 이력으로 고른 예시'):p.ref===pinned?'직접 고른 후보':p.stage==='review'?'참여 전 검토':'오늘의 추천';
 const title=p.ref==='dot'?'AI 활용 경험을<br>글로 남겨볼까요?':e(p.title);
 const terms=p.ref==='dot'?['개인 참여','공개 게시',p.cost===20?'글만으로 가능':p.format]:p.tags.slice(0,4);
 const action=opp?b('studio',p.stage==='review'?'검토 메모 보기':'초안 보기','primary',p.ref,'write'):b('record','이걸로 선택','primary',p.ref,'check',`data-go="1"`);
 return wrap(`<div class="kicker">${e(label)}<i></i>${domains[d]}${p.date?' · '+when(p):''}</div><h1>${title}</h1><p>${e(lead(p))}</p>
 ${stats(p)}${totalPrice(p)}<div class="traits">${e(terms.join('  ·  '))}</div>
 ${opp&&personal(p)?`<div class="signal">${e(personal(p))}</div>`:''}
 <div class="buttons">${action}${arr.length>1?b('another','다른 후보','',p.ref,'cycle'):''}${b(opp?'details':'optionDetails','판단 근거','flat',p.ref)}</div>`);
}
function fields(a){
 const rows=a.opp&&!a.p&&a.s.ties.length>1?a.s.ties:a.arr;
 if(!rows.length)return '';
 const visible=a.opp&&a.p?rows.filter(t=>t.ref!==a.p.ref):rows;
 if(!visible.length)return '';
 return `<section id="options" tabindex="-1">${row(heading(a.opp&&a.p?'다른 기회':domains[d]+' 후보 비교'),b('page','모두 보기','flat','library','list'))}
 ${!a.opp&&visible[0]?.example?'<small>비교 예시 · 시간과 금액은 가상의 값입니다.</small>':''}
 <div class="options">${visible.slice(0,3).map(p=>`<button class="option" data-act="${a.opp?'details':'optionDetails'}" data-id="${p.ref}">${row(`<span class="tile ${p.ref}">${icon(a.opp?({icst:'code',nim:'box',sense:'book',paw:'spark',chart:'compare',dot:'award'})[p.ref]||'box':areaIcons[d])}</span>`,a.opp?status(p):'<small>'+e(p.tags[0]||'')+'</small>')}<b>${e(p.title)}</b><small>${e(brief(p))}</small>${d==='shopping'?'<strong>1년 예상 지출 '+fmtAmount(annual(p),'원')+'</strong>':''}<span>${e(p.tags.slice(a.opp?0:1,3).join(' · '))}</span></button>`).join('')}</div></section>`;
}
function home(){
 const a=scenario();
 return `${!loaded&&started?row('기본 후보를 표시합니다.',b('sync','다시 시도','flat mint'),'note'):''}${previous?row(`<span>${e(previous.msg)} · ${e(previous.plan)} ${previous.plan===short(a.s?.best)?'유지':'대신 '+e(short(a.s?.best))}</span>`,b('undo','되돌리기','flat mint'),'note'):''}
 ${spotlight(a)}<section class="chooseArea">${row(heading('분야별 추천'),b('add','후보 추가','flat mint','','plus'))}${groupBar()}</section>${fields(a)}
 <div class="buttons minor">${a.opp?b('settings','추천 조정','flat','','filter'):''}${b('helpDot','닷에게 물어볼 문장 만들기','flat','','spark')}${b('page','판단 비교 체험','flat','compare','compare')}</div>`;
}
function optionDetails(id){
 const p=domainOptions().find(x=>x.ref===id);if(!p)return;
 popup('후보 살펴보기',`<small>${domains[d]}${p.example?' · 예시':''}</small><h2>${e(p.title)}</h2>${stats(p,true)}${totalPrice(p)}<small>${e(basis(p))}</small><h3>선택할 때 볼 점</h3><div class="tags">${listTags(p.tags)}</div>${p.matches.length?evidence(p.matches):'<p>결정할 때 중요했던 점을 남기면 다음 추천에 반영해요.</p>'}
 <div class="buttons">${b('record','이걸로 선택','primary',p.ref,'check','data-go="1"')}${b('record','보류 또는 건너뛰기','flat',p.ref)}</div>${p.example?'':`<div class="buttons">${b('edit','후보 수정','flat mint',p.ref)}${b('remove','삭제','flat danger',p.ref)}</div>`}`);
}
function library(){
 const opp=d==='opportunity',a=opp?score():null,options=opp?a.all:domainOptions();
 const sorted=sortIndex<0?options:byMetric(options,sortIndex);
 return `<div class="grid"><div class="stack"><section class="panel shelf">${row(heading(domains[d]+' 비교'),b('add','후보 추가','','','plus'))}
 <div class="sorts">${['추천순',labels[d][0]+' 짧은 순',labels[d][1]+' 낮은 순',...(d==='shopping'?['1년 비용 낮은 순']:[])].map((t,i)=>b('sort',t,'flat',i===3?3:i-1,'',`aria-pressed="${sortIndex===(i===3?3:i-1)}"`)).join('')}</div>
 <p>${options[0]?.example?'가상 예시예요. 후보를 눌러 선택하고, 중요했던 기준을 남겨 보세요.':'예상값을 기준으로 비교해요. 미확인 항목은 정렬할 때 뒤에 표시해요.'}</p>
 ${sorted.map(x=>`<button class="item" data-act="${opp?'details':'optionDetails'}" data-id="${x.ref}">${row(`<b>${e(x.title)}</b>`,opp?status(x):icon('more'))}${stats(x,true)}${totalPrice(x)}<small>${e(x.tags.join(' · '))}</small>${evidence(x.matches)}</button>`).join('')}</section>
 ${opp?`<details><summary>기회 이름과 상태로 검색</summary>${inbox(a)}</details>`:''}</div><aside>${feed()}${learned()}${opp?b('settings','추천 조정','','','filter'):''}</aside></div>`;
}


function historyPage(){
 const rows=inDomain('choice');
 return `<div class="grid"><section class="panel">${row(heading(domains[d]+' · '+rows.length+'건'),b('record','선택 기록','primary','','plus'))}<p>${state} · 저장한 결정만 집계합니다.</p>
 ${rows.map(x=>`<article class="record">${row(`<b>${e(x.title)}</b>${listTags([actions[x.action]])}`,b('record','수정','flat mint',x.ref))}<small>${new Date(x.changed).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})} · ${e(x.context)}</small><p>${e(x.reason)}</p><div class="tags">${listTags(x.up.map(t=>'선호 · '+t),'fav')}${listTags(x.down.map(t=>'기피 · '+t),'avoid')}</div></article>`).join('')||'<p class="empty">결정을 저장하면 여기에 표시됩니다.</p>'}</section><aside>${learned()}${feed()}</aside></div>`;
}
function formLabel(name,title,value='',attrs=''){
 return `<label>${title}<input name="${name}" value="${e(value)}" ${attrs}></label>`;
}
const submit=t=>`<button class="primary" type="submit">${t}</button>`;
const short=p=>p?.format||'추천 보류';

function prefs(){
 popup('기회 추천 조정',`<form id="prefs"><p>그대로 두면 마감일과 준비 상태, 선택 이력으로 추천해요.</p>
 <label>작업에 쓸 수 있는 시간 (선택)<input type="number" name="minutes" min="1" max="525600" placeholder="제한 없음 · 분 단위" value="${c.minutes??''}"></label>
 <label>우선 목표<select name="goal">${opt({...goals,smart:'자동 추천'},c.goal)}</select></label>
 <details><summary>준비 방식과 일정</summary>
 ${formLabel('day','판단 기준일',c.day,'type="date" min="2000-01-01" max="2100-12-31" required')}
 ${Object.entries({story:'경험 공유 글 포함',screen:'시간을 지정하면 화면 캡처 계획 포함',film:'시간을 지정하면 시연 영상 계획 포함',noLive:'실시간 영어 발표 필수인 기회 제외'}).map(([k,t])=>`<label class="task">${t}<input name="${k}" type="checkbox" ${c[k]?'checked':''}></label>`).join('')}
 <p>경험 공유 글은 기본 20분, 캡처 포함 약 1시간, 영상 포함 약 2시간 30분으로 예상해요.</p></details>
 <div class="buttons">${submit('추천에 적용')}${b('defaults','자동 추천으로 복원','flat')}</div></form>`);
}
function details(id){
 const p=getPlan(id),obj=score(),other=obj.ranked.find(x=>x.ref!==id);
 popup('판단 근거',`${row(heading(p.title),status(p))}<p>${e(p.date||'일정 미확인')} · ${e(p.source)}</p>
 ${stats(p,true)}<p>${e(basis(p))}</p>${workBreakdown(p)}
 <h3>판단에 반영한 내용</h3><p>${e(p.reason)} ${p.stage==='review'?'지금은 공개 자료만 검토할 수 있어요.':''}</p>
 <div class="tags">${listTags(p.tags)}</div>${p.matches.length?evidence(p.matches):'<p>일치하는 선택 이력이 없어 마감과 준비 가능 여부를 먼저 봤어요.</p>'}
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
 const first=p?.tags.length||4;
 popup(old?'내 선택 수정':'결정 기록',`<form id="choice" data-ref="${id||nextId()}">
 ${p?`<h2>${e(p.title)}</h2><input type="hidden" name="title" value="${e(old?.title||p.title)}"><small>${p.example?'예시 · ':''}${e(brief(p))}</small>`:formLabel('title','무엇을 결정했나요?',old?.title,'required maxlength="90"')}
 <div class="tags">${Object.entries(actions).map(([k,t])=>`<label class="checkTag"><input type="radio" name="action" value="${k}" ${(preselect?'go':old?.action)===k?'checked':''} required>${t}</label>`).join('')}</div>
 <h3>어떤 점이 중요했나요? <small>선택 사항</small></h3><p>선호하거나 피하고 싶은 점을 고르면 다음 ${domains[d]} 추천에 반영해요.</p>
 <div class="votes">${tags.slice(0,first).map(t=>voteRow(t,old)).join('')}</div>
 <details ${old?'open':''}><summary>다른 기준과 메모 추가</summary><div class="votes">${tags.slice(first).map(t=>voteRow(t,old)).join('')}</div>${customInput(true)}
 <label>나만 볼 메모<textarea name="reason" maxlength="290">${e(old?.reason)}</textarea></label></details>
 <small>이 탭에만 저장돼요. 새로고침하면 지워져요.</small>
 <div class="buttons">${submit('선택 저장')}${old?b('forget','기록 삭제','flat danger',id):''}</div></form>`);
}
function saved(x){
 const pos=x.up.join(', '),neg=x.down.join(', ');
 const msg=[pos?`‘${pos}’에 해당하면 더 높게`:'',neg?`‘${neg}’에 해당하면 더 낮게`:''].filter(Boolean).join(', ');
 popup('선택을 저장했어요',`<div class="eyebrow">${icon('check')}${domains[d]} · ${actions[x.action]}</div><h2>${e(x.title)}</h2><p>${msg?`다음 ${domains[d]} 추천에서 ${e(msg)} 평가해요.`:'이 결정은 이력에 남고 선호도 계산에서는 빠져요.'}</p>
 <div class="buttons">${b('page','추천 다시 보기','primary','home')}${page==='write'?b('close','작업 이어가기'):b('page','선택 이력 보기','','history')}</div>`);
}


function newDraft(p){
 if(!p.usable)return `${p.title} · 확인 메모\n\n${p.reason}\n\n다음 단계\n${p.ask}`;
 if(p.ref==='dot'){
 const flip=c.minutes==null?'초안을 다듬고 확인하는 데 약 20분을 잡았어요.':c.screen?c.minutes>=60?'20분으로 줄이면 캡처는 빼고 글부터 준비합니다.':'60분으로 늘리면 비교 화면을 두 장 더할 수 있어요.':'화면을 공개할 수 없다면 글만 남겨요.';
 return ['비슷한 선택을 할 때마다 AI에게 내 취향을 처음부터 설명한 적 있나요?','저는 닷과 함께 다음 선택을 돕는 Provy Twin을 만들었어요. 제가 고른 이유를 기록하면 다음에는 무엇을 먼저 검토할지 달라져요.',`이번에는 ‘${p.format}’ 구성을 추천받았어요. ${flip}`,'쇼핑에서 중요하게 본 AS 조건은 여행을 고를 땐 따라오지 않아요. 여행에서는 이동 시간이나 동행자의 취향을 따로 기록할 수 있거든요.','지금 읽고 계신 글의 초안도 이 화면에서 나왔어요. 여러분이라면 어떤 결정을 닷과 함께 내리고 싶으세요?'].join('\n\n');
 }
 return [p.title+' · '+p.format,p.fact,p.tasks.map(([t,m],i)=>`${i+1}. ${t} (${fmtAmount(m,'분')})`).join('\n'),p.stage==='review'?p.why:`${p.project}에서 공개 가능한 결과와 검증 방법을 정리합니다.`,'확인할 사항\n'+p.ask,p.url].filter(Boolean).join('\n\n');
}
const fresh=p=>({key:JSON.stringify([c,p.status,p.format,p.title,p.fact]),body:newDraft(p),desc:p.format+' · 예상 '+timeText(p)});
function desk(){
 const p=current(),id=p.ref,x=drafts[id]??={...fresh(p),history:[]};
 return `<div class="grid"><section class="panel">${row(heading(p.status==='ready'?'준비한 초안':'검토 메모','write'),status(p))}
 <p>내용을 확인한 뒤 진행 여부를 남겨 주세요. 외부에는 게시되지 않아요.</p>${stats(p,true)}
 <label>작업할 기회<select id="studio">${opt(Object.fromEntries(items().map(x=>[x.ref,x.title])),id)}</select></label>
 ${fresh(p).key!==x.key?`<div class="note">이전 조건의 글을 보존했어요. ${b('rewrite','새 초안 비교','flat mint')}</div>`:''}
 ${row('<b>본문</b>',`<div class="buttons">${x.history.length?b('versions','이전 버전','flat'):''}${b('rewrite','다시 작성','flat')}</div>`)}
 <textarea id="draft" aria-label="초안 편집" rows="8" maxlength="20000">${e(x.body)}</textarea>
 ${row('<small>규칙 기반 서식 · 이 탭에서만 유지</small>',`<small id="chars">${[...x.body].length}자</small>`)}
 <div class="buttons">${b('record',p.chosen?'결정 수정':'결정 기록','primary',id,'check')}${b('copy','본문 복사','','','copy')}${b('save','TXT 저장','flat','','save')}</div><p>직접 편집한 글은 탭을 닫기 전에 저장하세요.</p></section>
 <aside><div id="schedule">${schedule(p)}</div><section class="panel">${row(heading('최종 확인'),b('details','근거 보기','flat mint',id))}<p>${e(p.ask)}</p><small>${e(basis(p))}</small></section></aside></div>`;
}
function compare(){
 const arr=samples.filter(x=>['dot','icst','nim'].includes(x.ref));
 const factors=inDomain('choice','opportunity').filter(x=>!arr.some(p=>p.ref===x.ref));
 const s=choose(arr,{...start,...game,screen:false},factors);
 const base=s.all.filter(x=>x.usable).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'))[0];
 const box=(t,k,p)=>`<div class="box"><small>${t}</small><h3>${e(k)}</h3><p>${e(p)}</p></div>`;
 return `<section class="panel"><div class="eyebrow">${icon('compare')} 선택 실험</div><h2 class="gamehead">지금 하나만 시작한다면?</h2><p>먼저 골라 보세요. 마감이 가까운 일과 내 목표에 맞는 일이 같은지 비교합니다.</p>
 <div class="pair"><label>준비 시간 제한 (선택)<select id="gt">${opt({0:'제한 없음',20:'20분',60:'60분',90:'90분',150:'150분'},String(game.minutes||0))}</select></label><label>목표<select id="gg">${opt({smart:goals.smart,finish:goals.finish,dev:goals.dev,resource:goals.resource},game.goal)}</select></label></div>
 <div class="three">${s.all.map(p=>`<button data-act="pick" data-id="${p.ref}" aria-pressed="${answer?.ref===p.ref}">${tile(p)}<b>${p.title}</b><small>${p.format} · ${when(p,start.day)}</small><small>${e(brief(p))}</small></button>`).join('')}</div>
 ${answer?`<div class="three">${box('나',answer.title,answer.note)}${box('마감 우선',base?.title||'보류','시간 안에 할 수 있고 마감이 가까운 일부터 검토합니다.')}${box('트윈 기준',s.best?.title||'보류',s.best?.matches?.length?s.best.matches.map(x=>x.factor+' · 선호 '+x.prefer+' / 기피 '+x.avoid).join(' · '):s.best?.why||'현재 조건에서는 보류합니다.')}</div>${b('retry','다시 선택')}`:b('pick','모두 보류','','none')}
 <p>가상 예시 · 준비 시간만 비교합니다. 세 후보에 대한 기존 결정은 빼고, 다른 선택 ${factors.length}건의 기준만 참고해요. 연습 결과는 이력에 저장하지 않아요.</p></section>`;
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
 foot();document.title='Provy Twin · '+pages[page];
}


function go(k){
 modal.close();page=k;sortIndex=-1;if(k==='write'||k==='compare')d='opportunity';
 render();main.focus({preventScroll:true});scrollTo(0,0);
}
function setC(n){
 modal.close();previous={c,pinned,plan:short(score().best),msg:n.minutes==null?'시간 제한 없음':'작업 시간 한도 '+fmtAmount(n.minutes,'분')};
 c=n;pinned=rotated='';if(page==='library')go('home');else render();
}
function revise(version){
 const p=current(),a=drafts[p.ref];a.history.push({key:a.key,body:a.body,desc:a.desc});
 Object.assign(a,version);modal.close();render();
}
async function copyText(t){
 try{await navigator.clipboard.writeText(t);if(modal.open)$('#error').textContent='복사 완료';else notice('복사했어요.')}
 catch{if($('#guide'))window.getSelection().selectAllChildren($('#guide'));else if($('#draft'))$('#draft').select();err('직접 선택해서 복사하세요.')}
}
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('button[data-act]');if(!el)return;
 const {act,id}=el.dataset;activeNav=true;
 switch(act){
 case 'page':if(id==='write'&&page!=='write')studio=score().best?.ref||studio;go(id);break;
 case 'domain':d=id;previous=null;rotated='';sortIndex=-1;render();if(page==='home')scrollTo(0,0);break;
 case 'another':nextItem(id);break;
 case 'sort':sortIndex=Number(id);render();break;
 case 'optionDetails':optionDetails(id);break;

 case 'annual':go('library');sortIndex=3;render();break;
 case 'showOptions':$('#options')?.scrollIntoView({block:'start'});$('#options')?.focus({preventScroll:true});break;
 case 'resetDemo':location.reload();break;
 case 'close':modal.close();break;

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
 const text=[x.title+' · '+dr.desc,dr.body,c.day+' · '+brief(x),x.usable?x.tasks.map(([t,m])=>(checks[x.ref+t]?'[완료] ':'[ ] ')+t+' · '+fmtAmount(m,'분')).join('\n'):x.reason,x.ask,x.url||x.source].join('\n\n');
 a.download='ProvyTwin_'+c.day+'.txt';a.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);break;
 }
 case 'rewrite':{
 const p=current();popup('초안 비교',`<div class="pair"><div><h3>현재 글</h3><pre>${e(drafts[p.ref].body)}</pre></div><div><h3>새 초안</h3><pre>${e(newDraft(p))}</pre></div></div><div class="buttons">${b('close','현재 글 유지')}${b('replace','새 초안 사용','primary')}</div>`,true);break;
 }
 case 'replace':revise(fresh(current()));break;
 case 'versions':popup('이전 버전',drafts[current().ref].history.map((x,i)=>`<details><summary>${e(x.desc)} · ${i+1}번째 버전</summary><pre>${e(x.body)}</pre>${b('restore','이 글로 복원','',i)}</details>`).join(''));break;
 case 'restore':revise(drafts[current().ref].history.splice(+id,1)[0]);break;
 case 'pick':answer={ref:id,title:getPlan(id)?.title||'보류',note:(game.minutes?fmtAmount(game.minutes,'분')+' 이내':'시간 제한 없음')+' · '+goals[game.goal]};render();break;
 case 'retry':answer=null;render();break;
 case 'helpDot':{
   const f=aggregate(d,log).factors.map(x=>x.factor+' (선호 '+x.prefer+'회, 기피 '+x.avoid+'회)').join(', ');
   const prompt=domains[d]+' 분야의 후보 세 가지를 비교해 줘. '+(f?'내가 남긴 기준은 '+f+'야. ':'')+labels[d].join(', ')+' 항목을 각각 알려 주고, 결정에 중요한 차이와 단점도 설명해 줘. 확인되지 않은 값은 미확인으로 표시해 줘.';
   popup('닷에게 물어보기',`<p>기본 선택 기준의 집계만 담았어요. 아래 내용을 확인한 뒤 복사해서 닷에게 붙여 넣으세요.</p><pre id="guide">${e(prompt)}</pre>${b('copyGuide','요청문 복사','primary')}`);break;
 }
 case 'copyGuide':await copyText($('#guide').innerText);break;
 case 'info':popup('Provy Twin 체험판',`<h3>1. 시간과 비용 비교</h3><p>분야를 고른 뒤 후보를 열어 예상값을 비교하세요. 모든 기본 후보와 금액은 가상 예시예요. 직접 후보를 추가하면 해당 분야에서 입력한 후보끼리 비교할 수 있어요.</p><h3>2. 내 기준 남기기</h3><p>선택할 때 선호하거나 피하고 싶은 요소를 표시하세요. 같은 분야에서 일치하는 선호 횟수에서 기피 횟수를 뺀 합계로 추천해요. 메모는 점수에서 제외해요.</p><h3>3. 닷에게 물어보기</h3><p>요청문을 만들어 직접 전달할 수 있어요. 이 체험판은 개인 계정과 연결되지 않으며 입력한 내용은 현재 화면을 새로고침하면 사라져요. 개인정보는 입력하지 마세요.</p><div class="buttons">${b('helpDot','요청문 만들기','primary')}${b('resetDemo','기록 지우고 다시 시작','flat danger')}</div>`);break;
 }
});
document.addEventListener('submit',async ev=>{
 ev.preventDefault();const f=ev.target,fd=new FormData(f),v=Object.fromEntries(fd);
 if(f.id==='prefs')return setC({minutes:v.minutes?+v.minutes:null,day:v.day,goal:v.goal,screen:!!v.screen,film:!!v.film,noLive:!!v.noLive,story:!!v.story});
 if($('#customFactor')?.value.trim()){err('입력한 요소를 먼저 추가하거나 지워 주세요.');$('#customFactor').focus();return}
 const x={domain:d,ref:f.dataset.ref,title:v.title.trim(),kind:f.id,op:'save'};
 if(!x.title)return err('제목을 입력하세요.');
 if(f.id==='option'){
  x.estimates=[0,1,2].map(i=>v['metric'+i]?Number(v['metric'+i]):null);
  x.tags=clean(d,fd.getAll('tag'),true);
  if(d==='opportunity'){
   if(v.url&&!safeUrl(v.url))return err('로그인 정보가 없는 https 주소를 사용하세요.');
   Object.assign(x,{source:v.source.trim()||'직접 입력',project:v.project.trim()||'개인',date:v.date,cost:x.estimates[0],goal:v.goal,stage:v.stage,track:v.track.trim(),edition:v.edition.trim(),url:v.url.trim(),fact:v.fact.trim()});
   if(x.stage==='ok'&&!x.date)return err('자격과 기한을 확인했다면 마감일을 입력해 주세요.');
   if(items().some(a=>a.ref!==x.ref&&sameItem(x,a)))return err('같은 기관·주소·트랙·회차가 이미 있습니다.');
  }else if(!x.tags.length&&x.estimates.every(n=>n==null))return err('예상 시간, 비용, 특징 중 하나를 입력해 주세요.');
  filter='all';search='';
 }else{
  const get=side=>[...f.querySelectorAll('.'+side+'[aria-pressed=true]')].map(n=>n.dataset.id);
  Object.assign(x,{up:get('up'),down:get('down'),action:v.action,reason:v.reason.trim(),context:inDomain('choice').find(r=>r.ref===x.ref)?.context||(d==='opportunity'?(getPlan(x.ref)?brief(getPlan(x.ref)):goals[c.goal]):(domainOptions().find(p=>p.ref===x.ref)?.example?'비교 예시 · ':'')+domains[d]+' 선택')});

 }
 await sync(x);
});

document.addEventListener('input',ev=>{
 const a=ev.target;
 if(a.id==='search'){search=a.value;$('#rows').innerHTML=rows()}
 if(a.id==='draft'){drafts[current().ref].body=a.value;$('#chars').textContent=[...a.value].length+'자'}
});
document.addEventListener('change',ev=>{
 const a=ev.target;
 if(a.id==='goal')setC({...c,goal:a.value});
 if(a.id==='studio'){studio=a.value;render()}
 if(a.id==='gt'||a.id==='gg'){game={goal:$('#gg').value,minutes:+$('#gt').value||null};answer=null;render()}
 if(a.hasAttribute('data-task')){
  const p=getPlan(a.dataset.ref),t=p.tasks[+a.dataset.task];
  checks[p.ref+t[0]]=a.checked;$('#schedule').innerHTML=schedule(p);
 }
});
render();sync();

