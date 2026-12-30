import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(f,'utf8');
test('aggregate record reconciles, contains no raw fields',()=>{
 const r=JSON.parse(read('src/data/performance.json'));
 assert.deepEqual(Object.keys(r).sort(),'asOf count days dd evaluation factor from funded points wins'.split(' '));
 assert.equal(r.evaluation+r.funded,r.count);
 let total=1;
 for(const p of r.points){
  assert.deepEqual(Object.keys(p).sort(),'count date dip total value'.split(' '));
  total*=1+p.value/100;
  assert.ok(Math.abs((total-1)*100-p.total)<.0001);
 }
 assert.equal(r.points.reduce((n,t)=>n+t.count,0),r.count);
 assert.equal(r.points.length,r.days);
 assert.equal(Math.min(...r.points.map(p=>p.dip)),r.dd);
});
for (const lang of ['','en/']) test(lang+'D4 generated site',()=>{
 const page=p=>read('dist/'+lang+p+'index.html');
 const home=page('');
 assert.equal((home.match(/class="feature-brief"/g)||[]).length,3);
 assert.match(home,/performance\//);
 assert.doesNotMatch(home,/class="lesson"|模擬帳戶|#journal/);
 assert.match(page('trends/'),/data-filter="learning"/);
 assert.match(page('about/'),/Bernard/);
 assert.match(page('performance/'),/id="calendar"/);
 const detail=page('performance/');
 const r=JSON.parse(read('src/data/performance.json'));
 for(const m of new Set(r.points.map(p=>p.date.slice(0,7)))){
  assert.ok(detail.includes('data-month="'+m+'"'));
  assert.ok(detail.includes('data-calendar="'+m+'"'));
 }
 assert.match(detail,/The5ers/);
 assert.ok(detail.includes(String(r.count)));
});
test('article sharing uses the repository prefix exactly once',()=>{
 const suffix='trends/2026-12-18-fed-rate-hike-treasury-yields/';
 assert.ok(read('dist/'+suffix+'index.html').includes('data-copy="https://bern0630.github.io/ASTERWARD/'+suffix+'"'));
});
for(const lang of ['','en/']) test(lang+'monthly charts compound from zero and reset the closing peak',()=>{
 const html=read('dist/'+lang+'performance/index.html');
 const r=JSON.parse(read('src/data/performance.json'));
 for(const month of new Set(r.points.map(p=>p.date.slice(0,7)))){
  const panel=html.split('data-calendar="'+month+'"')[1].split('data-calendar=')[0];
  const series=[...panel.matchAll(/data-series="([^"]+)"/g)].map(m=>JSON.parse(m[1].replaceAll('&quot;','"')));
  assert.equal(series.length,2);
  let nav=1,peak=1;
  const dates=series[0].map(p=>p.date);
  assert.deepEqual(dates,rDateRange(month,r));
  dates.forEach((date,i)=>{
   nav*=1+(r.points.find(p=>p.date===date)?.value??0)/100;
   peak=Math.max(nav,peak);
   assert.ok(Math.abs(series[0][i].total-(nav-1)*100)<1e-6);
   assert.equal(series[1][i].date,date);
   assert.ok(Math.abs(series[1][i].total-(nav/peak-1)*100)<1e-6);
  });
 }
});
function rDateRange(month,r){
 const dates=[];
 for(let t=Date.parse(r.from);t<=Date.parse(r.asOf);t+=86400000){
  const date=new Date(t).toISOString().slice(0,10);
  if(date.startsWith(month)) dates.push(date);
 }
 return dates;
}
