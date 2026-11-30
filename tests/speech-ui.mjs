import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {Window}=await import(process.env.HAPPY_DOM_PATH?pathToFileURL(process.env.HAPPY_DOM_PATH).href:'happy-dom');
const root=new URL('../',import.meta.url);
const read=name=>fs.readFileSync(new URL(name,root),'utf8');
const windows=[];
function load(name,seed={},hash=''){
 const w=new Window({url:'http://localhost/'+name+hash,settings:{disableCSSFileLoading:true,disableJavaScriptFileLoading:true,disableJavaScriptEvaluation:true}});windows.push(w);
 for(const [k,v] of Object.entries(seed))w.localStorage.setItem(k,v);
 const html=read(name);w.document.write(html);
 for(const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=/src="\.\/([^"]+)"/.exec(match[1]);
  w.eval(src?read(src[1]):match[2]);
 }
 return w;
}
function click(w,q){const el=w.document.querySelector(q);assert.ok(el,q+' exists');assert.ok(!el.disabled,q+' enabled');el.click()}
function fill(w,q,value){const el=w.document.querySelector(q);assert.ok(el,q+' exists');el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}))}
function text(w,q){return w.document.querySelector(q)?.textContent||''}
const KEY='rukovoditel-practice-v1',CK='rukovoditel-course-v1';
const legacy={done:[true],progress:{},coins:120,purchases:['blue','memory'],theme:'blue',speechHistory:[{text:'Старый ответ'}],wordDB:{'0:0':{tries:12,recallDays:4,due:Date.now()+86400000}}};
try{
 let w=load('practice.html',{[CK]:JSON.stringify(legacy)});
 assert.match(text(w,'h1'),/Сформулируй/);
 click(w,'[data-track="delegate"]');
 assert.equal(w.document.querySelectorAll('summary').length,0,'model not shown early');
 click(w,'[data-action="review"]');assert.match(text(w,'#task-message'),/Сначала напиши/);
 fill(w,'#answer','Вроде посмотри там на днях.');
 w=load('practice.html',{[KEY]:w.localStorage.getItem(KEY),[CK]:JSON.stringify(legacy)});
 click(w,'[data-action="resume"]');assert.equal(w.document.querySelector('#answer').value,'Вроде посмотри там на днях.');
 click(w,'[data-action="review"]');assert.match(text(w,'.feedback-list'),/Вроде/);
 fill(w,'#answer','До 16:00 осмотри стены в комнатах 1 и 2. Пришли перечень замечаний с фото. Порядок выбирай сам; исправления — после согласования.');
 click(w,'[data-check="0"]');click(w,'[data-check="1"]');click(w,'[data-action="finish"]');
 let s=JSON.parse(w.localStorage.getItem(KEY));assert.equal(s.history.length,1);assert.deepEqual(s.history[0].checks,[true,true,false]);assert.equal(s.draft,null);assert.ok(w.document.querySelector('.comparison'));
 assert.deepEqual(JSON.parse(w.localStorage.getItem(CK)),legacy,'existing course data unchanged');
 click(w,'[data-followup]');assert.match(text(w,'.scenario'),/Если вижу мелочь/);
 fill(w,'#answer','Сначала пришли фото замечания.');click(w,'[data-action="review"]');
 assert.ok(!text(w,'#practice').includes('Посмотреть пример после своей попытки'),'no unrelated model in followup');
 fill(w,'#answer','Сначала пришли фото замечания. После согласования определим исправление.');click(w,'[data-action="finish"]');click(w,'[data-action="export"]');
 assert.match(w.document.querySelector('#report').value,/Вроде посмотри/);
 click(w,'[data-action="home"]');click(w,'[data-action="custom"]');fill(w,'#context','Сообщение прорабу: участок ещё не проверен.');fill(w,'#custom-answer','<img src=x onerror="window.bad=true"> Вроде готово.');click(w,'[data-action="custom-start"]');
 assert.equal(w.bad,undefined);assert.equal(w.document.querySelectorAll('img').length,0,'escaped user content');
 fill(w,'#answer','Отделка завершена. Участок ещё нужно проверить.');click(w,'[data-action="finish"]');
 const stored=w.localStorage.getItem(KEY);
 w=load('practice.html',{[KEY]:stored},'#history');assert.equal(w.document.querySelectorAll('.history-item').length,3);
 const c=load('course.html',{[CK]:JSON.stringify(legacy)});assert.match(text(c,'#wallet'),/120/);assert.ok(c.document.querySelector('a[href="./practice.html"]'));assert.match(text(c,'#app'),/По интервалам: 0/);for(const [key,value] of Object.entries(legacy))assert.deepEqual(JSON.parse(c.localStorage.getItem(CK))[key],value,'preserve '+key);
 click(c,'[data-level="1"]');assert.match(text(c,'#app'),/Уровень 2/);
 const index=load('index.html');assert.ok(index.document.querySelector('a[href="./practice.html"]'));
 click(w,'[data-action="home"]');click(w,'[data-track="money"]');fill(w,'#answer','Этап принят. Подтвердите дату оплаты.');click(w,'[data-action="review"]');fill(w,'#answer','Этап принят, срок оплаты прошёл. Прошу подтвердить дату перечисления.');
 const before=w.localStorage.getItem(KEY);const originalStore=w.localStorage;Object.defineProperty(w,'localStorage',{value:{getItem:key=>originalStore.getItem(key),setItem:()=>{throw Error('storage full')}},configurable:true});click(w,'[data-action="finish"]');assert.match(text(w,'#storage-status'),/Не удалось сохранить/);assert.ok(w.document.querySelector('#answer'));assert.equal(w.localStorage.getItem(KEY),before);
 Object.defineProperty(w,'localStorage',{value:originalStore,configurable:true});
 const broken=load('practice.html',{[KEY]:'{broken'});assert.equal(broken.localStorage.getItem(KEY),'{broken');assert.match(text(broken,'h1'),/требуют проверки/);
 console.log('PASS: full UI flow, reload, blank-answer guard, hidden model, feedback, revision, criteria, followup, history, report, escaping, course compatibility, storage failure and corrupt-data protection');
}finally{for(const w of windows)await w.happyDOM.abort()}
