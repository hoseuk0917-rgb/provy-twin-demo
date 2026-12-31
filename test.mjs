import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const app=source('app.js');
const noop=()=>{};
const el={addEventListener:noop};
const ui={structuredClone,URL,addEventListener:noop,document:{querySelector:()=>el,addEventListener:noop}};
const api=runInNewContext(source('core.js')+'\n'+app.slice(0,app.lastIndexOf('remember(true);sync();'))+`
 ({discover,swipeStep,stepIndex,difference,domains,seeds,annual,byMetric,bestOrder,plan,duration,dotPrompt,start,aggregate,fresh,versionText,
   show(key,items,index=0){
    d=key;rotated=items[index]?.ref||'';
    const s=bestOrder(d,items,start,[]);
    return fields(s)+spotlight(s);
   },
   screens(key){d=key;return [home(),library(),compare()]},
   checked(){checks['dot소재 선정']=true;return schedule(current())}})`,ui);
const {domains,seeds,annual,byMetric,bestOrder,plan,duration,dotPrompt,start,aggregate,fresh,versionText}=api;
const opp=seeds('opportunity'),shop=seeds('shopping');
const choose=(x={})=>({kind:'choice',ref:shop[0].ref,domain:'shopping',up:[],down:[],action:'go',...x});
const shopping=(hist=[],items=shop)=>bestOrder('shopping',items,start,hist);
for(const key of Object.keys(domains))test(key+' · 세 화면의 일관성 및 시간 입력 제거',()=>{
 const items=seeds(key),a=bestOrder(key,items,start,[]);
 assert.equal(a.ranked.length,3);
 assert.equal(a.ranked[0].ref,bestOrder(key,[...items].reverse(),start,[]).ranked[0].ref);
 for(const x of a.ranked)assert.equal(x.parts.reduce((s,t)=>s+t[1],0),100);
 for(const html of api.screens(key)){
  assert.ok(html.includes(a.ranked[0].title));
  assert.doesNotMatch(html,/시간 제한|한도|분 초과|name="minutes"|undefined|NaN/);
 }
});
test('구매가와 연간 지출, 월 유지비 미확인',()=>{
 assert.deepEqual(Array.from(byMetric(shop,3),annual),[59000,107800,129000]);
 const pair=[75000,51000].map((price,i)=>({...shop[i],estimates:[2,price,null],tags:[],extra:null}));
 assert.equal(annual(pair[0]),null);
 assert.equal(shopping([],pair).best.ref,pair[1].ref);
 assert.equal(annual({...pair[1],estimates:[2,51000,0]}),51000);
 assert.equal(shopping([],pair.map(p=>({...p,estimates:[2,51000,null]}))).ties.length,2);
});
test('선택과 보류를 분리하고 중요 수치 반영',()=>{
 for(const action of ['skip','wait','go']){
  const r=shopping([choose({action})]);
  assert.equal(r.ranked.length,2);
  assert.equal((action==='go'?r.done:r.held)[0].ref,shop[0].ref);
 }
 assert.equal(shopping([choose()]).best.ref,shop[1].ref);
 assert.equal(shopping([choose({focus:'1년 지출'})]).best.ref,shop[2].ref);
 assert.equal(shopping([choose({domain:'travel',up:['해외 직구']})]).ranked.length,3);
});
test('최근 선택과 사용 후 평가',()=>{
 const recent=choose({ref:'a',up:['국내 AS']}),older=choose({ref:'b',down:['국내 AS']});
 const signal=rows=>shopping(rows).ranked.find(p=>p.ref===shop[0].ref).preference;
 assert.ok(signal([recent,older])>0&&signal([older,recent])<0);
 assert.ok(signal([choose({ref:'a',features:['국내 AS'],rating:-1})])<0);
 assert.equal(aggregate('travel',[recent]).count,0);
});
test('닷에게 선택한 후보와 허용된 집계만 전달',()=>{
 const log=[choose({up:['국내 AS','개별 기준'],focus:'구매가',reason:'개인 메모'})];
 const text=dotPrompt('shopping',shop.slice(0,2),log,true,'compare','');
 assert.match(text,/후보 2개/);assert.match(text,/구매가 낮은 순 중시 1회/);
 assert.match(text,/59,000원/);assert.doesNotMatch(text,/개별 기준|개인 메모|해외 구독형/);
 assert.doesNotMatch(dotPrompt('shopping',[],log,false,'find','구매가'),/국내 AS|우선 기준|국내 기본형/);
});
test('준비와 참여 시간 합산, 미확인, 목표와 정렬',()=>{
 const priority=(key,goal='smart')=>bestOrder('opportunity',opp,{...start,goal},[],'',key);
 assert.equal(priority('','resource').best.ref,'nim');
 assert.equal(priority('준비 시간').ranked[1].ref,'nim');
 assert.equal(priority('총 소요 시간').ranked[1].ref,'icst');
 assert.equal(duration(opp[1]),'총 예상 2시간 15분');
 assert.match(duration({...opp[0],estimates:[20,0,null]}),/미확인/);
 assert.doesNotMatch(app,/시간 제한|한도|name="minutes"|c\.minutes/);
});
test('결과물별 초안과 TXT 버전 보존',()=>{
 const drafts=['article','images','video'].map(m=>{
  const s={...start,medium:m};return fresh(plan(opp[0],s),s);
 });
 assert.deepEqual(drafts.map(d=>d.plan.cost),[20,60,150]);
 const old=drafts[0];old.body='편집한 글';old.completed=['소재 선정'];
 const txt=versionText(old);
 assert.match(txt,/예상 20분/);assert.match(txt,/편집한 글/);assert.match(txt,/\[완료\] 소재 선정/);
 assert.doesNotMatch(txt,/1시간|캡처|영상 편집/);
 assert.match(versionText(drafts[2]),/2시간 30분/);
 const html=api.checked();assert.match(html,/checked/);assert.match(html,/15분/);
});

