'use strict';
const {papers,edges,lanes}=sourceData;
const $=s=>document.querySelector(s);
const colors=['#835000','#633e9a','#006964','#1d52a1','#a43b35'];
const layouts={
  5:[[0],[1],[2],[3],[4]],
  4:[[0],[1],[2],[3,4]],
  3:[[0],[1,2],[3,4]]
};
const plot=$('#plot'), pick=$('#pick'), detail=$('#detail');
const short=p=>p.surname+' ('+p.year+')';
const paper=n=>papers[n-1];
const escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const hashID=()=>Number((/^#bai-(\d+)$/.exec(location.hash)||[])[1]);
let active=paper(hashID())?hashID():8, count=5;
const groups=()=>layouts[count];
const laneOf=p=>groups().findIndex(g=>g.includes(p.lane-1));
const laneTitle=g=>g.length===1?lanes[g[0]]:g[0]===1?'Tự điều chỉnh và đánh giá':'AI trong giáo dục';
const ext=(url,label,cl='')=>'<a href="'+url+'" target="_blank" rel="noopener" class="'+cl+'">'+label+'</a>';
function renderPlot(){
  document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.n)===count));
  const legend=groups().map((g,i)=>'<div class="mini" style="--hue:'+colors[g[0]]+'"><i>'+(i+1)+'</i>'+laneTitle(g)+'</div>').join('');
  $('#merge').innerHTML=([
    'Gộp theo dõi nhận thức với đánh giá và phản hồi. Hai tuyến AI cũng được gộp.',
    'Tách theo dõi nhận thức khỏi đánh giá và phản hồi. Hai tuyến AI vẫn được gộp.',
    'Tách vai trò của AI khỏi các thử nghiệm gia sư AI. Chọn một chấm để đọc và lần theo trích dẫn.'
  ])[count-3];
  document.querySelectorAll('.mini').forEach(el=>el.remove());
  plot.insertAdjacentHTML('beforebegin',legend);
  plot.style.setProperty('--count',count);
  plot.innerHTML=groups().map((g,i)=>'<div class="rail" style="--row:'+(i+2)+';--hue:'+colors[g[0]]+'"><b>'+laneTitle(g)+'</b><i>'+(i+1)+'</i></div>').join('')+
    papers.map(p=>'<span class="axis" aria-hidden="true" style="--col:'+(p.id+1)+'">'+p.year+'</span>').join('')+
    '<svg aria-hidden="true" width="100%" height="100%"></svg>'+
    papers.map(p=>{
      const n=laneOf(p), label=escapeText(short(p)+' · '+laneTitle(groups()[n])+' · '+p.label);
      return '<button type="button" data-id="'+p.id+'" aria-label="'+label+'" title="'+label+'" class="point" style="--col:'+(p.id+1)+';--row:'+(n+2)+';--hue:'+colors[groups()[n][0]]+'"><i></i><span>'+escapeText(p.surname)+'</span></button>';
    }).join('');
  updateActive();
}
function drawLinks(){
  const svg=$('svg');
  if(!$('#show').checked){svg.innerHTML='';return}
  const parent=plot.getBoundingClientRect(), vertical=matchMedia('(max-width:1000px)').matches;
  const points=papers.map(p=>{
    const r=$('[data-id="'+p.id+'"] i').getBoundingClientRect();
    return [r.left+r.width/2-parent.left,r.top+r.height/2-parent.top];
  });
  const colors=['#697f9f','#193a82'];
  let content='<defs>'+colors.map((c,i)=>'<marker id="arr'+i+'" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L9 4.5 L0 9 Z" fill="'+c+'"/></marker>').join('')+'</defs>';
  const on=e=>+(e.source===active||e.target===active);
  const clean=points.map(([x,y])=>vertical?[y,x]:[x,y]);
  const pair=(u,v)=>vertical?v+' '+u:u+' '+v;
  for (const e of [...edges].sort((a,b)=>on(a)-on(b))) {
    const [x1,y1]=clean[e.source-1], [x2,y2]=clean[e.target-1], d=x1-x2;
    const dy=y1-y2, gap=vertical?Math.max(13,Math.min(33,(parent.width-130)/count*.50)):31;
    const scale={5:.68,7:.65,8:1.14,10:count===3?1.67:1.2,11:1.1};
    const arc=dy===0 ? scale[e.source]*gap : 0;
    let a=y1-arc,b=y2-arc;
    if(dy!==0){a=y1-gap;b=y2+gap}
    const travel=(x,y,xt,yt,margin)=>{
      const len=Math.hypot(xt-x,yt-y);
      return pair(x+margin*(xt-x)/len,y+margin*(yt-y)/len);
    };
    const c1=x1-d*.17,c2=x2+d*.17;
    const start=travel(x1,y1,c1,a,9),end=travel(x2,y2,c2,b,14);
    let path='M'+start+' C'+pair(c1,a)+' '+pair(c2,b)+' '+end;
    if(e.source===13) {
      // Route this long link around the dense central lanes and their labels.
      const outer=x1+(vertical?-20:0), inset=vertical?Math.min(14,gap):20;
      const left=y2-inset;
      path='M'+pair(x1,y1-10)+' Q'+pair(outer,y1-16)+' '+pair(outer,y1-25)+
           ' L'+pair(outer,left+18)+' Q'+pair(outer,left)+' '+pair(outer-22,left)+
           ' L'+pair(x2+55,left)+' Q'+pair(x2+28,left)+' '+pair(x2+13,y2-5);
    }
    content+='<path d="'+path+'" fill="none" stroke="'+colors[on(e)]+'" opacity="'+(on(e)?1:.74)+'" stroke-width="'+(on(e)?2.7:1.6)+'" marker-end="url(#arr'+on(e)+')"/>';
  }
  svg.innerHTML=content;
}
function updateActive(){
  const p=paper(active);
  document.querySelectorAll('.point').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.id===active));
  pick.value=active;
  $('#prev').disabled=active===1; $('#next').disabled=active===papers.length;
  drawLinks();
  const item=escapeText, related=edges.filter(e=>e.target===active||e.source===active);
  const locator=[p.journal,'tập '+p.volume,p.issue?'số '+p.issue:'',p.pages?'tr. '+p.pages:'',p.article?'bài '+p.article:''].filter(Boolean).join(', ');
  const files={
    8:[['../files/Andrade-2019.pdf#page=9','PDF mở · tr. 9 ↗'],['https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2019.00087/pdf','Frontiers ↗']],
    13:[['https://www.nature.com/articles/s41598-025-97652-6','Toàn văn ↗']],
    14:[['https://hamsabastani.github.io/education_llm.pdf#page=10','PDF tác giả · Bảng 1 ↗'],['https://pmc.ncbi.nlm.nih.gov/articles/PMC12403119/','Đính chính ↗']]
  };
  const trail=related.map(e=>{
    const backwards=e.source===active, other=paper(backwards?e.target:e.source);
    return '<button class="trace" data-go="'+other.id+'"><strong>'+(backwards?'Dò ngược · ':'Dò xuôi · ')+item(short(other))+' →</strong><small>'+item(e.evidence)+'</small></button>';
  }).join('');
  detail.innerHTML='<div><div class="eyebrow">'+item(short(p))+' · '+item(laneTitle(groups()[laneOf(p)]))+'</div>'+
    '<h2>'+item(p.label)+'</h2><p>'+item(p.note)+'</p><p class="question">'+item(p.question)+'</p>'+
    '<div class="actions">'+ext(p.url,'Mở DOI ↗','primary')+(files[p.id]||[]).map(([u,n])=>ext(u,n)).join('')+'</div>'+
    '<p class="meta"><i lang="en">'+item(p.title)+'</i><br>'+item(locator)+'</p>'+
    '<details><summary>Kiểm tra bản ghi thư mục</summary><p class="meta">'+item(p.authors)+'</p><p class="meta">Năm trên biểu đồ '+p.year+(p.online?' · Ngày trực tuyến theo Crossref '+p.online.split('-').reverse().join('/'):'')+'</p><p>'+ext(p.url,item(p.doi))+' · '+ext('https://api.crossref.org/works/'+p.doi,'Crossref ↗')+'</p></details></div>'+
    '<div><h3>Truy vết trong 14 bài</h3>'+(trail||'<p>Bản ghi hiện có chưa cho thấy liên kết DOI với bài khác trong tập. Hãy mở mục tài liệu tham khảo và tìm thêm ngoài tập này.</p>')+
    '<p class="hint">Dò ngược để đọc nguồn mà bài này trích. Dò xuôi để xem ai đã trích bài này. Đọc cả đoạn xung quanh trích dẫn để biết tác giả dùng ý nào.</p>'+
    '<div class="actions">'+ext('https://scholar.google.com/scholar?q='+encodeURIComponent('"'+p.title+'"'),'Tìm nhan đề trên Scholar ↗')+'</div></div>';
}
function select(id,read=false){
  if (!paper(id)) return;
  active=id;updateActive();
  try{history.replaceState(null,'','#bai-'+id)}catch{}
  if(read){detail.focus({preventScroll:true});detail.scrollIntoView({block:'nearest'})}
}
for(const p of papers)pick.add(new Option(p.year+' · '+p.surname,p.id));
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{count=Number(b.dataset.n);renderPlot()});
$('#show').onchange=drawLinks;
$('#prev').onclick=()=>select(active-1);
$('#next').onclick=()=>select(active+1);
pick.onchange=()=>select(+pick.value);
$('#read').onclick=e=>{e.preventDefault();detail.focus();detail.scrollIntoView({block:'start'})};
plot.onclick=e=>{const b=e.target.closest('[data-id]'); if(b) select(+b.dataset.id,matchMedia('(max-width:1000px)').matches)};
detail.onclick=e=>{const b=e.target.closest('[data-go]'); if(b) select(+b.dataset.go,true)};
window.addEventListener('hashchange',()=>{if(paper(hashID())) select(hashID())});
renderPlot();
new ResizeObserver(drawLinks).observe(plot);
