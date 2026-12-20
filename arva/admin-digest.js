// ArVA Admin digest: messages waiting for erik and the questions ArVA had to hand off. Run: node arva/admin-digest.js [dataDir] [days]
const fs=require('fs'),path=require('path'),dir=process.argv[2]||process.env.ARVA_DATA_DIR||path.join(__dirname,'data'),days=+process.argv[3]||1;
const rd=f=>{try{return fs.readFileSync(path.join(dir,f),'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l))}catch(e){return[]}};
const since=Date.now()-days*864e5,recent=a=>a.filter(x=>Date.parse(x.t)>=since);
const msgs=recent(rd('messages.jsonl')),turns=recent(rd('turns.jsonl'));
console.log(`ArVA digest, last ${days} day(s): ${turns.length} questions, ${msgs.length} messages taken\n`);
msgs.forEach(m=>console.log(`MESSAGE ${m.t}\n  ${m.name} (${m.contact})\n  ${m.message}\n`));
const gaps=turns.filter(t=>t.taken);if(gaps.length){console.log('Questions that ended in a message (knowledge gaps to review):');gaps.forEach(g=>console.log(' - '+g.q))}
