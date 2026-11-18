const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite'),{start}=require('./studio-server.cjs');
(async()=>{
 const dir=path.join(__dirname,'evidence','distribution-'+Date.now());fs.mkdirSync(dir,{recursive:true});
 const checks=[];let app,mock;
 const mockPackets=[];
 try {
 mock=http.createServer(async(req,res)=>{const chunks=[];for await(const c of req)chunks.push(c);const packet=JSON.parse(Buffer.concat(chunks));mockPackets.push(packet);const q=JSON.parse(packet.messages.at(-1).content[0].text);res.setHeader('Content-Type','application/json');res.end(JSON.stringify({choices:[{message:{content:JSON.stringify({text:'Review the scoped color change.',operations:[{op:'setAttributes',elementID:q.request==='outside scope'?'other':'part',attributes:{fill:'#125577'}}]})}}]}));});
 await new Promise(r=>mock.listen(0,'127.0.0.1',r));
 app=await start({runtime:dir,modelEndpoint:'http://127.0.0.1:'+mock.address().port});
 const request=async(route,body,headers={})=>{const r=await fetch(app.url+route,body?{method:'POST',headers,body:JSON.stringify(body)}:{headers});return await r.json();};
 const good=async(route,body)=>{const j=await request(route,body);assert.equal(j.ok,true,j.error);return j.result;};
 let state=await good('/api/state');
 assert.equal((await request('/api/state',null,{Origin:'https://evil.example'})).ok,false);
 assert.equal((await request('/api/state',null,{'Sec-Fetch-Site':'cross-site'})).ok,false);
 const badHost=await new Promise((resolve,reject)=>{http.get(app.url+'/api/state',{headers:{Host:'evil.example'}},r=>{let s='';r.on('data',b=>s+=b);r.on('end',()=>resolve(JSON.parse(s)));}).on('error',reject);});
 assert.equal(badHost.ok,false);
 assert.equal((await request('/api/workflow/action',{session:'wrong',action:'scaffold',commandID:'bad',template:'reminder'})).ok,false);
 checks.push('foreign origin, cross-site fetch, rebound Host and wrong session rejected');
 const cap=await good('/api/brainstorm/capabilities');
 for(const route of [cap.skill,'/skill/references/api.md','/skill/references/portable.md','/skill/references/workflow.md','/skill/references/audit.md']){const r=await fetch(app.url+route);assert.equal(r.status,200);assert.ok((await r.text()).length>100);}
 checks.push('skill discovery and every bundled reference resolve over HTTP');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><g id="part"><rect id="part-box" x="20" y="20" width="120" height="60"/><text id="part-label" x="30" y="50">Timer</text></g><rect id="other" x="220" y="20" width="100" height="50"/></svg>';
 await good('/api/import',{session:state.workspace.session,baseCommit:state.workspace.head,name:'test.svg',svg});state=await good('/api/state');const doc=state.docs[0],scope={session:state.workspace.session,commit:state.workspace.head,documentID:doc.documentID,revision:doc.revision,elementID:'part'};
 const outside=await good('/api/chat',{scope,text:'outside scope'});assert.ok(outside.proposalError);assert.equal(outside.proposal,null);
 const proposed=await good('/api/chat',{scope,text:'color this object'});assert.ok(proposed.proposal);assert.equal((await good('/api/state')).workspace.head,state.workspace.head);
 await good('/api/apply',{session:state.workspace.session,proposalID:proposed.proposal.id,digest:proposed.proposal.digest});let edited=await good('/api/state');assert.ok(edited.docs[0].svg.includes('#125577'));
 await good('/api/undo',{session:edited.workspace.session,baseCommit:edited.workspace.head,commandID:'undo-distribution'});let undone=await good('/api/state');assert.equal(undone.docs[0].svg,doc.svg);
 await good('/api/redo',{session:undone.workspace.session,baseCommit:undone.workspace.head,commandID:'redo-distribution'});assert.equal((await good('/api/state')).docs[0].svg,edited.docs[0].svg);
 assert.equal(mockPackets.length,2);checks.push('mock bridge receives scoped SVG; out-of-scope edit rejected; review/apply/undo/redo preserved');
 for(const name of ['canvas','reminder']){const db=new DatabaseSync(path.join(__dirname,'../templates',name+'.sqlite'),{readOnly:true});try{assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);for(const table of ['messages','conversations','brainstorm_messages','accepted_commands'])assert.equal(db.prepare('SELECT count(*) n FROM '+table).get().n,0);}finally{db.close();}}
 checks.push('both SQLite seeds valid and free of conversations and accepted commands');
 fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify({status:'PASS',checks},null,2));console.log(JSON.stringify({status:'PASS',checks,evidence:dir}));
 } finally {await app?.close();if(mock)await new Promise(r=>mock.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
