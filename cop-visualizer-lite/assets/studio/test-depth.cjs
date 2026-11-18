const {start}=require('./studio-server.cjs'),{chromium}=require('./browser-runtime.cjs'),assert=require('node:assert/strict');
(async()=>{const app=await start({runtime:'evidence/depth-'+Date.now()}),browser=await chromium.launch();try{
const req=async(p,c)=>(await(await fetch(app.url+p,c?{method:'POST',body:JSON.stringify(c)}:{})).json()).result;
const session=(await req('/api/state')).workspace.session;
await req('/api/workflow/action',{session,action:'scaffold',template:'reminder',commandID:crypto.randomUUID()});
let s=await req('/api/workflow'),before=JSON.stringify(s.cards);
await req('/api/workflow/action',{session,action:'restyle',sandbox:s.instances[0].id,version:s.instances[0].version,commandID:crypto.randomUUID()});
s=await req('/api/workflow');assert.equal(JSON.stringify(s.cards),before);
const page=await browser.newPage({viewport:{width:1440,height:1100}});await page.goto(app.url+'/workflow');const card=page.locator('[data-card]').last(),to=page.locator('[data-bucket="considering"]');const a=await card.boundingBox(),b=await to.boundingBox();
await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+140,{steps:16});await page.mouse.up();await page.waitForFunction(()=>document.querySelector('[data-bucket="considering"] [data-card]'));
s=await req('/api/workflow');assert.equal(s.cards[11].status,'considering');assert.equal(s.cards.length,12);console.log('PASS: restyle preserves all card data; drag Idea 12 updates destination');
}finally{await browser.close();await app.close();}})().catch(e=>{console.error(e);process.exitCode=1});
