import assert from 'node:assert/strict';

const base = process.argv[2] || 'http://127.0.0.1:8787';
async function call(data, status=200) {
  const response = await fetch(base+'/api/room',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
  assert.equal(response.status,status, (await response.clone().text()).slice(0,160));
  return response.json();
}
await call({action:'create',capacity:2,groups:3},400);
const host=await call({action:'create',capacity:11,groups:3});
const player=()=>({action:'player',room:host.room,token:crypto.randomUUID()});
const first=player();
const seats=await Promise.all([first,...Array.from({length:10},player)].map(p=>call(p)));
assert.equal(new Set(seats.map(p=>p.name)).size,11);
assert.deepEqual([1,2,3].map(n=>seats.filter(p=>p.team===n).length).sort(),[3,4,4]);
assert.deepEqual(await call(first),seats[0]);
await call(player(),409);
await call({...first,action:'host'},403);
const board=await call({...host,action:'host'});
const {id,team}=board.players.find(p=>p.name===seats[0].name);
const move={...host,action:'change',id,team:team%3+1};
await call({...move,token:first.token},403);
await call({...move,team:4},400);
await call(move);
assert.deepEqual(await call(first),{...seats[0],team:move.team,moves:1});
await call({...move,team:0});
assert.equal((await call(first)).team,0);
await call(player());
assert.equal((await call({...host,action:'host'})).players.length,11);
console.log("Passed concurrent joins, balance, names, capacity, refresh, host authorization, move, removal and refill.");
