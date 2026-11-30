const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
for(const name of ['course.html','index.html','practice.html','reading.html']){
 const html=fs.readFileSync(path.join(root,name),'utf8');
 for(const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  const src=/src="\.\/([^"]+)"/.exec(m[1]);
  new vm.Script(src?fs.readFileSync(path.join(root,src[1]),'utf8'):m[2],{filename:name});
 }
}
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');new vm.Script(sw);
for(const name of ['practice.html','practice.css','practice.js','practice-data.js','learning.js']){
 assert.ok(fs.existsSync(path.join(root,name)));assert.ok(sw.includes("'./"+name+"'"),'offline asset '+name);
}
for(const name of ['index.html','course.html'])assert.ok(fs.readFileSync(path.join(root,name),'utf8').includes('href="./practice.html"'));
console.log('PASS: syntax, entry links and offline assets');
