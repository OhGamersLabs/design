import {alias,kinds,forms,habitats,traits} from './names.js'

const at=sel=>document.querySelector(sel)
const grid=at('#grid'),screen=matchMedia('(max-width:970px)')
const inArchive=location.pathname.includes('/site/botany/')
const home=inArchive?'../../history/disc#starport-botany':'../../?flora=plane'
const stand=code=>inArchive?'../../history/disc#flora-'+code:'../../?flora='+code
at('.back').href=home
at('.back').textContent=inArchive?'圆盘城花木档案 ↗':'白塔花木志 ↗'
const escape=s=>String(s).replace(/[&<>"']/g,c=>({38:'&amp;',60:'&lt;',62:'&gt;',34:'&quot;',39:'&#39;'})[c.charCodeAt()])
const terms=v=>String(v).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const height=q=>(q.height>=1?q.height+' m':q.height>=.01?+(q.height*100).toFixed(2)+' cm':+(q.height*1000).toFixed(1)+' mm')
const groupName=q=>q.kind==='tree'?forms[q.type]||kinds.tree:kinds[q.kind]
const filters=['search','kind','habitat','trait','sort']
const desk=at('#desk')
const detail=document.createElement('dialog')
detail.id='exam'
detail.setAttribute('aria-label','查看参考植物')
document.body.append(detail)
const close='<button data-dismiss type="button" aria-label="关闭">×</button>'
let entries=[],tray=[],range='all',selected,page=0,columns=8,rows=7,size=12,totalPages=1
let notice
const key='white-tower-botany-tray-v1'
const kind=at('#kind')
const option=(el,choices)=>Object.entries(choices).forEach(([value,name])=>el.add(new Option(name,value)))
const summary=()=>filters.map(k=>at('#'+k).value)
function warn(text){
 const box=at('#toast')
 box.hidden=false;box.textContent=text
 clearTimeout(notice);notice=setTimeout(()=>box.hidden=true,2680)
}
function remember(){
 const fields=new URLSearchParams()
 for(const f of filters){
   const value=at('#'+f).value
   if(value&&value!=='base')fields.set(f,value)
 }
 if(range==='used')fields.set('used','1')
 if(page)fields.set('page',page+1)
 if(selected)fields.set('id',selected.id)
 history.replaceState(null,'','#'+fields.toString())
}
const inTray=v=>tray.includes(v)
function tile(q){
 const sheet=Math.floor(q.num/(columns*rows))
 const x=100*(q.num%columns)/(columns-1),y=100*(Math.floor(q.num/columns)%rows)/(rows-1)
 return `<i class="form" aria-hidden="true" style="--tile:url(./forms-${sheet}.webp);--x:${x.toFixed(5)}%;--y:${y.toFixed(5)}%"></i>`
}
const describe=q=>q.label||q.name
const name=q=>escape(describe(q))
const tags=q=>`<div class="labels">${[...new Set([...q.habitats.map(k=>habitats[k]),...q.traits.map(k=>traits[k])])].filter(Boolean).slice(0,6).map(s=>'<span>'+escape(s)+'</span>').join('')}</div>`
const setButton=q=>`<button class="choose${inTray(q)?' remove':''}" data-save="${q.num}" aria-pressed="${inTray(q)}">${inTray(q)?'移出对照':'＋ 加入对照'}</button>`
const link=q=>{
 const url=new URL('https://samg-coder.github.io/ProcThreeTree/')
 url.searchParams.set('species',q.name)
 url.searchParams.set('seed',q.seed)
 return `<a href="${escape(url.href)}" target="_blank" rel="noopener noreferrer">原预设 ↗</a>`
}
const rank=n=>String(n+1).padStart(3,'0')
function specimen(q){
 const preview=q.code?`<a href="${stand(q.code)}" class="adopted" target="_blank" rel="noopener">白塔花木志 · ${name(q)} ↗</a>`:'备选形态'
 const label=q.label?`<span>中文工作名</span><b>${name(q)}</b>`:''
 return `<div class="focus">
    <div class="meta"><span class="number">Nº ${rank(q.num)}</span><span>${groupName(q)}</span></div>
    <div class="plot">${tile(q)}</div>
    <h2>${escape(q.name)}</h2>
    <p class="latin">${escape(q.latin)}</p>
    ${tags(q)}
    ${label?'<div class="reference">'+label+'</div>':''}
    <div class="reference"><span>预设高度</span><b>${height(q)}</b></div>
    <div class="reference"><span>星城应用</span>${preview}</div>
    <div class="label-actions">${setButton(q)}${link(q)}</div>
  </div>
  <p class="guide">各图等框展示，可对比轮廓。预设高度仅供选型，城内种植尺寸以实景为准。</p>`
}
function focus(open=false){
 const label=at('#label')
 label.hidden=!selected
 if(!selected){label.innerHTML='';return}
 label.innerHTML=specimen(selected)
 if(open&&screen.matches){
    detail.innerHTML=`<div class="heading"><h2>植物图版</h2>${close}</div>`+specimen(selected)
    if(!detail.open)detail.showModal()
 }
 for(const b of grid.querySelectorAll('button[data-plant]')){
   if(+b.dataset.plant===selected.num)b.setAttribute('aria-current','true')
   else b.removeAttribute('aria-current')
 }
}
function compare(){
 const count=tray.length
 desk.innerHTML=`<div class="heading"><h2>并排对照　<small>${count} / 4</small></h2>${close}</div>`+
 (count?`<p>图版等框展示。不同冠幅和原始高度可结合标注判断。</p><div class="pairs" style="--qty:${Math.max(2,count)}">${tray.map(q=>
    `<div class="pair"><em>${groupName(q)} <b>${height(q)}</b></em>
    <div class="plot">${tile(q)}</div>
    <h3>${name(q)}</h3><p>${escape(q.latin)}</p>${tags(q)}
    <div class="reference">${q.code?'<a href="'+stand(q.code)+'" target="_blank" rel="noopener">在星城查看 ↗</a>':'备选'}${link(q)}</div>
    ${setButton(q)}</div>`).join('')}</div>`:'<p>在图版中选一株植物，点「加入对照」。最多可以同时比较四株。</p>')+
 '<p><button id="resume" data-dismiss class="choose">继续挑选</button></p>'
 if(!desk.open)desk.showModal()
}
function save(q){
 if(inTray(q))tray=tray.filter(v=>v!==q)
 else{
   if(tray.length>=4){
     if(detail.open)detail.close()
     compare()
     desk.querySelector('p').textContent='对照位已经放满了。移出一株，就能继续添加。'
     return
   }
   tray.push(q)
 }
 try{localStorage.setItem(key,JSON.stringify(tray.map(v=>v.id)))}catch{warn('当前浏览器只在此页面保留选择。')}
 if(desk.open)compare()
 for(const b of document.querySelectorAll('[data-save]')){
   if(+b.dataset.save===q.num){
      b.classList.toggle('remove',inTray(q))
      b.setAttribute('aria-pressed',String(inTray(q)))
      b.textContent=inTray(q)?'移出对照':'＋ 加入对照'
   }
 }
 const row=grid.querySelector('[data-plant="'+q.num+'"] .art')
 if(row){
   row.querySelector('.check')?.remove()
   if(inTray(q))row.insertAdjacentHTML('beforeend','<span class="check">已选</span>')
 }
 at('#compare b').textContent=tray.length
}
function render(setFirst=false,scroll=false){
 const [q,tree,site,trait,sort]=summary()
 const query=terms(q).split(/\s+/).filter(Boolean)
 const filtered=entries.filter(v=>(range==='all'||v.code)&&
   (!tree||tree===v.kind||tree===v.type)&&(!site||v.habitats.includes(site))&&
   (!trait||v.traits.includes(trait))&&query.every(t=>v.text.includes(t)))
 if(sort==='alpha')filtered.sort((a,b)=>a.name.localeCompare(b.name,'en'))
 else if(sort==='low'||sort==='high')filtered.sort((a,b)=>(a.height-b.height)*(sort==='low'?1:-1))
 const n=filtered.length
 size=(parseInt(getComputedStyle(grid).getPropertyValue('--cols'))||4)*3
 if(setFirst)page=0
 else if(selected&&filtered.includes(selected))page=Math.floor(filtered.indexOf(selected)/size)
 totalPages=Math.ceil(n/size)
 page=Math.max(0,Math.min(totalPages-1,page))
 const start=page*size,results=filtered.slice(start,start+size)
 if(!results.includes(selected))selected=results[0]
 for(const b of document.querySelectorAll('[data-range]'))b.setAttribute('aria-pressed',String(b.dataset.range===range))
 at('#total').textContent=n?`${start+1}–${start+results.length}　共 ${n} 种`:'暂无匹配'
 at('#reset').hidden=!(q||tree||site||trait||sort!=='base'||range==='used')
 grid.innerHTML=n?results.map(v=>`<button type="button" class="entry" data-plant="${v.num}" title="${escape(v.name)} · ${escape(v.latin)}">
    <span class="art">${tile(v)}${v.code?'<span class="tag">已用</span>':''}${inTray(v)?'<span class="check">已选</span>':''}</span>
    <span><strong>${name(v)}</strong><small>${groupName(v)}　·　${height(v)}</small></span></button>`).join(''):'<div class="empty">没有符合这些条件的植物。<button data-clear>清除筛选</button></div>'
 at('#pages').textContent=page+1+' / '+totalPages
 at('#prev').disabled=page===0;at('#next').disabled=page+1>=totalPages
 at('nav').hidden=totalPages<2
 focus()
 remember()
 if(scroll&&at('.title').getBoundingClientRect().top<0)at('.title').scrollIntoView({block:'start'})
}
async function start(){
 const r=await fetch('./reference.json')
 if(!r.ok)throw Error('Plant list unavailable')
 const data=await r.json()
 columns=data.cols;rows=data.rows
 entries=data.entries.map((v,num)=>{
   const words=terms(v.name).split(/[ -]/)
   const text=terms([v.name,v.latin,v.label||'',v.code||'',v.kind,v.type,kinds[v.kind],groupName(v),
     ...v.habitats,...v.traits,...v.regions,...v.habitats.map(k=>habitats[k]),...v.traits.map(k=>traits[k]),
     ...words.map(k=>alias[k])].filter(Boolean).join(' '))
   return {...v,num,text}
 })
 option(kind,kinds)
 const family=document.createElement('optgroup');family.label='乔木形态'
 for(const [k,v] of Object.entries(forms))family.append(new Option(v,k))
 kind.append(family)
 option(at('#habitat'),habitats)
 option(at('#trait'),traits)
 try{
   const ids=JSON.parse(localStorage.getItem(key))
   if(Array.isArray(ids))tray=[...new Set(ids)].map(id=>entries.find(v=>v.id===id)).filter(Boolean).slice(0,4)
 }catch{}
 at('#compare b').textContent=tray.length
 for(const f of filters)at('#'+f).addEventListener(f==='search'?'input':'change',()=>render(true))
 function restore(){
   for(const pop of [detail,desk,at('#about')])if(pop.open)pop.close()
   const params=new URLSearchParams(location.hash.slice(1))
   const direct=params.get('code')&&entries.find(v=>v.code===params.get('code'))
   for(const f of filters){
     const x=at('#'+f),value=!direct&&params.get(f)
     x.value=value&&(f==='search'||Array.from(x.options).some(t=>t.value===value))?value:f==='sort'?'base':''
   }
   range=direct||params.has('used')?'used':'all'
   selected=direct||(params.has('id')?entries.find(v=>v.id===Number(params.get('id'))):undefined)
   page=Math.max(0,parseInt(params.get('page'))-1)||0
   render()
   if(direct||params.has('id')&&params.has('focus'))focus(true)
 }
 window.addEventListener('hashchange',restore)
 at('#compare').onclick=compare
 at('#how').onclick=()=>at('#about').showModal()
 document.addEventListener('click',e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   const {dataset:d}=btn
   if(d.dismiss!==undefined)btn.closest('dialog').close()
   else if(d.save!==undefined)save(entries[Number(d.save)])
   else if(d.range){range=d.range;render(true)}
   else if(d.plant!==undefined){selected=entries[Number(d.plant)];focus(true);remember()}
   else if(btn.id==='reset'||d.clear!==undefined){
     for(const f of filters)at('#'+f).value=f==='sort'?'base':''
     range='all';render(true)
   }else if(btn.id==='prev'||btn.id==='next'){
     page+=btn.id==='prev'?-1:1
     selected=null;render(false,true)
   }
 })
 let resize
 window.addEventListener('resize',()=>{
   clearTimeout(resize)
   resize=setTimeout(()=>{if(!screen.matches&&detail.open)detail.close();render()},180)
 })
 restore()
}
start().catch(e=>{
   at('#total').textContent='未能载入图版，请从本地服务或设计站打开。'
   console.error(e)
})
