import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const raw=fs.readFileSync('data.json','utf8'), d=JSON.parse(raw)
for(const [key,[name,slug,r,levels]] of Object.entries(d.groups)){
 assert(['Kimi','Sol','Astra','Luna'].includes(key)&&name&&slug)
 assert(key==='Kimi'?r===null:r.length===3&&r.every(x=>Number.isFinite(x)&&x>0))
 for(const [s,t] of Object.values(levels))assert(Number.isFinite(s)&&s>=0&&Number.isFinite(t)&&t>0)
}
for(const [,key,level] of d.tasks)assert(d.groups[key][3][level])
assert(d.checked&&d.index&&d.tasks.length)
const template=data=>fs.readFileSync('template.html','utf8').replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
const html=template(d).replace('/*DEFAULT*/','true')
const {checked,index,groups,tasks,watch,links}=d
const clean=structuredClone({checked,index,groups,tasks,watch,links})
clean.tasks[0].splice(3,2,'长文整理，先用 Kimi','适合阅读长文、归纳材料与起草文稿。')
clean.tasks[1][4]='先梳理调用链，再改代码、跑测试。需要更深入排查时可试 XHigh。'
clean.watch=clean.watch.map(([n,s,m,p,u])=>[n,s,m,p.replace('订阅未确认。',''),u])
const online=template(clean).replace('/*DEFAULT*/','false').replace('<!--HOME-->','<a href="../">← 个人工具箱</a>')
const home=fs.readFileSync('home.html','utf8')
for(const page of [home,online])assert(!/百科全书|额度充足|订阅未确认|聊天记录|localhost|127[.]0[.]0[.]1|file:|[/]Users[/]|xuhaoyang|gh[pousr]_|github_pat_|sk-|@gmail/i.test(page))
new Function(online.split('<script>')[1].split('</script>')[0])
fs.mkdirSync('preview/model-guide',{recursive:true})
fs.writeFileSync('preview/index.html',home)
fs.writeFileSync('preview/model-guide/index.html',online)
new Function(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('index.tmp',html)
fs.renameSync('index.tmp','public/index.html')
const file='history/'+d.checked.replace(/[^0-9]/g,'')+'.json'
if(!fs.existsSync(file))fs.writeFileSync(file,raw)
