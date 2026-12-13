const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const stage=$('.stage'),deck=$('.deck'),canvas=$('.mdeck-canvas-wrap'),slides=$$('.mdeck-slide'),notes=$$('.transcript'),sel=$('select')
let n=1
function fit(){
 let full=document.fullscreenElement||deck.classList.contains('wide')
 let k=Math.min(stage.clientWidth/1280,(innerHeight-(full?68:170))/720)
 if (!full && innerWidth<760) k=stage.clientWidth/1280
 k=Math.max(k,.15)
 canvas.style.transform='scale('+k+')';stage.style.height=k*720+'px';canvas.style.left=(stage.clientWidth-1280*k)/2+'px'
}
function jump(target){
 n=Math.min(slides.length,Math.max(1,Number.parseInt(target,10)||1))
 slides.forEach((s,i)=>{s.classList.toggle('active',i===n-1);notes[i].hidden=i!==n-1})
 sel.value=n;$('#counter').textContent=n+' / '+slides.length
 $('#prev').disabled=n===1;$('#next').disabled=n===slides.length
 $('#switch').hash=n
 history.replaceState(null,'','#'+n)
 if(innerWidth<650&&notes[n-1].querySelector('li'))notes[n-1].querySelector('details').open=true
 fit()
}
$('#prev').onclick=()=>jump(n-1);$('#next').onclick=()=>jump(n+1)
sel.onchange=()=>{jump(sel.value);sel.blur()}
async function full(){
 if(document.fullscreenElement)return document.exitFullscreen()
 if(deck.requestFullscreen&&!deck.classList.contains('wide')){try{await deck.requestFullscreen();return}catch{}}
 deck.classList.toggle('wide');changed()
}
function changed(){$('#fs').textContent=document.fullscreenElement||deck.classList.contains('wide')?'Thu nhỏ':'Toàn màn hình';fit()}
$('#fs').onclick=full
document.addEventListener('fullscreenchange',changed)
window.addEventListener('resize',fit)
window.addEventListener('hashchange',()=>jump(location.hash.slice(1)))
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT'||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Escape'&&deck.classList.contains('wide'))full()
 if(e.key==='f'||e.key==='F')full()
 const t={ArrowLeft:n-1,PageUp:n-1,ArrowRight:n+1,PageDown:n+1,Home:1,End:slides.length}[e.key]
 if(t!=null){e.preventDefault();jump(t)}
})
let x,y
stage.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
stage.ontouchend=e=>{let dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;if(Math.abs(dx)>Math.max(52,Math.abs(dy)*1.5))jump(n+Math.sign(dx))}
jump(location.hash.slice(1))
