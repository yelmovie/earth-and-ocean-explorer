// Each activity is a learning decision with observable evidence, not a click counter.
const choice=(id,title,prompt,options,answer,clue,art='')=>({id,type:'choice',title,prompt,options:options.map((label,i)=>({id:String(i),label})),answer:String(answer),clue,art});
const multi=(id,title,prompt,options,answer,clue,art='')=>({...choice(id,title,prompt,options,0,clue,art),type:'multi',answer:answer.map(String)});
const sort=(id,title,prompt,bins,items,clue,art='')=>({id,type:'sort',title,prompt,bins:bins.map(([id,label])=>({id,label})),items:items.map(([id,label,answer])=>({id,label,answer})),clue,art});
const match=(...args)=>({...sort(...args),type:'match'});
const order=(id,title,prompt,items,answer,clue,art='',before=[])=>({id,type:'order',title,prompt,items:items.map(([id,label])=>({id,label})),answer,clue,art,before});
export const challenges={
1:[
multi('air-find','보이지 않아도 있는 공기','대기에 대한 설명을 두 가지 골라요.',['구름이 없는 맑은 날에도 있어요','구름이 없는 곳에는 없어요','지구를 둘러싼 공기예요','바닷속 물만을 말해요'],[0,2],'구름이 보이지 않는 맑은 날에도 숨을 쉴 수 있는 까닭을 생각해요.','atmosphere'),
match('earth-words','관측소 설명판','세 설명을 알맞은 말과 연결해요.',[['land','육지'],['sea','바다'],['air','대기']],[['a','산과 평지처럼 땅으로 이루어진 곳','land'],['b','넓은 바닷물이 이어진 곳','sea'],['c','지구를 둘러싼 공기','air']],'설명마다 땅, 물, 공기 가운데 무엇을 말하는지 먼저 찾아봐요.','earth-layers'),
choice('island-new','새로운 섬에서','섬에 도착해 흙과 바위를 밟았어요. 내가 서 있는 이곳은 무엇일까요?',['바다로 둘러싸였으니 바다예요','섬의 땅은 육지예요','작은 섬은 육지도 바다도 아니에요'],1,'섬을 둘러싼 물과 지금 발로 밟고 선 땅을 나눠서 봐요.','island'),
choice('sample-new','친구의 생각을 살펴봐요','친구가 육지 세 곳만 보고 “지구는 육지가 더 넓어!”라고 해요. 뭐라고 말해 줄까요?',['지구에는 바다가 없어요','맞아요, 지구 전체도 육지가 더 넓어요','바다도 살펴보고 지구 전체 넓이로 견줘 봐요'],2,'친구가 핀을 꽂은 곳은 지도에서 얼마나 될까요? 핀이 없는 넓은 곳도 살펴봐요.','friend-pins')],
2:[
order('lab-order','실험 순서 복구','먼저 할 일부터 차례로 실험 카드를 눌러요.',[['d','남은 물질을 비교해요'],['b','물의 양과 가열 세기를 맞춰요'],['a','무엇이 남을지 예상해요'],['c','같은 시간 가열하고 함께 끝내요']],['a','b','c','d'],'2장 실험실을 떠올려요. 가열판을 켜기 전에 무엇을 했고, 끈 뒤에 무엇을 했나요?','lab',[['a','c'],['b','c'],['c','d']]),
multi('residue-look','남은 흔적을 읽어요','이번 가열 실험의 전후 기록으로 알 수 있는 설명 두 가지를 골라요.',['바닷물 쪽에 흰 물질이 더 뚜렷하게 남아요','맑은 물에는 어떤 물질도 녹지 않아요','가열 전에는 녹아 있던 물질이 잘 안 보여요','가열 장치가 소금을 새로 만들어요'],[0,2],'가열하기 전 그릇과 가열한 뒤 그릇을 차례로 떠올려요. 무엇이 달라졌나요?','residue'),
choice('unknown-water','염전에 쌓인 소금','염전에서는 바닷물을 얕게 가두고 햇볕과 바람으로 물을 증발시켜요. 흰 소금이 쌓이는 까닭은 무엇일까요?',['바닷물에 녹아 있던 소금이 남았어요','햇볕이 소금을 새로 만들었어요','염전 바닥의 흙이 소금으로 변했어요'],0,'2장 실험에서 물이 증발한 뒤 그릇 바닥에 무엇이 보였는지 떠올려요.','salt-field'),
choice('heat-fix','이번에는 가열 세기','물의 양은 같지만 바닷물만 더 세게 가열했어요. 필요하면 가열판을 고친 뒤 다시 관찰해요.',['공정하게 비교했으니 그대로 기록해요','가열 세기도 같게 해서 다시 관찰해요','물의 이름만 바꾸어요'],1,'2장 실험에서 두 그릇의 무엇과 무엇을 똑같이 맞췄는지 떠올려요.','lab')],
3:[
sort('coast-material','무엇으로 이루어졌지?','관찰 특징을 재료에 따라 나누어요.',[['sand','모래'],['rock','바위']],[['a','작은 모래 알갱이가 펼쳐져요','sand'],['b','단단한 면이 가파르게 서 있어요','rock'],['c','큰 바위 안에 빈 공간이 있어요','rock'],['d','손가락 사이로 흩어지는 고운 알갱이예요','sand']],'색이 비슷해도 재료가 달라요. 모래 알갱이와 단단한 바위 면을 구분해요.','coast-material'),
multi('coast-safety','안전한 탐사길','현장에서 지킬 약속 두 가지를 골라요.',['절벽 가장자리로 다가가요','안전한 길에서 모양을 살펴봐요','어두운 동굴 안으로 혼자 들어가요','위험한 곳은 사진 자료로 조사해요'],[1,3],'고른 행동을 하면 다칠 수 있는지 하나씩 따져 봐요.','coast-safety'),
choice('new-cliff','처음 보는 해안','처음 보는 바닷가 사진이에요. 어떤 지형인지 알 수 있는 곳에 틀을 맞춰 찍어요.',['동굴','절벽','모래사장'],1,'높고 가파른 바위 면인지, 안쪽 공간인지, 모래인지 비교해요.','cliff-new'),
choice('coast-claim','사진의 설명을 고쳐요','친구가 바닷가는 모두 모래사장이라고 해요. 친구의 생각을 바로잡으려면 어떤 기록을 보여 줄까요?',['바닷가를 한 장만 찍은 사진','모래·가파른 바위·빈 공간이 담긴 여러 사진','사진의 색깔만 적은 기록'],1,'친구는 바닷가를 몇 곳이나 봤을까요? 3장에서 찍은 사진들을 떠올려요.','coast')],
4:[
order('time-order','관측 기록을 시간순으로','기록 사진이 섞였어요. 이른 시각부터 사진을 눌러 차례로 놓아요.',[['noon','18:00 물이 낮은 장면'],['dawn','06:00 물이 낮은 장면'],['morning','12:00 물이 높은 장면']],['dawn','morning','noon'],'물이 낮은 사진끼리도 시각이 다를 수 있어요. 시간과 물 높이를 따로 살펴봐요.','tide'),
sort('water-scenes','같은 바위의 모습','물 높이가 높을 때와 낮을 때의 모습을 나누어요.',[['high','물 높이가 높을 때'],['low','물 높이가 낮을 때']],[['rock','바위의 드러난 부분이 작아요','high'],['wide','갯벌이 더 넓게 드러나요','low'],['path','잠겼던 낮은 길이 드러나요','low'],['pole','기둥의 더 높은 곳에 물이 닿아요','high']],'바위와 기둥은 움직이지 않아요. 물이 높을 때 바위가 더 잠길지, 더 드러날지 그림에서 찾아봐요.','tide'),
choice('outgoing-proof','반대 변화도 관측해요','A 12:00, B 18:00 두 그림에 물 높이 선을 하나씩 그어, 물이 어떻게 변했는지 견줘요.',['물이 들어오는 밀물','물이 빠지는 썰물','바위가 사라진 것'],1,'A 그림과 B 그림을 차례로 봐요. 물 높이와 드러난 바위가 어떻게 달라졌나요?','outgoing'),
multi('tide-safety','물이 들어오면','갯벌 탐사 중 물이 들어와요. 안전한 행동 두 가지를 골라요.',['안내에 따라 안전한 길로 돌아가요','낮은 바위에서 계속 놀아요','가기 전에 그날 그곳의 물때와 안내를 어른과 확인해요','게임 속 시각만 믿고 바다에 가요'],[0,2],'바다에 가기 전에 할 일 하나, 물이 들어올 때 할 일 하나를 찾아봐요.','tide-safety')],
5:[
match('life-match','생김새가 하는 일','갯벌 생물의 생김새는 어떤 일을 도울까요? 설명을 알맞은 그림과 연결해요.',[['crab','게의 집게발'],['skipper','짱뚱어의 솟은 눈'],['reed','갈대의 뿌리']],[['claw','진흙에서 먹이를 골라 입으로 가져가요','crab'],['eyes','진흙에 몸을 붙인 채 다가오는 새를 알아채요','skipper'],['roots','밀물이 밀려와도 제자리를 지켜요','reed']],'가까이에서 본 생김새를 떠올려요. 움직이지 않는 식물도 생물이에요.','life'),
sort('protect-sort','관찰자의 선택','갯벌을 지키는 행동과 해치는 행동으로 나누어요.',[['keep','갯벌을 지켜요'],['harm','갯벌을 해쳐요']],[['watch','거리를 두고 생물을 관찰해요','keep'],['trash','내 쓰레기는 되가져가요','keep'],['dig','생물의 구멍을 모두 파헤쳐요','harm'],['catch','보이는 생물을 전부 잡아요','harm']],'갯벌은 살아가는 생물의 집이에요. 관찰 뒤에도 생물과 집이 남아야 해요.','mudflat-protect'),
choice('new-friend','친구를 설득해요','친구가 갯벌을 비어 있는 땅이라고 해요. 어떻게 하면 좋을까요?',['우리 도감의 생물과 특징을 보여 주어요','무조건 틀렸다고만 말해요','갯벌 사진을 보지 못하게 해요'],0,'5장에서 갯벌을 살펴보며 무엇을 찾았는지 떠올려요.','mudflat-life'),
match('poster-build','보호 안내판 만들기','갯벌 입구에 세울 안내판이에요. 문장마다 알맞은 자리를 찾아 연결해요.',[['claim','우리의 주장'],['proof','관찰한 증거'],['action','함께 할 행동']],[['protect','갯벌은 빈 땅이 아니라 생물들의 집이에요','claim'],['observed','작은 구멍마다 게가 드나드는 것을 봤어요','proof'],['promise','구멍을 밟지 않게 정해진 길로만 다녀요','action']],'왜 지켜야 하는지는 우리가 본 생물로 말하고, 함께 할 수 있는 일을 하나 정해요.','poster')]
};
// Shown after a correct answer so the key idea stays with the learner.
const why={
'air-find':'대기는 지구를 둘러싼 공기예요. 구름이 없는 맑은 날에도 늘 있어요.',
'earth-words':'지구 표면은 육지와 바다로 이루어지고, 그 둘레를 대기가 감싸요.',
'island-new':'섬은 바다로 둘러싸여 있지만, 발을 딛는 땅은 육지예요.',
'sample-new':'친구가 고른 세 곳은 지구의 작은 부분이에요. 지구 전체 넓이로 견주면 바다가 더 넓어요.',
'lab-order':'예상과 조건 맞추기는 어느 쪽이 먼저여도 돼요. 둘 다 가열 전에 마치고 같은 양·세기·시간으로 가열해 함께 끝낸 뒤 비교해요.',
'residue-look':'물이 증발하면 녹아 있던 물질이 남아요. 바닷물에는 소금 등이 더 많이 녹아 있어요.',
'unknown-water':'염전에서 물이 증발하면 바닷물에 녹아 있던 소금이 남아요. 가열 실험에서 본 것과 같은 원리예요.',
'heat-fix':'비교하려는 물의 종류만 다르게 하고, 양\u2060·\u2060가열\u00a0세기\u2060·\u2060시간은 모두 같게 해요.',// 「양·가열 세기·시간은」은 한 덩어리로 줄을 넘긴다
'coast-material':'모래사장은 고운 모래로, 절벽과 동굴은 단단한 바위로 이루어져요.',
'coast-safety':'위험한 곳에는 들어가지 않고, 안전한 길과 사진 자료로 지형을 조사해요.',
'new-cliff':'높고 가파르게 선 바위 면은 절벽이에요. 처음 보는 곳도 모양으로 알아봐요.',
'coast-claim':'해안에는 모래사장·절벽·동굴·구멍 난 바위처럼 여러 지형이 있어요.',
'time-order':'시간 순서대로 놓으니 물이 낮았다가 높아지고 다시 낮아진 것이 보여요.',
'water-scenes':'물이 높으면 바위와 기둥이 더 잠기고, 낮으면 갯벌과 길이 드러나요.',
'outgoing-proof':'물이 빠지며 같은 곳의 물 높이가 낮아지는 변화가 썰물이에요.',
'tide-safety':'물은 들어오면서 빠르게 차오를 수 있어요. 가기 전에 그날 그곳의 물때와 안내를 어른과 확인해요.',
'life-match':'생물의 생김새는 사는 곳에 알맞아요. 집게발은 먹이를 집고, 솟은 눈은 둘레를 살피고, 뿌리는 진흙을 붙잡아요.',
'protect-sort':'생물의 집을 그대로 두고 쓰레기를 되가져가는 것이 갯벌을 지키는 행동이에요.',
'new-friend':'갯벌은 비어 있는 땅이 아니라 여러 생물이 함께 살아가는 곳이에요.',
'poster-build':'직접 본 것은 증거, 그래서 하고 싶은 말은 주장이에요. 함께 할 행동까지 더하면 설득력 있는 안내판이 돼요.',
};
for(const list of Object.values(challenges))for(const task of list)task.why=why[task.id];
// 고른 오답마다 그 보기가 왜 맞지 않는지 되묻는 첫 도움(2026-12-02, 120점 L3). 정답 보기의 글은 쓰지 않는다. 열쇠는 보기 번호.
const wrongWhy={
'air-find':{1:'구름이 없는 맑은 날에도 우리는 숨을 쉬어요. 그곳에 공기가 없다면 숨을 쉴 수 있을까요?',3:'바닷속 물은 바다라고 불러요. 대기는 물과 다른 것이에요. 왼쪽 그림의 지구 둘레를 봐요.'},
'island-new':{0:'섬 둘레는 바다예요. 그런데 내가 밟고 선 흙과 바위도 바다일까요?',2:'작은 섬에도 흙과 바위가 있어요. 흙과 바위로 된 땅을 무엇이라고 불렀나요?'},
'sample-new':{0:'1장 관찰에서 태평양처럼 물이 넓게 펼쳐진 곳도 봤어요. 지구에 바다가 없을까요?',1:'친구는 육지 세 곳만 골랐어요. 칸 50개로 잰 지구 전체에서는 어느 쪽 칸이 더 많았나요?'},
'residue-look':{1:'맑아 보이던 바닷물에서도 흰 물질이 남았어요. 맑으면 아무것도 녹아 있지 않을까요?',3:'두 그릇은 같은 가열 장치를 썼어요. 장치가 만들었다면 두 그릇에 똑같이 남았을까요?'},
'unknown-water':{1:'햇볕은 물을 증발시키는 일을 해요. 맑은 육지의 물을 햇볕에 말려도 소금이 이만큼 쌓일까요?',2:'염전 바닥은 바닷물을 가두기 전에도 그대로였어요. 흰 소금은 무엇이 줄어든 뒤에 보였나요?'},
'heat-fix':{0:'왼쪽 그림의 가열 세기를 봐요. 두 그릇이 같은 세기인가요?',2:'이름을 바꿔도 그릇 속 물과 가열 세기는 그대로예요. 두 그릇에서 무엇이 다른지 그림에서 찾아요.'},
'coast-safety':{0:'절벽 가장자리는 미끄러지거나 떨어질 수 있어요. 가까이 가지 않고도 모양을 볼 방법이 있을까요?',2:'어두운 동굴에 혼자 들어가면 위험해요. 들어가지 않고 조사하는 방법을 찾아요.'},
'new-cliff':{0:'사진에서 바위 안쪽으로 들어가는 어두운 구멍이 보이나요?',2:'사진에서 고운 모래가 넓게 깔린 곳이 보이나요? 바위가 어떻게 서 있는지 봐요.'},
'coast-claim':{0:'사진 한 장에는 한 곳만 담겨요. 바닷가가 모두 같은지 알려면 사진이 몇 장 필요할까요?',2:'색깔만으로는 모래인지 바위인지 알기 어려워요. 모양이 보이는 기록을 찾아요.'},
'outgoing-proof':{0:'물이 들어오면 바위가 더 잠겨요. 그림 B에서는 바위가 더 잠겼나요, 더 드러났나요?',2:'바위는 그 자리에 그대로 있어요. 달라진 것은 바위일까요, 물 높이일까요?'},
'tide-safety':{1:'물이 들어오면 낮은 바위부터 잠겨요. 거기서 계속 놀면 어떻게 될까요?',3:'게임 속 시간은 연습용이라 진짜 바다와 달라요. 진짜 바다에 가기 전에는 무엇을 해야 할까요?'},
'new-friend':{1:'틀렸다고만 하면 친구는 왜 그런지 알 수 없어요. 친구에게 무엇을 보여 주면 좋을까요?',2:'사진을 안 보면 친구는 갯벌 생물을 만날 수 없어요. 무엇을 보여 주면 생각이 바뀔까요?'},
};
for(const list of Object.values(challenges))for(const task of list)if(wrongWhy[task.id])task.wrongWhy=wrongWhy[task.id];
// Each chapter page shows two distinct tasks: 도전(c) then 새 상황 적용(d).
export const PAGE_SIZE=2;
export const CHAPTER_TASKS=PAGE_SIZE*2;
export const pageChallenges=(n,step)=>challenges[n].slice(step==='c'?0:PAGE_SIZE,step==='c'?PAGE_SIZE:CHAPTER_TASKS);
export function correctResponse(task,response){
 if(task.type==='choice')return response===task.answer;
 if(task.type==='multi')return Array.isArray(response)&&response.length===task.answer.length&&task.answer.every(x=>response.includes(x));
 if(task.type==='order'){
  if(!Array.isArray(response)||response.length!==task.items.length||new Set(response).size!==response.length||!task.items.every(item=>response.includes(item.id)))return false;
  return task.before?.length?task.before.every(([first,last])=>response.indexOf(first)<response.indexOf(last)):task.answer.every((id,index)=>response[index]===id);
 }
 return response&&typeof response==='object'&&!Array.isArray(response)&&task.items.every(x=>response[x.id]===x.answer)&&Object.keys(response).length===task.items.length;
}
// 틀린 횟수에 따라 도움을 늘린다(2026-12-01). 1번째는 다시 볼 곳, 2번째는 견줄 단서(task.clue),
// 3번째부터는 절반을 함께 푼다: 틀린 보기·카드에 표시(wrong)를 붙인다. 정답 자체는 말하지 않는다.
export function mistakeHint(task,response,tries=1){
 if(correctResponse(task,response))return null;
 const cards=['sort','match'].includes(task.type);
 if(!cards&&response===undefined)return null;
 if(!cards&&task.type!=='choice'&&!Array.isArray(response))return null;
 if(tries>=3){
  if(cards)return {wrong:task.items.filter(item=>response?.[item.id]&&response[item.id]!==item.answer).map(item=>item.id),text:task.type==='match'?'「다시 보기」가 붙은 설명만 다른 말과 이어요.':'「다시 보기」가 붙은 카드만 다른 칸으로 옮겨요.'};
  // 순서는 첫 카드를 알려 주지 않고, 자리가 어긋난 카드에만 표시를 붙인다(2026-12-11).
  if(task.type==='order'){const at=id=>response.indexOf(id),both=(a,b)=>at(a)>=0&&at(b)>=0;return {wrong:task.before?.length?[...new Set(task.before.filter(([a,b])=>both(a,b)&&at(a)>at(b)).map(([,b])=>b))]:response.filter((id,i)=>id!==task.answer[i]),text:'「다시 보기」가 붙은 카드만 빼서 다른 자리에 놓아요.'};}
  return {wrong:task.type==='multi'?response.filter(id=>!task.answer.includes(id)):[response],text:'「다시 보기」가 붙은 보기는 아니에요. 남은 보기에서 골라요.'};
 }
 if(tries===2&&task.clue)return {wrong:[],text:task.clue};
 const picked=task.type==='multi'?response.find(id=>!task.answer.includes(id)):response;
 if(task.wrongWhy?.[picked])return {wrong:[],text:task.wrongWhy[picked]};
 if(cards)return {wrong:[],text:'카드에 적힌 말을 한 장씩 다시 읽어요. 어느 칸 이름과 어울리나요?'};
 if(task.type==='order')return {wrong:[],text:task.before?.length?'카드를 처음부터 다시 봐요. 가열하기 전에 할 일과 가열한 뒤에 할 일을 나눠요.':'사진의 시각을 다시 봐요. 가장 먼저 올 사진은 무엇일까요?'};
 if(task.type==='multi')return {wrong:[],text:'왼쪽 그림을 다시 봐요. 그림과 맞지 않는 보기가 섞여 있어요.'};
 return {wrong:[],text:'왼쪽 그림을 다시 봐요. 고른 답이 그림과 맞나요?'};
}
// firstTry: 처음 낸 답이 맞은 문제, missed: 한 번이라도 틀린 문제(2026-11-21, 반복 선택과 첫 시도 정답을 구분). 옛 저장에는 없으면 빈 목록.
export const freshResearch=()=>Object.fromEntries([1,2,3,4,5].map(n=>[n,{answers:{},solved:[],firstTry:[],missed:[],c:0,d:0}]));
export const pageReady=(s,n,step)=>pageChallenges(n,step).every(t=>s.research?.[n]?.solved.includes(t.id)&&correctResponse(t,s.research[n].answers[t.id]));
export const researchReady=(s,n)=>pageReady(s,n,'c')&&pageReady(s,n,'d');
export function normalizeResearch(raw){const out=freshResearch();for(let n=1;n<=5;n++){const r=raw?.[n];if(!r||typeof r!=='object')continue;for(const t of challenges[n]){let v=r.answers?.[t.id];if(t.type==='choice'){if(t.options.some(o=>o.id===v))out[n].answers[t.id]=v;}else if(['order','multi'].includes(t.type)&&Array.isArray(v)){const ids=(t.items??t.options).map(i=>i.id);out[n].answers[t.id]=[...new Set(v.filter(x=>ids.includes(x)))].slice(0,ids.length);}else if(['sort','match'].includes(t.type)&&v&&typeof v==='object'&&!Array.isArray(v)){out[n].answers[t.id]=Object.fromEntries(t.items.filter(i=>t.bins.some(b=>b.id===v[i.id])).map(i=>[i.id,v[i.id]]));}if(Array.isArray(r.solved)&&r.solved.includes(t.id)&&correctResponse(t,out[n].answers[t.id]))out[n].solved.push(t.id);if(Array.isArray(r.missed)&&r.missed.includes(t.id))out[n].missed.push(t.id);if(Array.isArray(r.firstTry)&&r.firstTry.includes(t.id)&&!out[n].missed.includes(t.id))out[n].firstTry.push(t.id);}for(const step of ['c','d'])out[n][step]=Number.isInteger(r[step])?Math.max(0,Math.min(PAGE_SIZE-1,r[step])):0;}return out;}
