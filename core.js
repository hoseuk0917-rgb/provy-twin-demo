
const domains={opportunity:'기회·지원',shopping:'쇼핑',travel:'여행',career:'취업·이직',project:'프로젝트',devops:'개발 위임',life:'생활 선택'};
const traits={
 opportunity:['기존 결과물 활용','직접 지원·보상','짧은 준비 시간','공개 포트폴리오','연구 역량 강화','제품 검증','개발 자원','개인 참가','복잡한 계약','공개 의무','일정 불확실','실시간 영어 발표','비용 부담','장기 투입','교육·멘토링','재직 병행'],
 shopping:['저렴한 가격','기기 호환','국내 AS','성능 여유','장기 내구성','저소음','빠른 배송','쉬운 반품','전력 효율','중고','추가 유지비','해외 직구'],
 travel:['짧은 이동','풍경','휴식','현지 음식','동행자 선호','가성비','자유 일정','실내 활동','무료 취소','장거리 운전','붐비는 장소'],
 career:['보상','업무 자율성','성장 가능성','통근 거리 짧음','원격 근무','고용 안정','기술 적합성','사업 기회','잦은 출장','야근'],
 project:['핵심 목표 기여','짧은 개발 기간','사업화','기술 축적','지원금','사용자 수요','유지 비용','높은 불확실성','기존 자산 활용'],
 devops:['원복 가능','격리 환경','독립 검증','전체 흐름 확인','실데이터 변경','배포 필요','비용 발생','사전 승인','긴급 수정'],
 life:['비용 절감','되돌리기 쉬움','시간 절약','동행자 만족','장기 효용','새로운 경험','생활 편의','장기 약정','추가 부담']
};
const catalog=new Set(Object.values(traits).flat());
const clean=(d,a,personal=false)=>[...new Set((Array.isArray(a)?a:[]).filter(t=>traits[d].includes(t)||(personal&&typeof t==='string'&&t.trim()===t&&t.length<=24&&/^[\p{L}\p{M}\p{N} .+·()\/-]+$/u.test(t)&&/[\p{L}\p{N}]/u.test(t)&&!catalog.has(t))))];
function factorsFor(d,rows){
 const own=rows.filter(r=>r.domain===d).flatMap(r=>r.kind==='choice'?[...r.up,...r.down]:r.kind==='option'?r.tags:[]);
 return clean(d,[...traits[d],...own],true);
}
function aggregate(d,rows,personal=false){
 const log=rows.filter(r=>r.domain===d&&r.kind==='choice');
 const allowed=personal?factorsFor(d,log):traits[d];
 return {domain:d,count:log.length,allowed_factors:allowed,factors:allowed.map(factor=>({factor,prefer:log.filter(x=>x.up.includes(factor)).length,avoid:log.filter(x=>x.down.includes(factor)).length})).filter(a=>a.prefer+a.avoid>0).sort((a,b)=>b.prefer+b.avoid-a.prefer-a.avoid)};
}
function signals(d,terms,rows){
 const matches=aggregate(d,rows,true).factors.filter(x=>terms.includes(x.factor));
 return {matches,net:matches.reduce((n,v)=>n+v.prefer-v.avoid,0)};
}
const goals={smart:'내 선택 이력 반영',finish:'오늘 안에 완성',dev:'개발 결과 검증',study:'연구 자료 탐색',resource:'개발 자원 확보'};
const statusNames={ready:'지금 준비',check:'확인 필요',later:'나중에',out:'제외'};
const actions={go:'진행',wait:'보류',skip:'건너뛰기'};
const dayFromNow=n=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date(Date.now()+n*86400000));
const start={minutes:null,day:dayFromNow(0),goal:'smart',story:true,screen:true,film:true,noLive:false};
const samples=[
 {ref:'dot',title:'AI 활용 경험 공유',type:'글쓰기',project:'개인 블로그',goal:'finish',date:dayFromNow(1),format:'글 한 편',estimates:[20,0,0],tags:['기존 결과물 활용','개인 참가','공개 포트폴리오'],fact:'도구를 써 본 경험을 짧은 글로 소개합니다.',why:'이미 해 본 작업을 활용해 빠르게 쓸 수 있어요.',ask:'공개할 내용에 개인정보가 있는지 확인하세요.'},
 {ref:'icst',title:'앱 사용성 테스트',type:'체험',project:'앱 개선',goal:'dev',date:dayFromNow(4),format:'테스트 계획',estimates:[45,0,90],tags:['제품 검증','개인 참가'],tasks:[['테스트할 기능 선정',15],['시나리오 작성',30]],fact:'사용자와 함께 앱의 핵심 흐름을 점검합니다.',why:'짧은 시나리오로 앱 사용 중 막히는 곳을 찾을 수 있어요.',ask:'테스트에 참여할 사람과 일정을 확인하세요.'},
 {ref:'nim',title:'개발 도구 체험 교육',type:'교육',project:'개발 실습',goal:'resource',date:dayFromNow(7),format:'교육 신청서',estimates:[30,15000,120],tags:['개발 자원','교육·멘토링','비용 부담'],tasks:[['실습 환경 확인',10],['참가 동기 작성',20]],fact:'예제 앱을 만들면서 새로운 도구를 익혀요.',why:'개발 환경과 실습 자료를 함께 이용할 수 있어요.',ask:'필요한 사양과 교육비를 미리 확인하세요.'}
].map(p=>({...p,domain:'opportunity',source:'가상 예시',stage:'ok',url:'',example:true}));
const examples={
 shopping:[['국내 기본형',0,1,2],['고성능 모델',1,3,4],['해외 구독형',0,10,11]],
 travel:[['근교 당일치기',0,5,6],['바다에서 주말 보내기',1,2,9],['도심 미식 여행',3,7,10]],
 career:[['원격 개발 직무',1,4,6],['사내 전환',3,5],['초기 창업팀',2,7,9]],
 project:[['기존 서비스 개선',0,5,8],['짧은 실험',1,3],['새로운 서비스',2,4,7]],
 devops:[['별도 환경에서 시험',0,1,2],['승인 후 반영',3,5,7],['긴급 수정 검토',4,7,8]],
 life:[['기존 방식 유지',0,1],['새 도구 도입',4,5,8],['반복 업무 위탁',2,6,7]]
};
const total=tasks=>tasks.reduce((n,t)=>n+t[1],0);
const safeUrl=str=>{try{let u=new URL(str);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
function sameItem(x,y){
 const key=v=>{if(!safeUrl(v.url))return '';let u=new URL(v.url);for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_'))u.searchParams.delete(k);u.searchParams.sort();return [u.href.replace(/\/$/,''),v.source,v.edition||'',v.track||''].join('|')};
 return Boolean(key(x))&&key(x)===key(y);
}
function plan(x,c,log=[]){
 const m=c.minutes,isDot=x.ref==='dot',review=x.stage==='review';
 const chosen=log.find(v=>v.ref===x.ref&&v.domain===x.domain&&v.kind==='choice');
 let tasks=x.tasks||[['자료 준비와 초안 작성',x.cost]],format=x.format||'지원 초안';
 let shift=review?'자격 확인 전에는 공개 자료만 검토합니다.':'가용 시간과 마감에 따라 계획이 바뀝니다.';
 if(isDot){
  tasks=[['소재 선정',5],['공유할 문구 다듬기',10],['내용 검토',5]];
  if(c.screen&&m>=60){format='글 + 캡처 2장';tasks.push(['비교 화면 두 장 캡처',20],['개인정보 노출 확인',10],['화면 설명 붙이기',10])}
  if(c.screen&&c.film&&m>=150){format='글 + 캡처 + 영상';tasks.push(['변경 과정 녹화',20],['영상 편집과 자막',50],['재생과 공개 범위 확인',20])}
  shift=!c.screen?'공개 가능한 화면이 있다면 60분부터 캡처를 넣을 수 있어요.':m<60?'60분이면 비교 화면 두 장을 준비할 수 있어요.':!c.film?'녹화할 수 있으면 150분부터 영상도 넣을 수 있어요.':m<150?'150분을 확보하면 시연 영상까지 계획할 수 있어요.':'150분보다 짧아지면 글과 캡처를 우선해요.';
 }
 if(m==null)shift=isDot?'가장 간단한 글 한 편부터 제안해요. 화면이나 영상을 더하고 싶으면 준비 방식을 바꿀 수 있어요.':'시간 제한 없이 비교한 예상 소요 시간입니다.';
 const cost=x.kind==="option"&&x.cost==null?null:total(tasks),tags=clean(x.domain,[...x.tags,...(cost!=null&&cost<=35?['짧은 준비 시간']:[])],true);
 const p={...x,tasks,cost,format,shift,tags,chosen,...signals(x.domain,tags,log)};
 const hold=(status,reason)=>({...p,status,reason,usable:false});
 if(['applied','ineligible'].includes(x.stage))return hold('out',x.stage==='applied'?'이미 신청한 회차입니다.':'참가 자격이 맞지 않아요.');
 if(c.noLive&&tags.includes('실시간 영어 발표'))return hold('out','실시간 영어 발표가 필수입니다.');
 if(x.date&&x.date<c.day)return hold('out','표시된 마감일이 지났어요.');
 if(chosen?.action==='skip')return hold('out','직접 건너뛴 기회입니다.');
 if(chosen?.action==='wait')return hold('later','보류한 기회입니다. 결정 수정 후 다시 추천합니다.');
 if(x.date&&x.date<=c.day)return hold('check','정확한 마감 시각이나 접수 가능 여부를 확인하세요.');
 if(isDot&&!c.story)return hold('check','공개할 수 있는 경험을 먼저 선택하세요.');
 if(!review&&(!x.date||x.stage!=='ok'))return hold('check','자격과 기한을 먼저 확인하세요.');
 if(cost==null&&m!=null)return hold('check','예상 준비 시간이 없어 시간 조건을 확인할 수 없어요.');
 if(m!=null&&cost>m)return hold(review?'check':'later',(cost-m)+'분이 더 필요합니다.');
 return {...p,status:review?'check':'ready',usable:true,reason:x.why};
}
function choose(list,c,history=[]){
 let all=list.map(x=>plan(x,c,history));
 let pool=all.filter(p=>p.usable&&(c.goal==='smart'||p.goal===c.goal||p.status==='ready'));
 if(pool.some(p=>!p.chosen))pool=pool.filter(p=>!p.chosen);
 if(pool.some(p=>p.goal===c.goal))pool=pool.filter(p=>p.goal===c.goal);
 const cmp=(a,b)=>b.net-a.net||Number(b.status==='ready')-Number(a.status==='ready')||(a.date||'9999').localeCompare(b.date||'9999')||(a.cost??Infinity)-(b.cost??Infinity);
 pool.sort(cmp);
 const ties=pool.filter(p=>!cmp(p,pool[0]));
 return {all,ties,best:ties.length===1?ties[0]:null};
}

function automatic(day){
 return {...start,day,minutes:null,goal:'smart',noLive:false};
}
function recommendations(list,c,history,lock=''){
 const v=choose(list,c,history);
 const ranked=v.all.filter(p=>p.usable&&!p.chosen).sort((a,b)=>
  Number(b.goal===c.goal)-Number(a.goal===c.goal)||b.net-a.net||
  Number(b.status==='ready')-Number(a.status==='ready')||
  (a.date||'9999').localeCompare(b.date||'9999')||(a.cost??Infinity)-(b.cost??Infinity)||a.title.localeCompare(b.title,'ko'));
 const pinned=v.all.find(p=>p.ref===lock&&p.usable);
 const best=pinned||(!v.best?.chosen?v.best:null);
 return {...v,best,ranked,ties:v.ties.filter(x=>!x.chosen)};
}

const labels={
 opportunity:['준비 시간','참가비','참여 시간'],
 shopping:['배송 기간','구매가','월 유지비'],
 travel:['왕복 이동','1인 경비','여행 기간'],
 career:['편도 통근','월 교통비','연봉'],
 project:['초기 작업','초기 비용','월 운영비'],
 devops:['검수 시간','작업 비용','완료까지'],
 life:['소요 시간','초기 비용','월 이용료']
};
const units=d=>[d==='shopping'?'일':'분','원',({opportunity:'분',travel:'일',devops:'시간'})[d]||'원'];
const validEstimates=x=>Array.isArray(x)&&x.length===3&&x.every(n=>n===null||(Number.isSafeInteger(n)&&n>=0&&n<1e13));
const illustrative={
 shopping:[[2,59000,0],[1,129000,0],[12,49000,4900]],
 travel:[[80,45000,1],[240,210000,2],[50,75000,1]],
 career:[[0,0,60000000],[30,80000,57000000],[45,120000,65000000]],
 project:[[180,0,10000],[90,30000,0],[480,150000,50000]],
 devops:[[40,5000,2],[60,8000,3],[20,13000,1]],
 life:[[60,0,0],[20,49000,0],[5,0,19000]]
};
function metricValues(x){
 const [a,b,z]=x.estimates||[];
 return [x.domain==='opportunity'?(x.cost??a??null):a??null,b??null,z??null];
}
function fmtAmount(n,u){
 if(n==null)return '미확인';
 if(u==='분'&&n>=60)return Math.floor(n/60)+'시간'+(n%60?' '+n%60+'분':'');
 if(u==='원'&&n>=10000&&n%10000===0)return (n/10000).toLocaleString('ko-KR')+'만 원';
 return n.toLocaleString('ko-KR')+u;
}
function facts(x){
 const d=x.domain,values=metricValues(x);
 return labels[d].map((label,i)=>[i===0&&x.stage==='review'?'자료 검토':i===0&&x.ref==='dot'?'글 준비':label,(i===0&&values[i]>0?'약 ':'')+fmtAmount(values[i],units(d)[i])]);
}
function annual(p){
 const [,price,monthly]=metricValues(p);
 return p.domain==='shopping'&&price!=null&&monthly!=null?price+monthly*12:null;
}
function byMetric(arr,i){
 const value=p=>i===3?annual(p):metricValues(p)[i];
 return arr.slice().sort((a,b)=>(value(a)??Infinity)-(value(b)??Infinity));
}