test('분야 → 후보 바 → 상세 카드 순서 및 전체 분야별 선택',()=>{
 for(const k of Object.keys(domains)){
  const html=api.screens(k)[0];
  assert.ok(html.indexOf('class="areas"')<html.indexOf('class="candidateList"'));
  assert.ok(html.indexOf('class="candidateList"')<html.indexOf('id="candidateCard"'));
  assert.doesNotMatch(html,/data-act="another"/);
  const items=seeds(k);
  items.forEach((p,i)=>{
   const view=api.show(k,items,i);
   assert.ok(view.includes('data-id="'+p.ref+'" aria-controls="candidateCard" aria-pressed="true"'));
   assert.ok(view.includes('<h1>'+p.title+'</h1>'));
   assert.ok(view.includes('data-act="record" data-id="'+p.ref+'"'));
  });
 }
});
test('좌우 순환과 수직 스크롤, 미세 이동 구분',()=>{
 assert.equal(api.swipeStep(-110,12,390),1);
 assert.equal(api.swipeStep(110,9,390),-1);
 assert.equal(api.swipeStep(-125,180,390),0);
 assert.equal(api.swipeStep(15,3,390),0);
 assert.equal(api.stepIndex(0,-1,3),2);
 assert.equal(api.stepIndex(2,1,3),0);
 assert.equal(api.stepIndex(0,1,1),0);
 assert.equal(api.stepIndex(0,1,0),-1);
});
test('추천이 0개, 1개 또는 4개 이상이어도 탐색 일치',()=>{
 assert.doesNotMatch(api.show('shopping',[]),/candidateBar|nextCard/);
 assert.doesNotMatch(api.show('shopping',shop.slice(0,1)),/nextCard|prevCard/);
 const many=Array.from({length:9},(_,i)=>({...shop[0],ref:'id'+i,title:'제품 '+i}));
 const view=api.show('shopping',many,8);
 assert.equal(view.match(/class="candidateBar"/g).length,9);
 assert.match(view,/<h1>제품 8<\/h1>/);
 assert.match(view,/공동 1위/);
});
test('첫 후보와 비교하는 시간 및 금액 차이',()=>{
 assert.match(api.difference(shop[1],shop[0]),/배송 −1일.*1년 지출 \+7만 원/);
 assert.match(api.difference(opp[1],opp[0]),/총 소요 \+1시간 55분/);
 assert.equal(api.difference(shop[1],null),'');
 assert.equal(api.difference({...shop[1],estimates:[null,null,null]},shop[0]),'');
});

