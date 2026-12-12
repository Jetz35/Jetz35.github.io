const small = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
const digits = '零一二三四五六七八九'
function english(n) {
  if (n < 20) return small[n]
  if (n < 100) return tens[Math.floor(n/10)] + (n%10 ? ' '+small[n%10] : '')
  return 'one hundred' + (n%100 ? ' '+english(n%100) : '')
}
function chinese(n) {
  if (n < 10) return digits[n]
  if (n < 100) return (n < 20 ? '' : digits[Math.floor(n/10)])+'十'+(n%10 ? digits[n%10] : '')
  return '一百'+(n===100 ? '' : n%100<10 ? '零'+digits[n%10] : (n%100<20 ? '一' : '')+chinese(n%100))
}
const numbers = new Map()
for (let n=1;n<=176;n++) {
  for (const value of [String(n),english(n),chinese(n)]) numbers.set(value,n)
}
const trad='創記數約書亞師紀歷詩傳賽結彌鴻該瑪馬羅後門來猶啟錄'
const simp='创记数约书亚师纪历诗传赛结弥鸿该玛马罗后门来犹启录'
function normalize(s) {
  return s.normalize('NFKC').toLowerCase().replace(/[两兩]/g,'二')
    .replace(/〇/g,'零').replace(/廿/g,'二十').replace(/卅/g,'三十')
    .replace(/-/g,' ').replace(/\bhundred and\b/g,'hundred')
    .replace(/[,.!?，。！？]/g,' ').replace(/\s+/g,' ').trim()
    .split('').map(c=>simp.includes(c)?trad[simp.indexOf(c)]:c).join('')
}
export function verseKey(book,chapter,v) {
  const verses=book?.chapters[chapter] || {}
  return Object.keys(verses).find(key=>{
    const [first,last=first]=key.split('-').map(Number)
    return first<=v && v<=last
  })
}
export function parse(input,books) {
  const s=normalize(input)
  for (const [id,book] of Object.entries(books)) {
    const aliases=[book.en,book.zh,id]
    if(/^[123] /.test(book.en)) {
      const number=Number(book.en[0])
      const name=book.en.slice(1)
      aliases.push(['','first','second','third'][number]+name,small[number]+name)
    }
    if(id==='PSA') aliases.push('Psalm')
    for(const alias of aliases.map(normalize)) {
      if(!s.startsWith(alias)) continue
      const tail=s.slice(alias.length).trim().replace(/^chapter\s+|^第/,'').replace(/(?:節|节|篇)$/,'').trim()
      const parts=tail.split(/\s*(?:章|篇|:|\b(?:verses?|colon)\b)\s*(?:第)?/).map(x=>x.trim())
      const candidates=parts.length===2?[parts]:parts.length===1?Array.from(tail.matchAll(/ /g),m=>[tail.slice(0,m.index),tail.slice(m.index+1)]):[]
      const matches=candidates.map(([a,b])=>[numbers.get(a),numbers.get(b)]).filter(([c,v])=>c&&v&&verseKey(book,c,v))
      if(matches.length===1) return [id,...matches[0]]
    }
  }
  return null
}
export class ReadingQueue {
  items=[]
  add(ref){this.items.push([...ref])}
  move(i,delta){
    const j=i+delta
    if(i>=0&&i<this.items.length&&j>=0&&j<this.items.length)
      [this.items[i],this.items[j]]=[this.items[j],this.items[i]]
  }
  remove(i){if(i>=0&&i<this.items.length)this.items.splice(i,1)}
  next(){return this.items.shift()}
}
