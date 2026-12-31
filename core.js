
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
Object.assign(traits,{
 shopping:traits.shopping.concat('교환 불편','보증 불확실'),
 travel:traits.travel.concat('날씨 적합','기상 변수','이동 불편'),
 career:traits.career.concat('경력 연계','유연 근무'),
 opportunity:traits.opportunity.concat('후속 의무','선정 가능성 높음','추가 서류'),
 project:traits.project.concat('실현 가능성 높음','기술 의존성'),
 devops:traits.devops.concat('민감 정보','고비용 연산'),
 life:traits.life.concat('피로도 낮음','피로도 높음')
});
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
const start={medium:"article",day:dayFromNow(0),goal:'smart',story:true,noLive:false};
const samples=[
 {ref:'dot',title:'AI 활용 경험 공유',type:'글쓰기',project:'개인 블로그',goal:'finish',date:dayFromNow(1),format:'글 한 편',estimates:[20,0,0],tags:['기존 결과물 활용','개인 참가','공개 포트폴리오'],fact:'도구를 써 본 경험을 짧은 글로 소개합니다.',why:'이미 해 본 작업을 활용해 빠르게 쓸 수 있어요.',ask:'공개할 내용에 개인정보가 있는지 확인하세요.'},
 {ref:'icst',title:'앱 사용성 테스트',type:'체험',project:'앱 개선',goal:'dev',date:dayFromNow(4),format:'테스트 계획',estimates:[45,0,90],tags:['제품 검증','개인 참가'],tasks:[['테스트할 기능 선정',15],['시나리오 작성',30]],fact:'사용자와 함께 앱의 핵심 흐름을 점검합니다.',why:'짧은 시나리오로 앱 사용 중 막히는 곳을 찾을 수 있어요.',ask:'테스트에 참여할 사람과 일정을 확인하세요.'},
 {ref:'nim',title:'개발 도구 체험 교육',type:'교육',project:'개발 실습',goal:'resource',date:dayFromNow(7),format:'교육 신청서',estimates:[30,15000,120],tags:['개발 자원','교육·멘토링','비용 부담'],tasks:[['실습 환경 확인',10],['참가 동기 작성',20]],fact:'예제 앱을 만들면서 새로운 도구를 익혀요.',why:'개발 환경과 실습 자료를 함께 이용할 수 있어요.',ask:'필요한 사양과 교육비를 미리 확인하세요.'}
].map(p=>({...p,domain:'opportunity',source:'가상 예시',stage:'ok',url:'',example:true}));
const examples={
 shopping:[['국내 기본형',1,2,6],['고성능 모델',1,3,4,6],['해외 구독형',0,10,11]],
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
const media={article:'글 한 편',images:'글 + 캡처 2장',video:'글 + 캡처 + 영상'};
function plan(x,c,log=[]){
 const isDot=x.ref==='dot',review=x.stage==='review';
 const chosen=log.find(v=>v.ref===x.ref&&v.domain===x.domain&&v.kind==='choice');
 let tasks=x.tasks||[['자료 준비와 초안 작성',x.cost]],format=x.format||'지원 초안';
 let shift=review?'자격 확인 전에는 공개 자료만 검토합니다.':'준비 시간과 실제 참여 시간은 따로 표시해요.';
 if(isDot){
  tasks=[['소재 선정',5],['공유할 문구 다듬기',10],['내용 검토',5]];
  format=media[c.medium]||media.article;
  if(['images','video'].includes(c.medium)){tasks.push(['비교 화면 두 장 캡처',20],['개인정보 노출 확인',10],['화면 설명 붙이기',10])}
  if(c.medium==='video'){tasks.push(['변경 과정 녹화',20],['영상 편집과 자막',50],['재생과 공개 범위 확인',20])}
  shift='작업실에서 글, 캡처, 영상 구성별 예상 시간을 보고 고를 수 있어요.';
 }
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
 return {...p,status:review?'check':'ready',usable:true,reason:x.why};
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
 return labels[d].map((label,i)=>[i===0&&x.stage==='review'?'자료 검토':i===0&&x.ref==='dot'?(x.cost>20?'글·자료 준비':'글 준비'):label,(i===0&&values[i]>0?'약 ':'')+fmtAmount(values[i],units(d)[i])]);
}
function duration(p){
 if(p.domain!=='opportunity')return '';
 const [prep,,attend]=metricValues(p);
 if(prep==null||attend==null)return '총 소요 시간 미확인';
 return '총 예상 '+fmtAmount(prep+attend,'분');
}
function annual(p){
 const [,price,monthly]=metricValues(p);
 return p.domain==='shopping'&&price!=null&&monthly!=null?price+monthly*12:null;
}
function byMetric(arr,i){
 const value=p=>metric(p,i);
 return arr.slice().sort((a,b)=>(value(a)??Infinity)-(value(b)??Infinity));
}


function automatic(day){return {...start,day}}

// Each domain uses its own signals. Missing numbers never stand for free or instant.
const profiles={
 shopping:{cost:[[3,1]],time:[[0,1]],benefit:[1,2,3,4,5,7,8],risk:[9,10,11,12,13],focus:['1년 지출','배송 기간','구매가','월 유지비']},
 travel:{cost:[[1,1]],time:[[0,1]],benefit:[1,2,3,4,6,7,8,11],risk:[9,10,12,13],focus:['1인 경비','왕복 이동']},
 career:{cost:[[1,1]],time:[[0,1]],benefit:[1,2,4,5,6,7,10,11],risk:[8,9],focus:['연봉','편도 통근','월 교통비']},
 project:{cost:[[1,1],[2,12]],time:[[0,1]],benefit:[0,2,3,4,5,8,9],risk:[6,7,10],focus:['초기 작업','초기 비용','월 운영비']},
 devops:{cost:[[1,1]],time:[[0,1],[2,60]],benefit:[0,1,2,3],risk:[4,5,6,7,9,10],focus:['검수 시간','작업 비용','완료까지']},
 life:{cost:[[1,1],[2,12]],time:[[0,1]],benefit:[1,3,4,5,6,9],risk:[7,8,10],focus:['소요 시간','초기 비용','월 이용료']},
 opportunity:{cost:[[1,1]],time:[[0,1],[2,1]],benefit:[0,1,3,4,5,6,7,14,15,17],risk:[8,9,10,11,12,13,16,18],focus:['총 소요 시간','준비 시간','참가비','참여 시간']}
};
// Additional facts are optional. Unknown facts stay visible as such.
const extraFields={
 shopping:['보증 기간','개월'],travel:['숙박비 포함 여부',''],career:['주당 재택','일'],
 project:['유지보수 시간 / 월','시간'],devops:['예상 토큰','토큰'],life:['약정 기간','개월'],opportunity:['후속 의무','']
};
const extraExamples={shopping:[12,24,null],travel:['해당 없음','포함','해당 없음'],career:[5,0,1],project:[3,1,12],devops:[15000,26000,42000],life:[0,0,12],opportunity:['없음','의견 제출','실습 과제']};
const extraValue=p=>p.extra==null||p.extra===''?'미확인':typeof p.extra==='string'?p.extra:fmtAmount(p.extra,extraFields[p.domain][1]);
function seeds(d){
 if(d==='opportunity')return samples.map((x,i)=>({...x,extra:extraExamples[d][i]}));
 return examples[d].map(([title,...ids],i)=>({domain:d,title,ref:'example-'+d+i,tags:ids.map(j=>traits[d][j]),example:true,estimates:illustrative[d][i],extra:extraExamples[d][i]}));
}
function metric(p,i){return i===4?bundle(p,profiles.opportunity.time):i===3?annual(p):metricValues(p)[i]}
function bundle(p,keys){
 const parts=keys.map(([i,n])=>metric(p,i)==null?null:metric(p,i)*n);
 return parts.includes(null)?null:parts.reduce((a,b)=>a+b,0);
}
function relative(pool,read,higher=false){
 const vals=pool.map(read).filter(v=>v!=null);
 const lo=Math.min(...vals),hi=Math.max(...vals);
 return p=>{
  const v=read(p);
  if(v==null||lo===hi)return null;
  return higher?(v-lo)/(hi-lo):(hi-v)/(hi-lo);
 };
}
function priorityIndex(domain,key){
 return key==='총 소요 시간'?4:key==='1년 지출'?3:labels[domain].indexOf(key);
}
function bestOrder(domain,list,c,history,lock='',priority=''){
 const rules=profiles[domain], choices=history.filter(x=>x.domain===domain&&x.kind==='choice');
 const parsed=list.map(x=>{
  const chosen=choices.find(y=>y.ref===x.ref);
  const p=domain==='opportunity'?plan(x,c,history):{...x,chosen,usable:true,...signals(domain,x.tags,history)};
  return {...p,paused:!!chosen&&chosen.action!=='go',done:chosen?.action==='go'};
 });
 const active=parsed.filter(x=>x.usable&&!x.paused);
 const reference=active.filter(x=>!x.done);
 const purchaseOnly=domain==='shopping'&&reference.filter(x=>annual(x)!=null).length<2;
 const cost=relative(reference,p=>purchaseOnly?metric(p,1):bundle(p,rules.cost));
 const time=relative(reference,p=>bundle(p,rules.time));
 const wage=relative(reference,p=>metric(p,2),true);
 const extra=relative(reference,p=>typeof p.extra==='number'?p.extra:null,['shopping','career'].includes(domain));
 const i=priorityIndex(domain,priority);
 const numeric=relative(reference,p=>metric(p,i),priority==='연봉');
 const learnedMetrics=rules.focus.map(s=>[s,relative(reference,p=>metric(p,priorityIndex(domain,s)),s==='연봉')]);
 const has=(p,ids)=>p.tags.filter(t=>ids.includes(traits[domain].indexOf(t)));
 const fit=relative(reference,p=>p.date?Date.parse(p.date):null);
 for(const p of active){
  const pros=has(p,rules.benefit),risks=has(p,rules.risk);
  const benefits=pros.length?Math.min(1,0.5+pros.length/6):null;
  const positives=[benefits,domain==='career'?wage(p):null,extra(p)].filter(v=>v!=null);
  const benefit=positives.length?positives.reduce((a,b)=>a+b)/positives.length:null;
  const risk=risks.length?Math.max(0,0.5-risks.length/5):null;
  let net=0;
  p.purchaseOnly=purchaseOnly;p.learnedFocus="";
  choices.filter(r=>r.up.length||r.down.length||r.focus||r.rating).forEach((r,j)=>{
   const decay=1/(1+j/6);
   const tags=p.tags.filter(t=>r.up.includes(t)).length-p.tags.filter(t=>r.down.includes(t)).length;
   const affinity=r.rating&&r.action==='go'&&r.ref!==p.ref&&r.features?.length?
    r.features.filter(t=>p.tags.includes(t)).length/r.features.length*r.rating*0.5:0;
   const focus=learnedMetrics.find(([key])=>key===r.focus)?.[1](p);
   if(!p.learnedFocus&&focus!=null&&focus!==0.5)p.learnedFocus=r.focus;
   net+=decay*(tags+affinity+(focus==null?0:2*focus-1));
  });
  const match=c.goal!=='smart'&&c.goal===p.goal;
  const context=i>=0?numeric(p):domain==='opportunity'?(match?1:fit(p)):null;
  p.parts=[
   ['선택 이력',30,net?0.5+0.5*Math.tanh(net):null],
   ['예상 비용',20,cost(p)],['기대효과',20,benefit],['시간',15,time(p)],
   ['부담·위험',10,risk],['현재 조건',5,context]
  ];
  p.totalScore=p.parts.reduce((n,[,w,v])=>n+w*((v??0.5)-0.5),0);
  p.focusValue=i>=0?metric(p,i):null;
  p.group=Number(p.ref===lock)*4+Number(match)*2;
  p.pros=pros;p.risks=risks;p.preference=net;
 }
 const cmp=(a,b)=>b.group-a.group||
  (i<0?0:((a.focusValue==null)-(b.focusValue==null)||(priority==='연봉'?-1:1)*(a.focusValue-b.focusValue)))||
  b.totalScore-a.totalScore;
 const ordered=active.sort((a,b)=>cmp(a,b)||a.title.localeCompare(b.title,'ko'));
 const ranked=ordered.filter(p=>!p.done),held=parsed.filter(x=>x.paused||!x.usable);
 const done=ordered.filter(p=>p.done);
 const ties=ranked.filter(p=>!cmp(p,ranked[0]));
 return {all:[...ranked,...done,...held],ordered,ranked,held,done,ties,best:ties.length===1?ranked[0]:null};
}
function factsText(p){
 const extra=extraFields[p.domain][1]?extraFields[p.domain][0]+' '+extraValue(p):'';
 return [...facts(p).map(x=>x.join(' ')),duration(p),extra,...(p.domain==='shopping'?['1년 지출 '+fmtAmount(annual(p),'원')]:[]),...(p.date?['마감 '+p.date]:[])].filter(Boolean).join(' · ');
}
function dotPrompt(domain,selection,history,include,task,focus){
 const factors=include?aggregate(domain,history).factors.map(x=>x.factor+' (선호 '+x.prefer+'회, 기피 '+x.avoid+'회)'):[];
 if(include)for(const key of profiles[domain].focus){
  const count=history.filter(x=>x.domain===domain&&x.kind==='choice'&&x.focus===key).length;
  if(count)factors.push(key+' '+(key==='연봉'?'높은 순':'낮은 순')+' 중시 '+count+'회');
 }
 const request=task==='find'?'새 후보 3개를 찾아 줘.':selection.length===1?'선택한 후보 한 개를 검토해 줘.':'선택한 후보 '+selection.length+'개를 비교해 줘.';
 return [domains[domain]+' 분야에서 '+request,include&&focus?'우선 기준은 '+focus+'.':'',
  factors.length?'내 선택 기준은 '+factors.join(', ')+'.':'',
  ...selection.map((p,i)=>(i+1)+'. '+p.title+(p.example?' (가상 예시)':'')+' — '+factsText(p)),
  labels[domain].concat(extraFields[domain][0]).join(', ')+' 항목과 장단점을 정리해 줘. 모르는 정보는 미확인으로 표시해 줘.'].filter(Boolean).join('\n');
}

