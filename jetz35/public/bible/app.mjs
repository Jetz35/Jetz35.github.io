import {parse,verseKey,ReadingQueue} from './core.mjs'
const $ = id=>document.getElementById(id)
const books=await fetch('./cuv.json').then(r=>r.json()).catch(error=>{ document.getElementById('title').textContent='Could not load the Bible. Please refresh.'; throw error })
const queue=new ReadingQueue()
const label=([id,c,v])=>books[id].en+' '+c+':'+v
const selected=()=>[$('book').value,Number($('chapter').value),Number($('verse').value)]
function options(target,items){
  $(target).replaceChildren(...items.map(([value,title])=>new Option(title,value)))
}
function verses(){
  const [id,c]=selected()
  const keys=Object.keys(books[id].chapters[c])
  const all=keys.flatMap(k=>{
    const [a,b=a]=k.split('-').map(Number)
    return Array.from({length:b-a+1},(_,i)=>a+i)
  }).sort((a,b)=>a-b)
  options('verse',all.map(n=>[n,n]))
}
function chapters(){
  options('chapter',Object.keys(books[$('book').value].chapters).map(n=>[n,n]))
  verses()
}
options('book',Object.entries(books).map(([id,b])=>[id,b.en+' · '+b.zh]))
$('book').value='JHN'
chapters()
$('chapter').value='3'
verses()
$('verse').value='16'
$('book').onchange=chapters
$('chapter').onchange=verses
let presenter
let currentSlide
function sendSlide(){
  if(currentSlide && presenter && !presenter.closed){
    presenter.postMessage({type:'bible-verse-slide',slide:currentSlide},location.origin)
  }
}
window.addEventListener('message',event=>{
  if(event.origin===location.origin && event.source===presenter && event.data?.type==='bible-verse-ready'){
    sendSlide()
  }
})
$('present').onclick=()=>{
  if(!presenter || presenter.closed){
    presenter=window.open('./presentation.html','_blank','popup,width=1100,height=700')
  }
  if(!presenter){
    $('present-status').textContent='Allow pop-ups for this site, then click Open presentation again.'
    return
  }
  presenter.focus()
  $('present-status').textContent='Move the presentation window to your display. Press F or double-click the slide for full screen.'
}
$('present').disabled=false

