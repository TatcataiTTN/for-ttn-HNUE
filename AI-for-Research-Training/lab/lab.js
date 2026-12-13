'use strict'
const $=id=>document.getElementById(id)
const key='hnue.ai-research.lab.v1'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
let state={answers:{},notes:{},ratings:{}}
function noSave(){
  $('storage').className='bad'
  $('storage').textContent='Không lưu được trên trình duyệt này. Hãy xuất hồ sơ trước khi rời trang.'
}
try{
  const s=JSON.parse(localStorage.getItem(key))
  if(s&&s.answers&&s.notes&&s.ratings)state=s
}catch{noSave()}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{noSave()}}
const keys=bank.map((q,i)=>q.part[0].toLowerCase()+(i+1))
let section,index,group
const items=s=>bank.filter(q=>q.part[0].toLowerCase()===s)
const url=i=>'#'+keys[i]
const check=i=>grade(bank[i],state.answers[keys[i]])
function progress(){
  const total=group.filter(q=>check(bank.indexOf(q))===true).length
  $('score').textContent=total+'/'+group.length+' đúng'
  $('meter').max=group.length
  $('meter').value=total
  $('list').innerHTML=group.map((q,num)=>{
    const i=bank.indexOf(q),v=check(i),sign=v===null?'':v?'✓':'↺'
    return '<a title="'+esc(q.title)+'" aria-label="'+esc(q.title)+' '+sign+'" class="'+(v===null?'':v?'ok':'bad')+'" '+(i===index?'aria-current="step"':'')+' href="'+url(i)+'">'+pad(num+1)+sign+'</a>'
  }).join('')
}
function result(q){
  const done=check(index)
  $('result').className=done===null?'':done?'ok':'bad'
  const a=q.kind==='number'?q.expected.replace('.',',').replace('-','−'):q.expected
  $('result').innerHTML=done===null?'':'<strong>'+(done?'Chính xác. ':'Cần sửa. ')+'Đáp án đúng là '+esc(a)+(q.unit?' '+q.unit:'')+'.</strong><p>'+esc(q.explain)+'</p>'
  $('retry').hidden=done===null
  $('retry').style.display=done===null?'none':''
  $('submit').textContent=done===null?'Chấm bài':'Chấm lại'
  progress()
}
function render(){
  const page=location.hash.slice(1).toLowerCase()||'a'
  section=/^hoso(?:-(?:[1-9]|1[0-2]))?$/.test(page)?'hoso':page.startsWith('b')?'b':'a'
  document.querySelectorAll('#tabs a').forEach(a=>a.dataset.tab===section?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
  $('practice').hidden=section==='hoso'
  $('portfolio').hidden=section!=='hoso'
  if(section==='hoso'){summary()
    let k=Number(page.slice(5))-1
    if(k>=0)requestAnimationFrame(()=>{
      const field=document.querySelectorAll('[data-field]')[k]
      field.focus({preventScroll:true})
      field.scrollIntoView({block:'center'})
    })
    return}
  group=items(section)
  index=keys.includes(page)?keys.indexOf(page):bank.indexOf(group[0])
  const q=bank[index],saved=state.answers[keys[index]]||''
  const j=group.indexOf(q)
  const prev=index>0?'<a href="'+url(index-1)+'">← Câu trước</a>':'<span></span>'
  const next=index===bank.length-1?'<a class="cta" href="#hoso">Sang hồ sơ →</a>':'<a class="cta" href="'+url(index+1)+'">'+(j===group.length-1?'Sang phần B':'Câu tiếp')+' →</a>'
  const box=q.kind==='choice'?q.options.map((opt,n)=>'<label class="choice"><input required type="radio" name="entry" value="'+n+'" '+(opt===saved?'checked':'')+'>'+esc(opt)+'</label>').join(''):
    '<label class="answer"><input required name="entry" aria-label="Câu trả lời" autocomplete="off" placeholder="'+(q.kind==='doi'?'Nhập DOI hoặc liên kết DOI':'Nhập số, gồm cả dấu nếu âm')+'" value="'+esc(saved)+'"><span>'+q.unit+'</span></label>'
  const table=q.exhibit?'<table aria-label="Dữ liệu bài tập"><thead><tr>'+q.exhibit[0].map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+q.exhibit.slice(1).map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':''
  const pdf=q.source.startsWith('Andrade')?'<a target="_blank" rel="noopener" href="../files/Andrade-2019.pdf">Mở PDF Andrade ↗</a>':''
  const more=q.title==='Khác biệt về đối tượng'?'<a target="_blank" rel="noopener" href="https://doi.org/10.1073/pnas.2422633122">Bastani ↗</a>':''
  $('exercise').innerHTML='<div class="eyebrow">'+q.part+' &nbsp; / &nbsp; CÂU '+pad(j+1)+' TRÊN '+group.length+'</div><h2 id="title">'+esc(q.title)+'</h2><p class="ask" id="ask">'+esc(q.ask)+'</p><div class="source"><a target="_blank" rel="noopener" href="'+q.url+'">'+esc(q.source)+' ↗</a>'+pdf+more+'</div>'+table+
  '<form aria-labelledby="ask" id="form">'+box+'<details><summary>Xem gợi ý</summary><p>'+esc(q.hint)+'</p></details><div class="actions"><button id="submit" type="submit">Chấm bài</button><button id="retry" type="button" class="outline">Làm lại câu này</button></div></form><div id="result" aria-live="polite"></div><div class="move">'+prev+next+'</div>'
  $('form').onsubmit=e=>{
    e.preventDefault()
    const inp=new FormData(e.target).get('entry').trim()
    if(!inp){$('result').textContent='Hãy nhập câu trả lời.';return}
    state.answers[keys[index]]=q.kind==='choice'?q.options[Number(inp)]:inp
    save()
    result(q)
  }
  $('retry').onclick=()=>{delete state.answers[keys[index]];save();render();$('form').querySelector('input').focus()}
  result(q)
}
$('reset').onclick=()=>{
  group.forEach(q=>delete state.answers[keys[bank.indexOf(q)]])
  $('reset').closest('details').open=false
  save();render()
}
const sections=[
 ['A · Lịch sử và tài liệu',[
 ['01 · Vấn đề','Ai cần ra quyết định? Bạn quan sát được gì? Điều gì có thể khiến bạn đổi ý?'],
 ['02 · Lịch sử','Thuật ngữ cũ và mới, bài mốc, nguồn dẫn trước và sau, đoạn văn kiểm chứng từng liên hệ.'],
 ['03 · Bản đọc','Tác giả, nhan đề, DOI, bản đã đọc, ngày truy cập, vị trí dẫn, quyền sử dụng và đính chính.'],
 ['04 · Nhật ký tìm','Ngày, cơ sở dữ liệu, giao diện, chuỗi tìm, bộ lọc, số bản ghi, trùng lặp, lý do loại, lý do dừng.'],
 ['05 · Đối chiếu','Với từng bài, ghi đối tượng, phương pháp, nhóm so sánh, phép đo, thời điểm, kết quả và giới hạn.']]],
 ['B · Đề cương và kiểm chứng',[
 ['06 · Câu hỏi còn mở','Đã biết gì? Phần nào chưa rõ? Đã tìm nghiên cứu có kết quả ngược chưa?'],
 ['07 · Thiết kế','Phương pháp, mẫu, đơn vị quan sát, phép đo và phân tích dự kiến.'],
 ['08 · Quyền và bảo mật','Cần phê duyệt, đồng thuận hoặc giấy phép nào? Dữ liệu nào không được tải lên dịch vụ AI?'],
 ['09 · Tập phân tích','Số người hay số lượt? Cách xử lý thiếu, trùng, loại và phiên bản dữ liệu.'],
 ['10 · Phép kiểm','Nguồn, dòng hoặc bảng, phép tính, đơn vị, kết quả kiểm lại và phương án khác.'],
 ['11 · Kết luận và AI','Nhận định, chứng cứ, giới hạn. Nếu dùng AI, ghi công cụ, ngày, yêu cầu, lỗi và cách sửa.'],
 ['12 · Bàn giao','Đường dẫn, tệp được chia sẻ, cách chạy lại và phản hồi của bạn học.']]]]
const rubric=['Lịch sử và quan hệ giữa các mốc','Định danh, phiên bản và quyền sử dụng','Sự phù hợp của câu hỏi, phương pháp và dữ liệu','Kết quả, giới hạn và phản chứng','Nhật ký AI, quyền chia sẻ và kiểm tra chéo']
const fields=sections.flatMap(s=>s[1])
$('fields').innerHTML=sections.map(([name,rows])=>'<fieldset><legend>'+name+'</legend>'+rows.map(item=>'<label>'+item[0]+'<textarea rows="3" data-field="'+fields.indexOf(item)+'" placeholder="'+item[1]+'">'+esc(state.notes[fields.indexOf(item)]||'')+'</textarea></label>').join('')+'</fieldset>').join('')
$('rubric').innerHTML='<h3>Đánh giá cùng bạn học</h3><p>0 nếu thiếu hoặc sai, 1 nếu đã ghi nhưng chưa kiểm lại được, 2 khi bạn học đối chiếu được căn cứ. Mốc gợi ý là 8/10. Trước khi chia sẻ, cần sửa mọi nguồn không có thật, số không truy được và vấn đề về quyền sử dụng.</p>'+rubric.map((name,i)=>'<label>'+name+'<select data-rate="'+i+'">'+['','0','1','2'].map(v=>'<option value="'+v+'" '+(v===state.ratings[i]?'selected':'')+'>'+(v||'—')+'</option>').join('')+'</select></label>').join('')+'<strong id="total"></strong>'
function summary(){
  const n=fields.filter((_,i)=>state.notes[i]?.trim()).length
  $('filled').textContent='Đã điền '+n+'/'+fields.length+' mục'
  const scores=rubric.map((_,i)=>state.ratings[i]||'')
  $('total').textContent=scores.includes('')?'Còn '+scores.filter(x=>x==='').length+' tiêu chí chưa đánh giá.':'Bạn học đánh giá '+scores.reduce((a,b)=>a+Number(b),0)+'/10 điểm.'
}
$('portfolio').oninput=({target:t})=>{
  if(t.dataset.field!=null)state.notes[t.dataset.field]=t.value
  if(t.dataset.rate!=null)state.ratings[t.dataset.rate]=t.value
  save();summary()
}
function report(){
  const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/([\[\]!*])/g,'\\$1')
  return ['# Hồ sơ nghiên cứu',new Date().toLocaleDateString('vi-VN'),...fields.map(([t],i)=>'## '+t+'\n\n'+safe(state.notes[i]?.trim()||'Chưa ghi')),'## Đánh giá cùng bạn học',...rubric.map((t,i)=>t+' · '+(state.ratings[i]||'Chưa chấm')),$('total').textContent,'## Thực hành tự chấm',...bank.map((q,i)=>q.part+' · '+q.title+' — '+(check(i)===null?'Chưa làm':check(i)?'Đúng':'Cần sửa'))].join('\n\n')
}
$('export').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([report()],{type:'text/markdown;charset=utf-8'}));a.download='ho-so-nghien-cuu.md';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
$('print').onclick=()=>window.print()
window.onbeforeprint=()=>{
  const p=document.createElement('div')
  p.id='printable';p.textContent=report().replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');document.body.append(p)
}
window.onafterprint=()=>$('printable')?.remove()
window.onhashchange=()=>{render();if(innerWidth<=840&&keys.includes(location.hash.slice(1)))$('exercise').scrollIntoView();else scrollTo(0,0)}
render()
