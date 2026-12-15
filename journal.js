import {paint} from './landscape.js'
const $ = s=>document.querySelector(s)
const journal=$('#journal')
paint($('canvas'))
const escape = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const prose=s=>escape(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
function empty(title,detail){
 return `<div class="empty"><svg viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path fill="#ecf4ff" d="M4 12Q15 8 27 17Q39 8 50 12V43Q39 40 27 47Q15 40 4 43Z"/><path d="M27 17V47M10 20Q15 19 22 23M10 27Q15 26 22 30M32 23Q39 19 44 20M32 30Q39 26 44 27"/></svg><h2>${title}</h2><p>${detail}</p></div>`
}
function article(p){
 const title=/^https?:\/\//.test(p.url)?`<a href="${escape(p.url)}" target="_blank" rel="noopener noreferrer">${escape(p.title)}</a>`:escape(p.title)
 const notes=p.sections.map(s=>`${s.heading?`<h4>${escape(s.heading)}</h4>`:''}${s.text?`<p class="prose">${prose(s.text)}</p>`:''}
 ${s.images.map(f=>`<figure><img src="./images/${escape(f.file)}" loading="lazy" alt="${escape(f.caption||'论文图表')}"><figcaption>${escape(f.caption)}${f.page?' · p. '+Number(f.page):''}</figcaption></figure>`).join('')}`).join('')
 return `<article><h3>${title}</h3><p class="meta">${escape(p.org)}</p>${notes}</article>`
}
async function start(){
 const response=await fetch('./archive.json',{cache:'no-cache'})
 if(!response.ok)throw Error()
 const archive=await response.json(),days=Object.keys(archive).sort().reverse()
 if(!days.length){
   journal.innerHTML=empty('还没有发布日报','第一期发布后，可以在这里按日期和专题阅读。')
   return
 }
 $('#stats').textContent=days.length+' 期日报　 /　 '+days.reduce((n,d)=>n+archive[d].length,0)+' 篇论文'
 const from=new URLSearchParams(location.search).get('date')
 const allCats=[...new Set(Object.values(archive).flat().map(p=>p.category))]
 journal.innerHTML=`<div class="tools"><select aria-label="日期" id="day">${days.map(d=>`<option ${d===from?'selected':''}>${escape(d)}</option>`).join('')}<option value="">所有日期</option></select><select aria-label="栏目" id="cat"><option value="">所有栏目</option>${allCats.map(c=>`<option>${escape(c)}</option>`).join('')}</select><input aria-label="搜索" type="search" placeholder="搜索本次筛选的论文和笔记"></div><div class="content"><nav></nav><section id="entries"></section></div>`
 function draw(){
   const date=$('#day').value,cat=$('#cat').value,q=$('input').value.toLowerCase().trim()
   const groups=new Map()
   for(const d of days){
     if(date&&date!==d)continue
     for(const p of archive[d]){
       if(cat&&p.category!==cat)continue
       if(q&&![p.title,p.org,p.category,p.url,...p.sections.flatMap(s=>[s.text,...s.images.map(f=>f.caption)])].join(' ').toLowerCase().includes(q))continue
       const k=date?p.category:d+' · '+p.category
       if(!groups.has(k))groups.set(k,[])
       groups.get(k).push(p)
     }
   }
   const sections=[...groups]
   $('nav').innerHTML='<h4>阅读目录</h4>'+sections.map(([k,ps],i)=>`<a href="#part-${i}">${escape(k)} <small>${ps.length}</small></a>`).join('')
   $('#entries').innerHTML=sections.map(([k,ps],i)=>`<h2 id="part-${i}">${escape(k)}</h2>`+ps.map(article).join('')).join('')||empty('没有匹配的论文','请更换日期、栏目或关键词。')
 }
 $('#day').onchange=()=>{history.replaceState({},'',location.pathname+($('#day').value?'?date='+$('#day').value:''));$('#cat').value='';$('input').value='';draw()}
 $('#cat').onchange=$('input').oninput=draw
 journal.addEventListener('click',e=>{if(e.target.matches('figure img')){$('#full').src=e.target.src;$('dialog').showModal()}})
 $('dialog').onclick=()=>$('dialog').close()
 draw()
}
start().catch(()=>journal.innerHTML=empty('日报加载失败','请刷新页面重试。'))
