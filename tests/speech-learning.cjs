const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../learning.js'),D=require('../practice-data.js');
const DAY=86400000;
test('early repetitions do not increase retention or postpone due date',()=>{
 const old={verifiedRecalls:2,due:10*DAY,lastVerifiedDay:'2026-11-28'};
 assert.deepEqual(L.advance(old,true,true,9*DAY,'2026-11-30'),old);
 const next=L.advance(old,true,true,10*DAY,'2026-11-30');
 assert.equal(next.verifiedRecalls,3);assert.equal(next.due,17*DAY);
 assert.deepEqual(L.advance(next,true,true,10*DAY+1000,'2026-11-30'),next);
});
test('recognition is not independent recall; old records need new evidence',()=>{
 assert.equal(L.advance({recallDays:50,due:0},true,false,DAY,'2026-11-30').verifiedRecalls,0);
 assert.equal(L.advance({recallDays:50,due:0},true,true,DAY,'2026-11-30').verifiedRecalls,1);
 assert.equal(L.advance({verifiedRecalls:3,due:0},false,true,DAY,'2026-11-30').verifiedRecalls,0);
});
test('explicit spelling variants accepted without accepting wrong concepts',()=>{
 assert.ok(L.checkedWord(' ПЛАН — ФАКТ. ','план-факт'));
 assert.ok(L.checkedWord('Сводный отчёт','сводный отчет'));
 assert.ok(L.checkedWord('план факт','план-факт'));
 assert.ok(!L.checkedWord('не риск','риск'));
 assert.ok(!L.checkedWord('причина','последствие'));
 assert.ok(!L.checkedWord('сроки','срок'));
});
test('feedback is specific and does not invent a semantic grade',()=>{
 const a=D.analyze('Вроде на днях всё сделаем за 500 рублей.','Сумма не согласована.');
 assert.ok(a.items.some(x=>x.quote.includes('Вроде')));
 assert.ok(a.items.some(x=>x.quote.includes('500')));
 assert.equal(a.score,undefined);
 assert.equal(D.analyze('Этап принят. Подтвердите дату оплаты 180 000 ₽.','Принят этап на 180 000 ₽.').items.length,0);
});
test('daily plan targets a self-identified difficulty using another scenario',()=>{
 const h=[{track:'money',taskId:'money-date',checks:[true,false,true]}];
 const q=D.dailyQueue(h,'2026-11-30');
 assert.equal(q.length,3);assert.equal(q[0],'money-scope');
 assert.equal(new Set(q.map(id=>D.tasks.find(t=>t.id===id).track)).size,3);
});
test('all tasks have separate criteria, a model, and a follow-up',()=>{
 assert.equal(D.tasks.length,12);assert.equal(new Set(D.tasks.map(t=>t.id)).size,12);
 for(const t of D.tasks){assert.equal(t.checks.length,3);assert.ok(t.context&&t.example&&t.followup&&t.challenge)}
});
