const $ = s => document.querySelector(s)
const saved = new Set(JSON.parse(localStorage.getItem('saved') || '[]'))
const tabs = [...document.querySelectorAll('#tabs button')]
let jobs = [], tab = 0
function node(type, text, cls='') {
  const el = document.createElement(type)
  el.textContent = text
  el.className = cls
  return el
}
function status(d, today) {
  if (!d) return ['日期待核','check','請查閱原文']
  if (today > d[1]) return ['已截止','',d[1].replaceAll('-','/')]
  if (today < d[0]) return ['即將開始','soon',d[0].slice(5).replace('-','/')+' – '+d[1].replaceAll('-','/')]
  return ['報名中','open',today===d[1]?'今日截止，請核對時間':d[1].replaceAll('-','/')+' 截止']
}
function title(id,desc) {
  if(id==='100501') return '第36屆保安學員培訓課程 · 警務195名、消防75名'
  return desc.replace(/^通告一則，關於(為填補)?/,'').replace(/的統一管理制度的普通的專業或職務能力評估對外開考。|，以考核方式(進行對外)?開考.*|。$/,'').replace('學科領域：','').replace('教學語言為','').replace('主要任教科目為','')
}
const expanded = new Set()
function money(points){
  return 'MOP '+(points*94).toLocaleString('en-US')
}
function reference(label,url){
  const a=node('a',label+' ↗')
  a.href=url
  a.target='_blank'
  a.rel='noopener'
  return a
}
function universityPanel(j){
  const panel=node('details','')
  const summary=node('summary','')
  summary.append(node('b','公立大學獨立招聘'),node('strong','職位編號與申請'))
  const box=node('div','','report')
  box.append(node('h4',j.ref),node('p','學歷、薪酬及申請期限請查閱職位說明。校內公告展示期與申請期可能不同。'),reference('澳大招聘頁',j.url))
  panel.append(summary,box)
  return panel
}
function analysisPanel(id,j,profile){
  const panel=node('details','')
  const summary=node('summary','')
  summary.append(node('b',j.points?money(j.points)+'／月':profile?.salary||'薪俸待核'))
  if(j.seats) summary.append(node('span',j.seats+' 名額'))
  if(profile) summary.append(node('span',profile.level))
  summary.append(node('strong','報考難度與歷年數據'))
  panel.append(summary)
  const box=node('div','','report')
  function field(title,text){
    box.append(node('h4',title),node('div',text))
  }
  if(j.points || j.training){
    const pay=[]
    if(j.training) pay.push('受訓 '+j.training+' 點 · '+money(j.training))
    if(j.points) pay.push('入職 '+j.points+' 點 · '+money(j.points))
    field('每月基本薪俸',pay.join('\n'))
    const basis=node('p','按每點 94 澳門元換算，未計津貼、扣款及原薪例外。')
    basis.append(reference('換算依據','https://www.fsm.gov.mo/esfsm/Media/Default/ApplyForm/brouchure2025.pdf#page=2'))
    box.append(basis)
  }
  if(profile) field('報考門檻',profile.entry)
  if(id==='98649'){
    field('報考門檻','成年澳門永久性居民。接受計算機科學、軟件工程、電腦法證、資訊保安、網絡安全等相關學士或公告所列同等學歷。')
    field('淘汰制','知識考試 50%、心理評估 10%、甄選面試 40%，通過後尚須實習。')
  }
  field('考核與難點',profile?.exam || j.exams.join('、') || '考核方式請核對公報。')
  if(profile){
    box.append(node('h4','歷屆與相關開考'))
    for(const [year,desc,total,url] of profile.history){
      const item=node('div','','record')
      item.append(url?reference(year,url):node('span',year),node('span',desc),node('b',total))
      box.append(item)
    }
    box.append(node('p',profile.note))
    if(profile.ref) box.append(reference(...profile.ref))
  }else{
    box.append(node('p','本次僅列公報自動識別的資料，報考人數及歷年資料待核。'))
  }
  box.append(node('p','僅列部分條件，另須核對居民身份、任職資格及公報所列其他限制。'))
  panel.append(box)
  panel.open=expanded.has(id)
  panel.ontoggle=()=>{
    if(!panel.isConnected) return
    if(panel.open) expanded.add(id)
    else expanded.delete(id)
  }
  return panel
}
function render(){
  const today = new Date(Date.now()+28800000).toISOString().slice(0,10)
  const list = $('#list')
  list.replaceChildren()
  const query = $('input').value.trim().toLowerCase().replaceAll('计算机','計算機').replaceAll('软件','軟件').replaceAll('数据','數據').replaceAll('资讯','資訊').replaceAll('网络','網絡').replaceAll('机器人','機器人')
  $('#focus').hidden=tab!==0
  $('#heading').textContent=tab===0?'科技職位':'招聘公告'
  const key = ['day','points','seats'][$('#sort').selectedIndex]
  const ordered=key==='day'? [...jobs].sort((a,b)=>Number(!!(a[1].expired||a[1].historic))-Number(!!(b[1].expired||b[1].historic))):[...jobs].sort((a,b)=>(b[1][key]??-1)-(a[1][key]??-1))
  for(const [id,j] of ordered){
    const category = /保安|警察|海關|懲教|消防/.test(j.org)?2:j.org.includes('教育')?3:4
    const [label,cls,when] = j.expired||j.historic ? ['往期參考','',j.notice?'公告已過期':'歷史開考'] : status(j.dates,today)
    const name = title(id,j.desc)
    if(tab===0 && (!j.topics.length || ($('#topic').value && !j.topics.includes($('#topic').value)))) continue
    if(tab===0 && $('#employer').selectedIndex && $('#employer').selectedIndex!==(j.notice?2:1)) continue
    if(tab===5 ? !saved.has(id) : tab>1 && category!==tab) continue
    if($('select').selectedIndex && $('select').value!==label) continue
    const text=[j.org,j.desc,name,j.ref,...j.topics].join(' ').toLowerCase()
    if(query==='ai' ? !j.topics.includes('人工智能 AI') : !text.includes(query)) continue
    const row=node('article',''), info=node('div','','info')
    const meta=node('div',j.org+'　·　'+j.day.replaceAll('-','/')+' 公佈','meta')
    if(tab===0 && !j.notice) meta.append(node('span','政府開考','tag'))
    if(j.desc.includes('內部')) meta.append(node('span','內部','tag'))
    if(today>=j.day && Date.parse(today)-Date.parse(j.day)<7*86400000) meta.append(node('span','近 7 日','tag'))
    info.append(meta,node('h3',name))
    if(j.topics.length){
      const tags=node('div','','topics')
      for(const topic of j.topics) tags.append(node('span',topic))
      if(j.desc.includes('教師')) tags.append(node('em','須核對師範培訓及教學語言'))
      if(j.notice) tags.append(node('em',/professor/i.test(name)?'高校教研職':'研究職位'))
      info.append(tags)
    }
    const state=node('div','','status')
    state.append(node('span',label,cls),node('div',when))
    const source=node('a',j.notice?'澳大公告 ↗':'公報原文 ↗')
    source.href=j.notice||j.url
    source.target='_blank'
    source.rel='noopener'
    const star=node('button',saved.has(id)?'★':'☆',saved.has(id)?'saved':'')
    star.setAttribute('aria-label',(saved.has(id)?'取消收藏':'收藏')+name)
    star.onclick=()=>{
      if(saved.has(id)) saved.delete(id)
      else saved.add(id)
      localStorage.setItem('saved',JSON.stringify([...saved]))
      render()
    }
    const panel=j.notice?universityPanel(j):analysisPanel(id,j,profiles[id])
    row.append(info,state,source,star,panel)
    list.append(row)
  }
  $('#count').textContent='（'+list.childElementCount+'）'
  if(!list.childElementCount) list.append(node('p',tab===4&&!saved.size?'點選公告旁的 ☆ 加入收藏':'沒有符合條件的公告'))
}
async function refresh(){
  const r=await fetch('jobs.json',{cache:'no-store'})
  if(!r.ok) throw Error(r.status)
  const data=await r.json()
  jobs=Object.entries(data.jobs).sort(([a,x],[b,y])=>y.day.localeCompare(x.day)||b.localeCompare(a,undefined,{numeric:true}))
  const topic=$('#topic'), selected=topic.value
  topic.replaceChildren(new Option('所有科技方向',''))
  for(const label of new Set(jobs.flatMap(([,j])=>j.topics))) topic.add(new Option(label,label))
  if([...topic.options].some(opt=>opt.value===selected)) topic.value=selected
  const stale=Date.now()-Date.parse(data.updated)>36*3600000
  $('#stamp').style.color=stale?'#993800':''
  $('#stamp').textContent=(stale?'更新延遲 · ':'更新於 ')+data.updated.slice(0,16).replace('T',' ').replaceAll('-','/')+' 澳門時間'
  render()
}
function load(){
  refresh().catch(error=>{
    $('#stamp').textContent='更新失敗，請直接查閱特區公報'
    $('#stamp').style.color='#993800'
    console.error(error)
  })
}
tabs.forEach((button,i)=>button.onclick=()=>{
  tab=i
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
  render()
})
$('#employer').onchange=$('#topic').onchange=$('#sort').onchange=$('input').oninput=$('select').onchange=()=>{if(jobs) render()}
load()
setInterval(load, 15*60*1000)
