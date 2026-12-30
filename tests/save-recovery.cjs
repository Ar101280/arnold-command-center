const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const file=process.argv[2]||'../index.html';
const source=fs.readFileSync(__dirname+'/'+file,'utf8');
const code=[...source.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes("const gate=document.getElementById('star-auth-gate')"));
class El {constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.hidden=false;this.textContent='';this.style={};this.map=new Map();const set=new Set();this.classList={toggle:(n,v)=>v?set.add(n):set.delete(n),contains:n=>set.has(n),add:n=>set.add(n),remove:n=>set.delete(n)}} append(...v){this.children.push(...v)} appendChild(v){this.children.push(v);return v} replaceChildren(...v){this.children=v} querySelector(s){if(!this.map.has(s))this.map.set(s,new El());return this.map.get(s)} setAttribute(){} addEventListener(){} reportValidity(){return true} focus(){} }
const initial={ar_plan_v3:{statuses:{}},ar_os_v42:{commitments:[{id:1,title:'Synthetic',completed:false}],priorityInbox:[{title:'old'}],priorityInboxMeta:{checkedAt:'old'}},ar_os_v41:{revenue:{}},ar_big_rocks_v1:{weeks:{}},ar_notes_v1:[],ar_base_sched:{},ar_reading_v1:{'2027':{'01':{title:'Synthetic book',finished:false}}}};
const data=new Map(Object.entries(initial).map(([k,v])=>[k,{value:JSON.stringify(v),updated_at:'old'}]));
const local=new Map(),counts={read:0,write:0};let network=false;
function boot(){const elements=new Map(); const get=id=>{if(!elements.has(id))elements.set(id,new El());return elements.get(id)};
 const doc={body:new El('body'),hidden:false,getElementById:get,createElement:t=>new El(t),querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}};
 const auth={getSession:async()=>({data:{session:{user:{id:'demo'}}},error:null}),getUser:async()=>({data:{user:{id:'demo'}},error:null}),onAuthStateChange:()=>({})};
 function from(){let key,rev,action='read',row;const q={select:()=>q,eq:(k,v)=>{if(k==='key')key=v;if(k==='updated_at')rev=v;return q},update:r=>{action='update';row=r;return q},insert:r=>{action='insert';row=r;key=r.key;return q},maybeSingle:async()=>{if(action==='read'){counts.read++;return {data:data.get(key)||null,error:null}}counts.write++;if(network)return {data:null,error:{message:'offline'}};if(data.get(key)?.updated_at!==rev)return {data:null,error:null};data.set(key,row);return {data:row,error:null}},single:async()=>{if(data.has(key))return {data:null,error:{message:'duplicate'}};data.set(key,row);return {data:row,error:null}}};return q}
 const context={crypto:require('crypto').webcrypto,console,document:doc,window:null,localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setInterval:()=>{},setTimeout:f=>queueMicrotask(f),location:{reload(){}},app:{},os:{},os42:{},DEFAULT_OS:{},SHARED_UID45:'fixture',sb:null,renderOS(){},renderOS42(){},setSS(){},alert(){},supabase:{createClient:()=>({auth,from})}};
 context.window=context;vm.createContext(context);vm.runInContext(code,context);return {context,get};
}
async function wait(){for(let i=0;i<30;i++)await Promise.resolve();await new Promise(r=>setImmediate(r))}
function current(k){return JSON.parse(data.get(k).value)}
function external(k,v){data.set(k,{value:JSON.stringify(v),updated_at:'new-'+Math.random()})}
(async()=>{
 let c=boot();await wait();assert.equal(c.get('star-auth-gate').hidden,true);
 const base=current('ar_os_v42');const localEdit=c.context.os42;localEdit.commitments[0].completed=true;
 external('ar_os_v42',{...base,priorityInbox:[{title:'fresh'}],priorityInboxMeta:{checkedAt:'fresh'}});
 try{await c.context.ARCloud52.save('ar_os_v42',localEdit)}catch(e){console.log('save:', e.message)}
 const reads=counts.read;await c.context.manualPull47();await wait();
 console.log({readDelta:counts.read-reads,cloudCommitment:current('ar_os_v42').commitments[0].completed,cloudBrief:current('ar_os_v42').priorityInbox[0].title,unsynced:[...local.keys()].filter(k=>k.includes('unsynced'))});
 c=boot();await wait();console.log({reloadCommitment:c.context.os42.commitments[0].completed,reloadBrief:c.context.os42.priorityInbox[0].title});
 if(file==='live.html'){assert.equal(counts.read-reads>0,true);assert.equal(current('ar_os_v42').commitments[0].completed,false);console.log('BUG reproduced: saved edit not restored on reload');}
 else{assert.equal(current('ar_os_v42').commitments[0].completed,true);assert.equal(current('ar_os_v42').priorityInbox[0].title,'fresh');assert.equal(c.context.os42.commitments[0].completed,true);console.log('PASS concurrent commitment + brief');
 const book=current('ar_reading_v1');const draft={'2027':{'01':{...book['2027']['01'],finished:true}}};
 network=true;await assert.rejects(c.context.ARCloud52.save('ar_reading_v1',draft),/retained/);assert.equal(current('ar_reading_v1')['2027']['01'].finished,false);
 c=boot();await wait();assert.equal(c.get('star-recovery27').hidden,false);network=false;await c.context.manualPull47();assert.equal(current('ar_reading_v1')['2027']['01'].finished,true);assert.equal(c.get('star-recovery27').hidden,true);console.log('PASS network failure persists across reload and retries');
 const base2=current('ar_os_v42');const draft2={...base2,commitments:[{...base2.commitments[0],title:'local title'}]};
 external('ar_os_v42',{...base2,commitments:[{...base2.commitments[0],title:'cloud title'}]});
 await assert.rejects(c.context.ARCloud52.save('ar_os_v42',draft2),/retained/);const writes=counts.write;
 await c.context.manualPull47();assert.equal(counts.write,writes);assert.equal(current('ar_os_v42').commitments[0].title,'cloud title');assert.equal(c.get('star-recovery27').hidden,false);
 c=boot();await wait();assert.equal(c.get('star-recovery27').hidden,false);assert.equal(c.context.os42.commitments[0].title,'cloud title');assert([...local.keys()].some(k=>k.includes('recovery_v2')&&k.includes('ar_os_v42')));console.log('PASS overlapping edit preserved; cloud not overwritten');
 // An unresolved commitment conflict does not block reading or fresh brief data.
 const book2=current('ar_reading_v1');const newBook={'2027':{...book2['2027'],'02':{title:'February',finished:false}}};
 await c.context.ARCloud52.save('ar_reading_v1',newBook);assert.equal(current('ar_reading_v1')['2027']['02'].title,'February');
 external('ar_os_v42',{...current('ar_os_v42'),priorityInbox:[{title:'newer'}]});
 await c.context.manualPull47();assert.equal(c.context.os42.priorityInbox[0].title,'newer');assert.equal(c.context.os42.commitments[0].title,'cloud title');
 console.log('PASS unrelated saves and pulls continue while overlapping conflict retained');
 const book3=current('ar_reading_v1');
 const draft3={'2027':{...book3['2027'],'02':{title:'New title',finished:false}}};
 const draft4={'2027':{...draft3['2027'],'02':{title:'Another new title',finished:true}}};
 await Promise.all([c.context.ARCloud52.save('ar_reading_v1',draft3),c.context.ARCloud52.save('ar_reading_v1',draft4)]);
 assert.equal(current('ar_reading_v1')['2027']['02'].title,'Another new title');assert.equal(current('ar_reading_v1')['2027']['02'].finished,true);
 console.log('PASS serialized multiple ordinary edits to same field');}
})();