let ylt, revision=0
async function display(ref){
  const [id,c,v]=ref
  const key=verseKey(books[id],c,v)
  const token=++revision
  $('title').textContent=label(ref)+' · '+books[id].zh
  $('zh').textContent=(key.includes('-')?'〔'+key+'〕 ':'')+books[id].chapters[c][key]
  $('ylt').textContent='Loading…'
  $('ylt-note').textContent=''
  let result
  try{
    ylt ??= fetch('./ylt.json').then(r=>r.json())
    const reference = ref.join('.')
    const alternate = {'3JN.1.15':'3JN.1.14','REV.12.18':'REV.13.1'}[reference]
    result = {alternate, text:(await ylt)[alternate || reference]}
  }catch{
    ylt=undefined; if(token===revision)$('ylt').textContent='YLT lookup failed. Please retry.'
    return
  }
  if(token!==revision)return
  $('ylt').textContent=result.text || 'This reference is unavailable in the bundled YLT edition.'
  const englishReference=result.alternate?label(result.alternate.split('.')):label(ref)
  if(result.alternate)$('ylt-note').textContent='Included in YLT '+englishReference+'.'
  if(result.text){
    currentSlide={
      englishReference,
      chineseReference:books[id].zh+' '+c+':'+key,
      english:result.text,
      chinese:books[id].chapters[c][key],
    }
    sendSlide()
  }
}
function render(){
  $('queue').replaceChildren()
  $('empty').hidden=!!queue.items.length
  $('next').disabled=!queue.items.length
  queue.items.forEach((ref,i)=>{
    const li=document.createElement('li')
    const span=document.createElement('span')
    span.textContent=label(ref)
    li.append(span)
    for(const [name,disabled,fn] of [['Up',i===0,()=>queue.move(i,-1)],['Down',i===queue.items.length-1,()=>queue.move(i,1)],['Remove',false,()=>queue.remove(i)]]){
      const button=document.createElement('button')
      button.textContent=name
      button.disabled=disabled
      button.setAttribute('aria-label',name+' '+label(ref))
      button.onclick=()=>{fn();render()}
      li.append(button)
    }
    $('queue').append(li)
  })
}
function add(ref){queue.add(ref);render()}
$('add').onclick=()=>add(selected())
$('read').onclick=()=>display(selected())
$('next').onclick=()=>{const ref=queue.next();if(ref)display(ref);render()}
let pending
function review(){
  pending=parse($('transcript').value,books)
  $('parsed').textContent=pending?'Confirm '+label(pending):'Enter a book, chapter and verse.'
  $('confirm').disabled=$('enqueue').disabled=!pending
}
$('transcript').oninput=()=>{
  $('alternatives').replaceChildren()
  review()
}
$('confirm').onclick=()=>pending&&display(pending)
$('enqueue').onclick=()=>pending&&add(pending)
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
const speechMessages=new Map([
  ['not-allowed','Microphone permission was denied. Allow it for this site and check your system microphone settings.'],
  ['audio-capture','No microphone input is available. Check your input device and system microphone settings.'],
  ['service-not-allowed','The browser blocked its speech service. Try a browser with speech recognition enabled.'],
  ['language-not-supported','The browser speech service does not support the selected language. Try another language or type the reference.'],
  ['network','The browser could not reach its speech service. Check your internet connection or type the reference.'],
  ['no-speech','No speech was detected. Check your input device and speak after listening starts.'],
  ['aborted','Listening was interrupted. Start listening to try again.'],
])
let active
if(!Recognition){
  $('mic').disabled=true
  $('speech').textContent='Speech recognition is unavailable in this browser. Type or use the picker.'
}
$('mic').onclick=()=>{
  if(active){
    active.stop()
    $('mic').disabled=true
    $('speech').textContent='Finishing…'
    return
  }
  $('alternatives').replaceChildren()
  const recognition=new Recognition()
  recognition.lang=$('locale').value
  recognition.continuous=false
  recognition.interimResults=false
  recognition.maxAlternatives=3
  let finished=false
  recognition.onaudiostart=()=>{
    if(!finished && !$('mic').disabled)$('speech').textContent='Listening… Say a book, chapter and verse.'
  }
  recognition.onresult=event=>{
    finished=true
    const results=Array.from(event.results[event.resultIndex])
    $('transcript').value=results[0].transcript
    review()
    const seen=new Set(pending?[label(pending)]:[])
    for(const {transcript} of results.slice(1)){
      const ref=parse(transcript,books)
      if(!ref || seen.has(label(ref)))continue
      seen.add(label(ref))
      const button=document.createElement('button')
      button.textContent='Use '+label(ref)
      button.onclick=()=>{
        $('transcript').value=transcript
        $('transcript').oninput()
        $('speech').textContent='Review the selected transcript.'
        $('transcript').focus()
      }
      $('alternatives').append(button)
    }
    $('speech').textContent=pending?'Review the transcript below.':'Speech was heard. Edit the transcript or choose an alternative reference if shown.'
  }
  recognition.onerror=event=>{
    finished=true
    $('speech').textContent=speechMessages.get(event.error) || 'Speech recognition failed ('+event.error+'). Try again or type the reference.'
  }
  recognition.onend=()=>{
    active=null
    $('mic').textContent='Start listening'
    $('mic').disabled=false
    if(!finished)$('speech').textContent='Listening ended without a transcript. Try again or type the reference.'
  }
  try{
    recognition.start()
    active=recognition
    $('mic').textContent='Stop listening'
    $('speech').textContent='Starting microphone…'
  }catch(error){
    $('speech').textContent=error.name==='NotAllowedError'?speechMessages.get('not-allowed'):'The browser could not start speech recognition. Try again or type the reference.'
  }
}
review()
display(selected())


