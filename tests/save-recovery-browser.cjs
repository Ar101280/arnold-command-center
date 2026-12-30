// Synthetic data only; every browser network request is intercepted.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),daily=fs.readFileSync(path.join(__dirname,'../daily-word-data.js'),'utf8');
const stub=`(()=>{
 const key='synthetic-cloud-fixture',initial={ar_plan_v3:{statuses:{},overrides:{},streaks:{draw:[],devotional:[]},updated:'2027-01-04T12:00:00Z'},ar_os_v42:{weeks:{},commitments:[{id:'fixture1',title:'Synthetic commitment',date:'2027-01-04',completed:false}],locks:{},reviewNotes:{},drifts:[],revenueLog:[],dayClosures:{},priorityInbox:[{title:'Old synthetic brief'}]},ar_reading_v1:{'2027':{'01':{title:'Synthetic book',author:'Fixture',finished:false}}}};
 const load=()=>JSON.parse(sessionStorage.getItem(key)||'null'),put=d=>sessionStorage.setItem(key,JSON.stringify(d));
 if(!load())put({seq:0,rows:Object.fromEntries(Object.entries(initial).map(([k,v])=>[k,{value:JSON.stringify(v),updated_at:'2027-01-01T00:00:00Z'}]))});
 window.fixture={get:k=>JSON.parse(load().rows[k].value),external:(k,v)=>{const d=load();d.rows[k]={value:JSON.stringify(v),updated_at:new Date(Date.UTC(2027,0,2,0,0,++d.seq)).toISOString()};put(d)},offline:v=>sessionStorage.setItem('synthetic-offline',String(v)),drafts:()=>Object.keys(localStorage).filter(k=>k.includes('star_recovery_v2'))};
 let authCallback;window.supabase={createClient(){return {auth:{getUser:async()=>({data:{user:{id:'synthetic-owner',email:'fixture@example.invalid'}},error:null}),getSession:async()=>({data:{session:{user:{id:'synthetic-owner'}}},error:null}),onAuthStateChange:cb=>{authCallback=cb;return {data:{subscription:{unsubscribe(){}}}}},signOut:async()=>{authCallback?.('SIGNED_OUT',null);return {error:null}}},from(){let k=null,rev=null,write=null,action='read';const b={select(){return b},eq(n,v){if(n==='key')k=v;if(n==='updated_at')rev=v;return b},update(v){write=v;action='update';return b},insert(v){write=v;k=v.key;action='insert';return b},maybeSingle:async()=>{const d=load();if(action==='read')return {data:d.rows[k]||null,error:null};if(sessionStorage.getItem('synthetic-offline')==='true')return {data:null,error:{message:'offline'}};if(action==='update'&&d.rows[k]?.updated_at!==rev)return {data:null,error:null};if(action==='insert'&&d.rows[k])return {data:null,error:{message:'duplicate'}};d.rows[k]={value:write.value,updated_at:write.updated_at};put(d);return {data:{updated_at:write.updated_at},error:null}},single:async()=>b.maybeSingle(),then(resolve){return Promise.resolve({data:Object.entries(load().rows).map(([key,r])=>({key,updated_at:r.updated_at})),error:null}).then(resolve)}};return b}}}};
})()`;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
 const ctx=await browser.newContext({viewport,timezoneId:'America/Los_Angeles'}),page=await ctx.newPage();
 await page.clock.install({time:new Date('2027-01-04T16:00:00Z')});const errors=[],forbidden=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',async r=>{const u=r.request().url();if(u==='https://star-fixture.test/index.html')return r.fulfill({contentType:'text/html',body:html});if(u==='https://star-fixture.test/daily-word-data.js')return r.fulfill({contentType:'application/javascript',body:daily});if(u.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js'))return r.fulfill({contentType:'application/javascript',body:stub});if(u.includes('supabase.co'))forbidden.push(u);return r.abort()});
 await page.goto('https://star-fixture.test/index.html',{waitUntil:'domcontentloaded'});
 const ready=()=>page.locator('#star-auth-gate').waitFor({state:'hidden'});
 const recovery=page.locator('#star-recovery27'),retry=page.locator('#star-recovery-retry27');
 await ready();assert(await page.evaluate(()=>window.isSecureContext&&typeof crypto.randomUUID==='function'),'Recovery fixture must use a secure origin');assert(await page.locator('#daily-word27').isVisible());assert(await recovery.isHidden());
 await page.evaluate(()=>fixture.external('ar_os_v42',{...fixture.get('ar_os_v42'),priorityInbox:[{title:'Fresh synthetic brief'}]}));
 await page.locator('#today-timeline42 button.check43').first().click();
 await recovery.waitFor({state:'visible'});assert.equal(await page.evaluate(()=>fixture.get('ar_os_v42').commitments[0].completed),false);
 await retry.click();await recovery.waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>fixture.get('ar_os_v42').commitments[0].completed),true);assert.equal(await page.evaluate(()=>fixture.get('ar_os_v42').priorityInbox[0].title),'Fresh synthetic brief');
 await page.reload({waitUntil:'domcontentloaded'});await ready();assert((await page.locator('#today-timeline42').innerText()).includes('1 completed'));
 // Use actual reading control (not direct save) while offline, then reload and retry.
 await page.evaluate(()=>fixture.offline(true));await page.locator('#star27-read-current button.star27-read-check').click();
 await recovery.waitFor({state:'visible'});assert.equal(await page.evaluate(()=>fixture.get('ar_reading_v1')['2027']['01'].finished),false);
 await page.reload({waitUntil:'domcontentloaded'});await ready();await recovery.waitFor({state:'visible'});
 assert((await page.evaluate(()=>fixture.drafts())).length>0);
 await page.evaluate(()=>fixture.offline(false));await retry.click();await recovery.waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>fixture.get('ar_reading_v1')['2027']['01'].finished),true);
 assert.equal(await page.locator('#star27-read-current button.star27-read-check').getAttribute('aria-pressed'),'true');
 // Simultaneously change same field; no cloud overwrite and draft survives reload.
 await page.evaluate(()=>{const r=fixture.get('ar_reading_v1');r['2027']['01'].title='Cloud title';fixture.external('ar_reading_v1',r)});
 await page.locator('#star27-read-current button.star27-link').click();await page.locator('#reading-title27').fill('Local title');await page.locator('#reading-save27').click();await recovery.waitFor({state:'visible'});
 await page.reload({waitUntil:'domcontentloaded'});await ready();await recovery.waitFor({state:'visible'});
 assert.equal(await page.evaluate(()=>fixture.get('ar_reading_v1')['2027']['01'].title),'Cloud title');assert((await page.evaluate(()=>fixture.drafts())).length>0);
 assert.equal(forbidden.length,0);assert.deepEqual(errors,[]);
 console.log('PASS '+viewport.width+'px: concurrent brief/commitment, offline reading reload and retry, conflicting draft retained, no live requests.');
 await ctx.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
