// Stand-in for the Anthropic API: checks the request shape and scripts a tool call.
const http=require('http');let seen=[];
http.createServer((q,r)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{const j=JSON.parse(b);seen.push(j);
 const last=j.messages[j.messages.length-1];const sys=j.system.map(s=>s.text).join('');
 const chk={model:j.model,cached:j.system.some(s=>s.cache_control),kb:/Reddit Growth Kit/.test(sys),tbtx:/Context Crash/.test(sys)&&/BACK/.test(sys)&&!/Reddit Growth Kit/.test(sys),tools:j.tools.map(t=>t.name),key:q.headers['x-api-key']};
 console.log(JSON.stringify(chk));
 const send=o=>{r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify(o))};
 if(Array.isArray(last.content)&&last.content[0].type==='tool_result')return send({stop_reason:'end_turn',content:[{type:'text',text:'Done — erik will get it and reach out. ('+last.content[0].content+')'}]});
 const t=typeof last.content==='string'?last.content:'';
 if(/leave a message/i.test(t))return send({stop_reason:'tool_use',content:[{type:'tool_use',id:'tu1',name:'take_message',input:{name:'Sam',contact:'sam@example.com',message:'Quote for Production Hub'}}]});
 send({stop_reason:'end_turn',content:[{type:'text',text:'The kit has three parts.'}]})})}).listen(8799);
