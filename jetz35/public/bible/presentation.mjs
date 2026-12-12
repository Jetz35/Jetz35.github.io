const $=id=>document.getElementById(id)
const slide=$('slide')

function fitSlide(){
  if(slide.hidden)return
  slide.style.removeProperty('--verse-size')
  const maxSize=parseFloat(getComputedStyle($('english')).fontSize)
  // Scale only when the content would otherwise extend past the viewport.
  const minSize=Math.min(maxSize,parseFloat(getComputedStyle(document.documentElement).fontSize)*1.25)
  for(let size=maxSize; slide.offsetHeight>window.innerHeight && size>minSize;){
    size=Math.max(minSize,size*0.9)
    slide.style.setProperty('--verse-size',size+'px')
  }
}

window.addEventListener('message',event=>{
  if(event.origin!==location.origin || event.source!==window.opener || event.data?.type!=='bible-verse-slide')return
  const data=event.data.slide
  $('english-reference').textContent=data.englishReference
  $('chinese-reference').textContent=data.chineseReference
  $('english').textContent=data.english
  $('chinese').textContent=data.chinese
  slide.hidden=false
  fitSlide()
  window.scrollTo(0,0)
})
window.addEventListener('resize',fitSlide)

function toggleFullscreen(){
  if(document.fullscreenElement){
    document.exitFullscreen().catch(()=>{})
  }else if(document.fullscreenEnabled){
    document.documentElement.requestFullscreen().catch(()=>{})
  }
}
document.addEventListener('dblclick',toggleFullscreen)
document.addEventListener('keydown',event=>{
  if(event.key.toLowerCase()==='f' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey){
    toggleFullscreen()
  }
})

window.opener?.postMessage({type:'bible-verse-ready'},location.origin)