const scoutRun=(who='dev',settings={},skips=[],rows=[])=>api.discover(who,{context:'',type:'all',goal:'fit',history:false,...settings},skips,rows);
test('동일 후보에서 가상 프로필별 첫 추천이 다르고 공개 의무는 상금보다 우선한다',()=>{
 for(const [who,key] of Object.entries({dev:'dot27',student:'idea',founder:'pilot',creator:'video'})){
  assert.equal(scoutRun(who).ranked[0].key,key);
  const cash=scoutRun(who,{goal:'cash'});
  assert.ok(cash.excluded.find(x=>x.key==='code').blocks.some(s=>s.includes('소스 공개')));
  assert.ok(cash.ranked.every(x=>x.mins<=cash.limit&&x.key!=='code'&&x.draft));
 }
});
test('재발굴은 같은 후보를 빼도 거절 이유에 따라 다음 순위가 바뀐다',()=>{
 const retry=why=>scoutRun('dev',{},[{key:'dot27',why}]).ranked;
 assert.equal(retry('quick')[0].key,'note');
 assert.equal(retry('money')[0].key,'test');
 assert.ok(retry('money').every(x=>x.key!=='dot27'));
 assert.equal(scoutRun().ranked[0].key,'dot27');
});
test('시간·유형과 결과 없음 처리',()=>{
 assert.equal(scoutRun('dev',{context:'오늘 10분 가능'}).ranked.length,0);
 assert.equal(scoutRun('student',{context:'1시간 가능'}).limit,60);
 assert.equal(scoutRun('dev',{context:'4시간 가능'}).limit,60);
 assert.ok(scoutRun('student',{type:'gov'}).ranked.every(x=>x.types.includes('gov')));
});
test('기본 기준 집계는 선택한 경우만 적용하고 메모와 사용자 기준은 공유하지 않는다',()=>{
 const rows=[{domain:'opportunity',kind:'choice',up:['제품 검증','비밀기준'],down:[],memo:'숨긴메모'}];
 const pos=history=>scoutRun('dev',{history},[],rows).ranked.findIndex(x=>x.key==='test');
 assert.ok(pos(true)<pos(false));
 const prompt=include=>api.dotPrompt('opportunity',[],rows,include,'find','');
 assert.doesNotMatch(prompt(false),/제품 검증|비밀기준|숨긴메모/);
 assert.match(prompt(true),/제품 검증/);
 assert.doesNotMatch(prompt(true),/비밀기준|숨긴메모/);
});
test('발굴 · 구두점, 붙여쓰기, 복합 시간 및 0분',()=>{
 for(const [context,want] of [['가용시간:10분 가능',10],['가용 시간：10분',10],['오늘 1시간 30분 가능',90],['2시간5분 남음',125],['0분 가능',0],['1.5시간 가능',90],['마감 30분 전',360]]){
  assert.equal(scoutRun('student',{context}).limit,want,context);
 }
 assert.equal(scoutRun('dev',{context:'1시간 30분 가능'}).limit,60);
});
test('발굴 · 첫 추천을 거절한 뒤 네 프로필 모두 재활용 근거와 다음 후보가 달라진다',()=>{
 for(const who of ['dev','student','founder','creator']){
  const key=scoutRun(who).ranked[0].key;
  const retry=why=>scoutRun(who,{},[{key,why}]).ranked;
  const reuse=retry('reuse')[0];
  assert.notEqual(reuse.key,retry('quick')[0].key,who);
  assert.ok(reuse.why.some(x=>x.includes('활용')),who);
  assert.equal(retry('quick')[0].mins,15);
 }
});

