import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const raw=fs.readFileSync('data.json','utf8'), d=JSON.parse(raw)
const {checked,index,plans,subscriptions,estimates,groups,tasks,profiles,reports,links}=d
const keys=['Sol','Sol61','Astra','Luna','Kimi','K28','Neon','Helium','Opus','Fable','Flash']
const sameKeys=list=>assert.deepEqual([...list].sort(),[...keys].sort())
sameKeys(Object.keys(groups))
sameKeys(Object.keys(profiles))
const positive=x=>Number.isFinite(x)&&x>0
const prices=(a,n)=>assert(Array.isArray(a)&&a.length===n&&a.every(positive))
const url=u=>assert(/^https:\/\/[^"<>\s]+$/.test(u))
for(const u of Object.values(links))url(u)
for(const [label,body,u] of Object.values(reports)){assert(label&&body);url(u)}
for(const [key,{name,field,rate,peak}] of Object.entries(estimates.metered)){
 assert((groups[key]||name)&&field&&positive(peak))
 prices(rate,3)
}
for(const [title,body,u] of estimates.videos){assert(title&&body);url(u)}
for(const [k,n] of Object.entries(estimates.codex))assert(groups[k]&&positive(n))
prices(estimates.claude.proParts,3)
prices(estimates.gemini.heliumTest,2)
prices(estimates.gemini.neonTest,2)
for(const key of ['Kimi','K28'])prices(estimates.kimi[key],3)
for(const [id,provider] of Object.entries(subscriptions)){
 assert(['opencode','command'].includes(id)&&profiles.Flash.access.includes(id))
 assert(provider.name&&provider.rule&&provider.access&&reports[provider.report])
 assert(provider.sources.every(name=>links[name])&&Object.keys(provider.tiers).length)
 for(const tier of Object.values(provider.tiers)){
  assert(tier.title&&links[tier.source]&&positive(tier.fee)&&positive(tier.requests))
  prices(tier.flash,3)
  const [short,week,month]=tier.flash
  assert(short<=week&&week<=month&&positive(tier.pro))
  for(const {field} of Object.values(estimates.metered)){
   if(field!=='flash')assert(positive(tier[field])||(id==='opencode'&&field==='fast'&&tier.fast===null))
  }
 }
}
for(const [key,[name,slug,r,levels]] of Object.entries(groups)){
 const p=profiles[key]
 assert(name&&(slug===null||/^[a-z0-9-]+$/.test(slug)))
 if(['Sol','Sol61','Astra','Luna'].includes(key))prices(r,3)
 else assert.equal(r,null)
 if(p.api!==null)prices(p.api,2)
 if(p.offPeak)prices(p.offPeak,2)
 assert(levels[p.level]&&p.use&&p.cost&&p.advice&&p.quota)
 assert(p.access.length&&p.access.every(k=>Object.hasOwn(plans,k)||Object.hasOwn(subscriptions,k)))
 assert(p.sources.length&&p.sources.every(k=>Object.hasOwn(links,k)))
 assert(p.reports.every(k=>Object.hasOwn(reports,k)))
 for(const [s,t] of Object.values(levels)){
  assert(s===null?t===null:slug&&Number.isFinite(s)&&s>=0&&s<=100)
  assert(t===null||positive(t))
 }
}
for(const [title,tip,order] of tasks){assert(title&&tip);sameKeys(order)}
assert(checked&&index&&tasks.length)
const source=fs.readFileSync('template.html','utf8')
 .replace('/*ACTIVE_THEME*/',()=>fs.readFileSync('../themes/soft-canvas.css','utf8'))
 .replace('<!--TOKEN_PANEL-->',()=>fs.readFileSync('token-panel.html','utf8'))
 .replace('/*TOKEN_SCRIPT*/',()=>fs.readFileSync('token-estimates.js','utf8'))
const data=JSON.stringify({checked,index,plans,subscriptions,estimates,groups,tasks,profiles,reports,links}).replaceAll('<','\\u003c')
function template(local){
 const page=source.replace('/*DATA*/',()=>data)
  .replace('/*DEFAULT*/',local?'["plus","kimi"]':'[]')
  .replace('<!--HOME-->',local?'':'<a href="../">← 个人工具箱</a>')
 new Function(page.split('<script>')[1].split('</script>')[0])
 return page
}
const html=template(true),online=template(false)
const home=fs.readFileSync('home.html','utf8')
for(const page of [home,online])assert(!/百科全书|额度充足|订阅未确认|聊天记录|localhost|127[.]0[.]0[.]1|file:|[/]Users[/]|xuhaoyang|gh[pousr]_|github_pat_|sk-|@gmail/i.test(page))
fs.mkdirSync('preview/model-guide',{recursive:true})
fs.writeFileSync('preview/index.html',home)
fs.writeFileSync('preview/model-guide/index.html',online)
fs.cpSync('../themes','public/themes',{recursive:true})
fs.writeFileSync('index.tmp',html)
fs.renameSync('index.tmp','public/index.html')
const file='history/'+d.checked.replace(/[^0-9]/g,'')+'.json'
if(!fs.existsSync(file))fs.writeFileSync(file,raw)
