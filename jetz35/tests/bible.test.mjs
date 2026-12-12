import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse,ReadingQueue} from '../public/bible/core.mjs'
const books=JSON.parse(readFileSync(new URL('../public/bible/cuv.json',import.meta.url)))
for(const [input,ref] of [
  ['John chapter three verse sixteen',['JHN',3,16]],['John 3:16',['JHN',3,16]],
  ['约翰福音第三章第十六节',['JHN',3,16]],['詩篇一百一十九篇一百七十六節',['PSA',119,176]],
  ['first John one nine',['1JN',1,9]],['John 99:1',null],['John 3:99',null],
  ['One John chapter one verse nine.',['1JN',1,9]],['John three colon sixteen!',['JHN',3,16]],
  ['John 3',null],['John 3:16 or 17',null],['Genesis 24:30',['GEN',24,30]]
])test(input,()=>assert.deepEqual(parse(input,books),ref))
test('queue supports duplicates, move, remove, next and boundaries',()=>{
  const q=new ReadingQueue(), a=['JHN',3,16], b=['GEN',1,1]
  q.add(a);q.add(b);q.add(a);q.move(1,-1);q.move(0,-1);q.remove(2)
  assert.deepEqual(q.next(),b);assert.deepEqual(q.next(),a);assert.equal(q.next(),undefined)
})

