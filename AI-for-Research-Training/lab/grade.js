function grade(q,value){
  const x=String(value??'').trim()
  if(!x)return null
  if(q.kind==='number'){
    if(x.endsWith('%')&&q.unit!=='%')return false
    const v=x.replace(/\s*%$/,'').replace(',','.').replace('−','-')
    if(!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(v))return false
    return Math.abs(Number(v)-Number(q.expected))<1e-8
  }
  if(q.kind==='doi')return x.toLowerCase().replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/,'').replace(/[.,]$/,'')===q.expected.toLowerCase()
  return x===q.expected
}
if(typeof module!=='undefined')module.exports=grade