// Exercise the same handlers as the modal without navigation or network access.
function makeTour(){
 return runInNewContext(source('core.js')+'\n'+app.slice(0,app.lastIndexOf('remember(true);sync();'))+`
 let screen;
 popup=(title,html)=>{screen=html};
 ({switchTo:changeProfile, settings:()=>scout, journey, findNow,setScopes,disconnectMock,scoutPrompt,
   start(){scoutStart();return screen},setRows(rows){log=rows},
   list(){results();return screen},
   finish(){reflection();return screen},
   compare(goal){contestCompare(goal,'results');return screen}})
 `,{...ui});
}
test('발굴 · 프로필 전환 시 작업 요약, 공유 동의, 제외와 초안을 분리한다',()=>{
 const t=makeTour();
 Object.assign(t.settings(),{history:true,context:'가용시간:10분',type:'gov',connected:true});
 t.journey().skips.push({key:'micro',why:'money'});
 t.journey().draft_dot27='개인 초안';
 t.switchTo('student');
 assert.equal(t.settings().context,'');
 assert.equal(t.settings().history,false);
 assert.equal(t.settings().connected,false);
 assert.equal(t.settings().type,'all');
 assert.equal(t.journey().skips.length,0);
 assert.equal(t.journey().draft_dot27,undefined);
 t.switchTo('dev');
 assert.equal(t.findNow().limit,10);
 assert.equal(t.journey().draft_dot27,'개인 초안');
});
test('실제 공고 비교 · 탭을 바꿔도 발굴 유형과 시간, 직접 제외를 유지한다',()=>{
 const t=makeTour();
 t.settings().context='가용시간:10분';
 for(const goal of ['cash','award','fit']){
  const html=t.compare(goal);
  assert.match(html,/닷생자랑 제외/);
  assert.doesNotMatch(html,/시간 조건 충족|준비 시간 조건에 맞아요/);
 }
 t.settings().context='';
 t.journey().skips.push({key:'dot27',why:'money'});
 assert.match(t.compare('fit'),/직접 제외/);
 t.settings().type='gov';
 const html=t.compare('cash');
 assert.equal(html.match(/<article/g).length,3);
 assert.doesNotMatch(html,/닷생자랑/);
});
test('모든 적합 후보에 초안과 재발굴 경로를 제공하고 전체 순위 변화를 표시한다',()=>{
 const t=makeTour();
 for(const who of ['student','founder','creator','dev']){
  t.switchTo(who);
  const html=t.list(),rows=t.findNow().ranked;
  assert.equal(html.match(/data-act="assign"/g).length,rows.length);
  assert.equal(html.match(/data-act="reject"/g).length,rows.length);
  if(rows.length>3)assert.match(html,/moreOffers/);
 }
 t.journey().previous=t.findNow().ranked;
 t.journey().skips.push({key:'dot27',why:'money'});
 assert.match(t.list(),/앱 사용성 리포트<\/span><small>4위 → 1위/);
});
test('체험 마무리 · 실제 선택 전, 재추천, 후보 없음, 프로필 전환을 구분한다',()=>{
 const t=makeTour();
 assert.doesNotMatch(t.finish(),/더 알아갔어요|finalMetric/);
 t.journey().previous=t.findNow().ranked;
 t.journey().skips.push({key:'dot27',why:'money'});
 const html=t.finish();
 assert.match(html,/현금 상금/);
 assert.match(html,/앱 사용성 리포트/);
 assert.match(html,/4위<\/span> → 1위/);
 assert.match(html,/실제 닷 계정은 바뀌지 않아요/);
 t.settings().context='10분 가능';
 assert.doesNotMatch(t.finish(),/finalPick|더 알아갔어요/);
 t.switchTo('student');
 assert.doesNotMatch(t.finish(),/현금 상금|더 알아갔어요/);
});
test('첫 추천 유지 시 이동 수치를 표시하지 않는다',()=>{
 const t=makeTour();
 t.journey().previous=t.findNow().ranked;
 t.journey().skips.push({key:'note',why:'reuse'});
 assert.match(t.finish(),/1위 유지/);
 assert.doesNotMatch(t.finish(),/→ 1위/);
});
test('닮다 · 체험과 개발 기록을 유지하고 영상 다운로드 경로는 제거한다',()=>{
 const html=api.screens('shopping')[0];
 assert.match(html,/닮다 DALM/);
 for(const action of ['tour','browseAll','making'])assert.ok(html.includes('data-act="'+action+'"'));
 assert.doesNotMatch(html+source('index.html'),/Provy Twin|<video|as="video"|영상 다운로드|\.mp4/i);
 assert.doesNotMatch(app+source('style.css'),/demoDownload|DALM\.mp4/i);
});
test('모의 연결 전에는 권한 확인부터 하고 실제 주소나 입력창을 열지 않는다',()=>{
 const t=makeTour(),page=t.start();
 assert.match(page,/https:\/\/demo\.dalm\.invalid\/mcp/);
 assert.match(page,/가짜 주소/);
 assert.doesNotMatch(page,/href=|type="(text|password)"|leadOffer/);
 assert.doesNotMatch(page,/id="grant-history" checked/);
 assert.equal(t.scoutPrompt(),'');
 assert.match(source('index.html'),/connect-src 'none'/);
 t.setScopes({project:true,history:false,preference:true});
 assert.match(t.start(),/leadOffer/);
 t.switchTo('student');
 assert.match(t.start(),/grant-project/);
});
test('선택 이력은 별도 동의한 기본 집계만 사용하고 해제하면 다시 빼야 한다',()=>{
 const t=makeTour();
 t.setRows([{domain:'opportunity',kind:'choice',up:['제품 검증','비밀기준'],down:[],memo:'숨긴메모'}]);
 for(const history of [false,true,false]){
  t.setScopes({project:true,preference:true,history});
  const guide=t.scoutPrompt(),why=t.findNow().ranked.find(x=>x.key==='test').why;
  assert.doesNotMatch(guide,/숨긴메모|비밀기준/);
  assert.equal(guide.includes('제품 검증'),history);
  assert.equal(why.includes('선택 이력 선호'),history);
 }
});
test('프로젝트·거절 이유를 철회하면 시간과 순위와 요청문에 남지 않고 직접 제외만 유지한다',()=>{
 const t=makeTour();
 t.switchTo('student');
 t.setScopes({project:true,preference:true,history:false});
 t.settings().context='테스트요약 30분 가능';
 t.journey().skips.push({key:'note',why:'money'});
 assert.equal(t.findNow().limit,30);
 assert.match(t.scoutPrompt(),/현금 상금/);
 assert.match(t.scoutPrompt(),/테스트요약/);
 t.journey().previous=t.findNow().ranked;
 t.setScopes({project:false,preference:false,history:false});
 assert.equal(t.findNow().limit,60);
 assert.equal(t.settings().context,'');
 assert.equal(t.journey().previous,null);
 assert.equal(t.journey().skips[0].why,'');
 assert.ok(t.findNow().excluded.some(x=>x.key==='note'&&x.blocks.includes('직접 제외')));
 assert.doesNotMatch(t.scoutPrompt()+t.list()+t.finish(),/정책 제안서|테스트요약|현금 상금 반영|undefined|더 알아갔어요/);
 t.disconnectMock();
 assert.equal(t.scoutPrompt(),'');
 assert.match(t.start(),/grant-history/);
 assert.doesNotMatch(t.start(),/ checked/);
});
test('프로젝트 권한을 다시 허용하면 기본 우선 기준은 복구하되 이전 요약과 거절 이유는 복구하지 않는다',()=>{
 const t=makeTour(),grant=project=>t.setScopes({project,history:false,preference:true});
 grant(true);
 t.settings().context='비공개 요약';
 t.journey().skips.push({key:'note',why:'reuse'});
 grant(false);
 assert.equal(t.settings().goal,'quick');
 grant(true);
 assert.equal(t.settings().goal,'fit');
 assert.equal(t.journey().skips[0].why,'');
 assert.doesNotMatch(t.scoutPrompt(),/비공개 요약/);
});
