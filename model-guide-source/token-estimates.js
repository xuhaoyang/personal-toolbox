// All intermediate quantities are millions of tokens.
const estimates=d.estimates
const modelTitle=k=>d.groups[k]?.[0]||estimates.metered[k].name
const mixOptions={code:[97,0.5],long:[90,5],fresh:[10,15]}
const shortNumber=n=>Number(n.toPrecision(3)).toLocaleString('zh-CN',{maximumSignificantDigits:3})
function tokenText(n){
 if(typeof n!=='number')return n||'待核实'
 if($('#qUnit').value==='m')return shortNumber(n)+' M'
 return n>=100?shortNumber(n/100)+' 亿':shortNumber(n*100)+' 万'
}
const atMonth=week=>week*30/7
function quotaData(){
 const [cache,out]=mixOptions[$('#mix').value]||[read('readShare'),read('outShare')]
 const fresh=100-cache-out,peak=Number($('#peak').value),kFactor=Number($('#kFactor').value)
 const valid=[cache,out,fresh].every(x=>Number.isFinite(x)&&x>=0)
 const rate=([a,b,c])=>(fresh*a+cache*b+out*c)/100
 const rows=[]
 function add(model,plan,group,values,kind,body,sources,pace=2){
  rows.push({model,plan,group,values,kind,body,sources,pace})
 }
 for(const [model,setting] of Object.entries(estimates.metered)){
  for(const [id,provider] of providers){
   for(const [key,tier] of Object.entries(provider.tiers)){
    const month=setting.field==='flash'?tier.flash[2]:tier[setting.field]
    const plan=provider.name+' '+tier.title+' · $'+tier.fee
    const linked=[tier.source,id==='opencode'?'用量与地区':'Command 额度',id==='opencode'?'Go 模型费率':'Command 月费','多平台样本库']
    if(!month){
     add(model,plan,id,[null,null,null],'资料不足','官方目录有 Fast 版本，未核实该套餐的独立额度。不能套用标准版的上限。',['OpenCode 模型','OpenCode 套餐'],-1)
     continue
    }
    const caps=tier.flash.map(x=>month*x/tier.flash[2])
    const unit=rate(setting.rate)*(1+peak*(setting.peak-1))
    const mixDesc='每百万 token 的新输入、缓存读取和输出分别按 $'+setting.rate.join(' / $')+' 计算。'
    const note=setting.peak===2?'模型按峰外基准计算，高峰按两倍估算，按所选时段的 token 占比加权。高峰参考新加坡时间周一至周五 09–12 时、14–18 时，实际看渠道账单。':'未单列缓存写入费。'
    const amounts=caps.map(x=>'$'+Number(x.toFixed(3))).join(' / ')
    const body='只用本模型时，5 小时、周、月的用量预算为 '+amounts+'。'+(model==='Flash'?'':'短窗口按该档 Flash 的窗口占月额比例推算。')+
     mixDesc+note+(valid?'当前每百万约 $'+shortNumber(unit)+'，各窗口预算除以该数得到百万 token。月量中，新输入约 '+tokenText(month/unit*fresh/100)+'，缓存读约 '+tokenText(month/unit*cache/100)+'，输出约 '+tokenText(month/unit*out/100)+'。':'请检查任务构成。')+
     (id==='opencode'?'以 Go 订阅额度为准，另购余额的促销折扣未计入。':'采用套餐内的模型额度，未叠加 MOAT 折扣。')
    add(model,plan,id,caps.map(x=>valid?x/unit:null),model==='Flash'?'套餐换算':'按比例推算',body,[...new Set(linked)],-1)
   }
  }
 }
 for(const [model,perDollar] of Object.entries(estimates.codex)){
  const month=20*perDollar,week=month*7/30
  add(model,'ChatGPT Plus · $20','plus',[week/6,week,month],'社区换算',
   'Codex Standard。按 12 月社区 Plus 测试表，每美元月费约对应 '+perDollar+' M token，月费 $20。样本按缓存读 97%、新输入 2.5%、输出 0.5% 归一化，每周约 6 个完整窗口。月量按 30 天推算。'+
   (model==='Astra'?'另一组用户反馈周量约 2 亿，说明上下文和任务差异明显。':'')+'不适用于加购 credits 或 ChatGPT 普通对话。',
   ['Codex Plus 实测','Codex 用量',...(model==='Astra'?['Astra 其他样本']:[])])
 }
 const {claude,gemini,kimi}=estimates
 const pro5=claude.proParts.reduce((a,b)=>a+b,0),proWeek=pro5/claude.weekShare
 for(const [title,multiple,id] of [['Pro · $20',1,'claude'],['Max · $100',5,'max'],['Ultra · $200（已验证）',10,'max']]){
  for(const model of ['Opus','Fable']){
   const fable=model==='Fable'
   if(fable&&id==='claude')continue
   const ratio=fable?claude.fableRatio:1
   const week=proWeek*multiple*ratio*(fable?0.5:1)
   const short=multiple===10?'无独立限额':Math.min(week,pro5*multiple*ratio)
   add(model,'Claude '+title,id,[short,week,atMonth(week)],fable?'低置信推算':multiple===1?'单窗外推':'套餐倍率',
    'Claude Code 11 月一份 Pro 满窗记录约 134.38 M，其中缓存读 133.1 M、写入 0.925 M、输出 0.359 M，占周额约 12.5%。缓存占比极高，普通聊天不宜照搬。'+
    (multiple===5?'按 Max 两个窗口均为 Pro 的 5 倍估算。':multiple===10?'Ultra 已验证账号无独立 5 小时限额，按 Pro 周额的 10 倍估算。':'')+
    (fable?'另按社区权重表，以同额可用 Opus token 的约 28% 作情景假设，再限制为周额度的一半。缺少同负载直测。':''),
    ['多平台样本库',multiple===1?'Claude Pro 限额':multiple===5?'Claude Max 规则':'Claude Ultra 规则',...(fable?['Claude 权重实测','Fable 规则']:[])])
  }
 }
 for(const model of ['Kimi','K28']){
  const weight=kimi[model],short=valid?1/rate(weight):null
  const detail='旧 Allegretto 单账户测试，每百万新输入 / 缓存读 / 输出分别消耗 5 小时额度的 '+weight.map(x=>shortNumber(x*100)+'%').join(' / ')+'。按当前任务构成加权后取倒数。'+
   (model==='K28'?'采用 12 月 9 日的 Preview 记录，后续自动路由有变化，当前扣量可能更低。':'采用 12 月 17 日标准版记录。')
  for(const [title,fee,scale] of kimi.newPlans){
   const month=short===null?null:short*scale*25*kFactor
   add(model,'Kimi '+title+' · ¥'+fee,'kimi',[month===null?null:short*scale,month===null?null:month*7/30,month],'低置信推算',
    detail+'新版没有周限，周列为月量的 7/30。假设同价新旧 5 小时额度相近，旧月额度约为 25 个窗口，新月额度取旧版的 '+(kFactor*100)+'%。'+
    '按旧版 Pro 同价档的 '+scale+' 倍模拟本档，倍率借用历史 Code 样本，不是本档实测。65% 情景来自 B 站同价 Pro 对比，其他档仅作敏感性分析。',
    ['Kimi 新旧套餐','Kimi 扣量测试','多平台样本库'],1)
  }
  const week=short===null?null:short*5
  add(model,'Kimi 旧 Allegretto · ¥199','legacy',[short,week,week===null?null:atMonth(week)],'旧版实测',
   detail+'周额约 5 个窗口。按每周用满折算 30 天，仍受共享月额限制。',['Kimi 扣量测试','Kimi 新旧套餐'])
 }
 const [ht,hp]=gemini.heliumTest,[nt,np]=gemini.neonTest
 for(const model of ['Neon','Helium']){
  const helium=model==='Helium'
  const week=gemini.proMillions/gemini.weekShare*(helium?(ht/hp)/(nt/np):1)
  add(model,'Google AI Pro · Antigravity','googlepro',[week/gemini.windows,week,atMonth(week)],helium?'低置信推算':'双样本外推',
   '仅作 Antigravity 编程参考。两份 Neon 编程日志合计 250.27 M、周额度共下降 109 个百分点。用总量除以 1.09 推算一周。另一份混合模型样本中满 5 小时约占 25% 周额，暂按一周 4 窗估算，近期波动较大。'+
   (helium?'12 月 18 日同题首轮 Helium High 用 28,279 token、降 0.428 个点，Neon Medium 用 24,518、降 0.667 个点。仅以相对倍率约 1.80 外推，未验证该倍率能否跨任务或套餐复用。':''),
   ['多平台样本库','Neon 周用量','Gemini 窗口实测','Gemini 波动反馈',...(helium?['Helium 同题实测']:[])])
  for(const id of helium?['google','googlepro']:['googlepro']){
   add(model,(id==='google'?'Google AI Plus':'Google AI Pro')+' · Gemini 应用',id,[null,null,null],'资料不足',
    '应用依模型、对话长度和工具按算力扣费。用户报告有用量百分比，缺少对应 token 总数。未将 Antigravity 数据移植到应用。可在下方用自己的记录校准。',['Gemini 限额','Gemini 模型'],-1)
  }
 }
 return {rows,valid,fresh,cache,out}
}
const quotaModels=[...new Set(quotaData().rows.map(r=>r.model))]
for(const model of quotaModels)$('#qModel').add(new Option(modelTitle(model),model))
for(const plan of new Set(quotaData().rows.map(r=>r.plan)))$('#qPlan').add(new Option(plan,plan))
$('#videoNotes').innerHTML=estimates.videos.map(([title,body,url])=>'<div class="note">'+link(title,url)+'<p>'+body+'</p></div>').join('')
function quotaMatches(row){
 if(d.subscriptions[row.group]){
  const tier=selectedTier(row.group)
  return !!tier&&row.plan===d.subscriptions[row.group].name+' '+tier.title+' · $'+tier.fee
 }
 return !!$('#'+row.group)?.checked
}
function displayQuota(){
 const {rows,valid,fresh,cache,out}=quotaData()
 const model=$('#qModel').value
 for(const option of $('#qPlan').options){
  option.disabled=!!model&&!!option.value&&!rows.some(row=>row.model===model&&row.plan===option.value)
 }
 if($('#qPlan').selectedOptions[0]?.disabled)$('#qPlan').value=''
 const plan=$('#qPlan').value
 const shown=rows.filter(row=>(!model||model===row.model)&&(!plan||plan===row.plan)&&(!$('#mine').checked||quotaMatches(row)))
 const coded=shown.some(row=>d.subscriptions[row.group])
 const kimi=shown.some(row=>row.group==='kimi'||row.group==='legacy')
 const timed=shown.some(row=>estimates.metered[row.model]?.peak===2)
 $('#scenarios').hidden=!coded&&!kimi
 $('#kFactor').parentElement.hidden=!shown.some(row=>row.group==='kimi')
 $('#peakControl').hidden=!timed
 $('#customMix').hidden=$('#mix').value!=='custom'
 $('#mixText').textContent=valid?'新输入 '+shortNumber(fresh)+'% · 缓存读 '+cache+'% · 输出 '+out+'%。仅调整 OpenCode、Command Code 和 Kimi Code。其余按原样本估算。':'请填 0 到 100 的百分比，两项合计不能超过 100%。'
 const sample=estimates.openSample,go=d.subscriptions.opencode.tiers.go
 $('#qSample').hidden=!shown.some(row=>row.group==='opencode'&&row.model==='Flash')
 $('#qSample').innerHTML='<b>OpenCode Go · Flash 1214 实测外推</b><p class="sampleNumbers"><span>5 小时约 '+tokenText(go.flash[0]*sample.millions/sample.cost)+'</span><span>每周约 '+tokenText(go.flash[1]*sample.millions/sample.cost)+'</span><span>每月约 '+tokenText(go.flash[2]*sample.millions/sample.cost)+'</span></p><p>12 月 16–17 日，'+sample.calls+' 次请求共 '+tokenText(sample.millions)+' token，面板用量 $'+sample.cost+'。此样本固定，下表按所选任务构成换算。 '+source('OpenCode 916 次请求')+'</p>'
 $('#rowCount').textContent=shown.length+' 组 · 数字均为约数'
 const html=[]
 for(const key of quotaModels){
  const matches=shown.filter(row=>row.model===key)
  if(!matches.length)continue
  html.push('<h3 class="group">'+modelTitle(key)+'</h3>')
  for(const row of matches){
   const cells=row.values.map((n,i)=>{
    const sub=n!==null&&i===row.pace?'<small class="metric">折算</small>':''
    return '<span class="'+(i===2?'month ':'')+(typeof n==='number'?'':'window')+'" data-period="'+['5 小时','一周','一个月'][i]+'">'+tokenText(n)+sub+'</span>'
   }).join('')
   html.push('<details class="'+(quotaMatches(row)?'pick':'')+'"><summary class="estimateGrid"><span>'+row.plan+'</span>'+cells+'<span class="kind">'+row.kind+'</span></summary><div class="method"><p>'+row.body+'</p>'+row.sources.map(source).join('')+'</div></details>')
  }
 }
 $('#estimateRows').innerHTML=html.join('')||'<p>没有匹配的订阅组合。请更换筛选条件或在「模型选择」里勾选套餐。按量 API 没有固定包月额度。</p>'
 calibrate()
}
function calibrate(){
 const used=read('usageTotal'),deltas=['usage5','usage7','usage30'].map(read)
 const field=$('#myEstimate')
 if(!(used>0)){field.textContent='';return}
 field.textContent=deltas.map((delta,i)=>{
  const result=Number.isNaN(delta)?'未填':delta===0?'降幅太小':delta>0&&delta<=100?'约 '+tokenText(used/delta):'请检查降幅'
  return ['5 小时','一周','一个月'][i]+' '+result
 }).join('　·　')
}
for(const id of ['qModel','qPlan','qUnit','mine','mix','peak','kFactor'])$('#'+id).onchange=displayQuota
$('#customMix').oninput=displayQuota
$('#personal').oninput=calibrate
function switchTab(){
 const show=location.hash==='#quota'
 $('#guide').hidden=show
 $('#quota').hidden=!show
 for(const tab of document.querySelectorAll('#tabs a'))tab.setAttribute('aria-current',tab.hash===(show?'#quota':'#guide')?'page':'false')
 if(show)displayQuota()
 if(show||location.hash==='#guide')window.scrollTo(0,0)
 if(location.hash==='#compare')showComparison()
}
$('#toPersonal').onclick=()=>$('#personal').scrollIntoView()
$('#toEvidence').onclick=()=>$('#moreEvidence').scrollIntoView()
window.onhashchange=switchTab
switchTab()
