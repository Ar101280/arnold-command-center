// Isolated regression test. Run: node tests/workout-routine.cjs
// No network, credentials, live user data, or storage access.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const start = html.indexOf('function workoutPlan27(d)');
const end = html.indexOf('function recalcRevenue43()', start);
assert(start >= 0 && end > start);
const block = html.slice(start,end);
for(const script of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)){new vm.Script(script[1]);}
const harness = `
let os={workouts:{},anchors:{}}, saveCount=0,focused=null,display='';
let today=new Date(2026,11,28,12);
const el={classList:{add(v){this.open=v==='open'}},get innerHTML(){return display},set innerHTML(v){display=v},textContent:'',focus(){focused=this}};
const elements={'workout-body43':el,'workout-modal43':el,'workout-preview27':{textContent:''}};
const document={getElementById(id){return elements[id]||{focus(){focused=id}}}};
const esc42=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function date42(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekDates(){let monday=new Date(today);monday.setDate(today.getDate()-(today.getDay()===0?6:today.getDay()-1));return Array.from({length:7},(_,i)=>{let d=new Date(monday);d.setDate(monday.getDate()+i);return d})}
function saveOS(){saveCount++}
`;
const checks = `
function runAt(d){
  today=d;workoutSelected27=date42(today);renderWorkoutCard27(today);renderWorkouts43();
  return {html:display,text:elements['workout-preview27'].textContent};
}
let r=runAt(new Date(2026,11,28,12));assert.equal(r.text,'Today · Push ›');assert(r.html.includes('aria-expanded="true" aria-controls="workout-content27-2026-12-28"'));assert(r.html.includes('Plate-loaded chest press'));const mon=workoutPlan27(today).gym;assert.equal(mon[0][1],'2 × 8–12');assert(mon[0][0].includes('Incline dumbbell press')&&mon[0][0].includes('pain-free only'));assert.equal(mon[1][0],'Plate-loaded chest press');assert.equal(mon[1][1],'2 × 8–12');assert.equal(mon[2][1],'3 × 12–15');
r=runAt(new Date(2026,11,30,12));assert.equal(r.text,'Today · Pull ›');
r=runAt(new Date(2027,0,1,12));assert.equal(r.text,'Today · Legs ›');
r=runAt(new Date(2026,11,29,12));assert.equal(r.text,'Today · Recovery ›');
r=runAt(new Date(2027,0,2,12));assert.equal(r.text,'Today · Weekend flex ›');
assert(r.html.includes('HOME · 25–35 MIN')&&r.html.includes('GYM'));assert(r.html.includes('Choose Saturday OR Sunday, not both.'));const sat=workoutPlan27(today);assert.equal(JSON.stringify(sat.gym),JSON.stringify([['Plate-loaded chest press','3 × 10–12'],['Pec deck (limited ROM, if comfortable)','3 × 12–15'],['Straight-bar triceps pushdown','3 × 10–12'],['Rope triceps pushdown','2 × 12–15'],['Preacher curl','3 × 10–12'],['Cable rope curl','3 × 12–15'],['Cable crunch','3 × 15']]));assert(workoutContent27(today,sat,false).includes('10 min of comfortable walking (treadmill at the gym)'));assert(sat.home.length>0);
const ds='2027-01-02';showWorkoutDay27(ds);assert.equal(workoutSelected27,null);showWorkoutDay27(ds);assert.equal(workoutSelected27,ds);
toggleWorkout43(ds);assert(os.workouts[ds]===true&&os.anchors[ds+'_workout']===true&&saveCount===1);
assert(display.includes('1/4'));assert(display.includes('Rest option'));assert(display.includes('aria-expanded="true" aria-controls="workout-content27-'+ds+'"'));
toggleWorkout43(ds);assert(os.workouts[ds]===false&&os.anchors[ds+'_workout']===false&&saveCount===2);
r=runAt(new Date(2027,0,3,12));assert.equal(r.text,'Today · Weekend flex ›');const sun=workoutPlan27(today),sunHTML=workoutContent27(today,sun,false);assert(sunHTML.includes('Skip chest and any hard triceps work before Monday push'));assert(sun.gym.every(x=>!(/chest|pec deck|triceps|incline/i.test(x[0]))));assert(sun.home.every(x=>!(/push-up|press|triceps/i.test(x[0]))));
assert.equal(Object.keys(os.workouts).length,1);
`;
vm.runInNewContext(harness+block+checks,{assert,Date});
console.log('PASS: syntax, routine mapping across year boundary, weekend choices, rest days, details, existing check-off, counts and anchor sync.');
