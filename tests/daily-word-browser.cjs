// Browser regression using only synthetic fixture data. No live network or credentials.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const base=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const daily=fs.readFileSync(path.join(base,'daily-word-data.js'),'utf8');
const stub=`window.supabase={createClient(){let values=new Map([['ar_plan_v3',{statuses:{},overrides:{},streaks:{draw:[],devotional:[]},updated:'2027-01-04T12:00:00Z'}]]); const rev='2027-01-04T12:00:00Z'; let n=0; return {auth:{getUser:async()=>({data:{user:{id:'synthetic-owner',email:'fixture@example.invalid'}},error:null}),getSession:async()=>({data:{session:{user:{id:'synthetic-owner'}}},error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from(){let key=null,write=null; const b={select(){return b},eq(k,v){if(k==='key')key=v;return b},update(v){write=v;return b},insert(v){write=v;key=v.key;return b},maybeSingle:async()=>{if(write){values.set(key,JSON.parse(write.value));return {data:{updated_at:rev+String(++n)},error:null}}return {data:values.has(key)?{value:JSON.stringify(values.get(key)),updated_at:rev}:null,error:null}},single:async()=>b.maybeSingle(),then(resolve){return Promise.resolve({data:[],error:null}).then(resolve)}};return b}}}}`;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{
 for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
   const ctx=await browser.newContext({viewport,timezoneId:'America/Los_Angeles'});
   const page=await ctx.newPage();await page.clock.install({time:new Date('2027-01-04T16:00:00Z')});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const forbidden=[];await page.route('**/*',async route=>{const url=route.request().url();if(url==='http://star-fixture.test/index.html')return route.fulfill({contentType:'text/html',body:html});if(url==='http://star-fixture.test/daily-word-data.js')return route.fulfill({contentType:'application/javascript',body:daily});if(url.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js'))return route.fulfill({contentType:'application/javascript',body:stub});if(url.includes('supabase.co'))forbidden.push(url);return route.abort();});
   await page.goto('http://star-fixture.test/index.html',{waitUntil:'domcontentloaded'});
   await page.locator('#daily-word27').waitFor({state:'visible',timeout:12000});
   assert.equal(await page.locator('#daily-word-title27').innerText(),'Ask for wisdom');
   assert((await page.locator('#daily-word-ref27').innerText()).includes('James 1:5'));
   const box=await page.locator('#daily-word27').boundingBox();
   assert(box.width>200&&box.x>=0&&box.x+box.width<=viewport.width+1,'Daily Word fits viewport');
   assert(await page.locator('#daily-word-prayer27').isVisible());
   await page.locator('#workout-card43').click();
   await page.locator('#workout-modal43').waitFor({state:'visible'});
   assert((await page.locator('#workout-body43').innerText()).includes('Incline dumbbell press'));
   assert((await page.locator('#workout-body43').innerText()).includes('Plate-loaded chest press'));
   assert(await page.locator('#workout-body43 [aria-expanded="true"]').count()>0);
   await page.locator('#workout-body43 [aria-expanded="true"]').first().click();
   assert.equal(await page.locator('#workout-body43 [aria-expanded="true"]').count(),0);
   await page.locator('#workout-body43 [aria-expanded="false"]').first().click();
   assert(await page.locator('#workout-body43 [aria-expanded="true"]').count()>0);
   const toggler=page.locator('#workout-body43 button[onclick^="toggleWorkout43"]').first();await toggler.click();
   assert((await page.locator('#workout-stat').innerText()).includes('1/4'));
   await page.locator('#workout-body43 button[onclick^="toggleWorkout43"]').first().click();
   assert((await page.locator('#workout-stat').innerText()).includes('0/4'));
   await page.locator('#workout-modal43 button.cancel42').click();
   await page.clock.setFixedTime(new Date('2027-01-05T08:00:00Z'));await page.clock.fastForward(60000);
   assert.equal(await page.locator('#daily-word-title27').innerText(),'Serve through the work');
   assert.equal(forbidden.length,0,'No live database requests');
   assert.deepEqual(errors,[],'No uncaught page errors');
   console.log('PASS '+viewport.width+'px: Daily Word date rollover, visible card, workout click, collapse, check/uncheck, no live network.');
   await ctx.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
