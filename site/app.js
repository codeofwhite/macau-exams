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
function render(){
  const today = new Date(Date.now()+28800000).toISOString().slice(0,10)
  const list = $('#list')
  list.replaceChildren()
  const query = $('input').value.trim().toLowerCase()
  for(const [id,j] of jobs){
    const category = /保安|警察|海關|懲教|消防/.test(j.org)?1:j.org.includes('教育')?2:3
    const [label,cls,when] = status(j.dates,today)
    const name = title(id,j.desc)
    if(tab===4 ? !saved.has(id) : tab && category!==tab) continue
    if($('select').selectedIndex && $('select').value!==label) continue
    if(!(j.org+j.desc+name).toLowerCase().includes(query)) continue
    const row=node('article',''), info=node('div','','info')
    const meta=node('div',j.org+'　·　'+j.day.replaceAll('-','/')+' 公佈','meta')
    if(j.desc.includes('內部')) meta.append(node('span','內部','tag'))
    if(today>=j.day && Date.parse(today)-Date.parse(j.day)<7*86400000) meta.append(node('span','近 7 日','tag'))
    info.append(meta,node('h3',name))
    const state=node('div','','status')
    state.append(node('span',label,cls),node('div',when))
    const source=node('a','公報原文 ↗')
    source.href=j.url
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
    row.append(info,state,source,star)
    list.append(row)
  }
  $('#count').textContent='（'+list.childElementCount+'）'
  if(!list.childElementCount) list.append(node('p',tab===4&&!saved.size?'點選公告旁的 ☆ 加入收藏':'沒有符合條件的公告'))
}
async function refresh(){
  const r=await fetch('jobs.json',{cache:'no-store'})
  if(!r.ok) throw Error(r.status)
  const data=await r.json()
  jobs=Object.entries(data.jobs).sort(([a,x],[b,y])=>y.day.localeCompare(x.day)||b-a)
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
$('input').oninput=$('select').onchange=()=>{if(jobs) render()}
load()
setInterval(load, 15*60*1000)
