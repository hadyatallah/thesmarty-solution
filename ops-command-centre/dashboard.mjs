const s=v=>String(v??'').trim();
export const sourceRows=(sources,key)=>sources[key]?.status==='read'&&Array.isArray(sources[key]?.rows)?sources[key].rows:null;
export const displayCount=value=>value===null?'—':String(value);
const counts=(rows,group)=>rows===null?null:Array.from(rows.reduce((map,row)=>{const k=group(row);map.set(k,(map.get(k)||0)+1);return map},new Map()),([label,count])=>({label,count})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label));
const status=v=>s(v)||'Unknown';
export const pipelineGroup=r=>status(r.stage);
export const researchPipeline=r=>/^research only$/i.test(s(r.stage));
export const historicalPipeline=r=>/^historical review$/i.test(s(r.stage));
export const skincarePipeline=r=>/d[ée]caar|skincare|sourcing/i.test(s(r.service))||/b futurist/i.test(s(r.name));
export const operationalPipeline=r=>!historicalPipeline(r)&&!skincarePipeline(r)&&!researchPipeline(r);
export const workGroup=r=>{const v=s(r.status);if(/^(completed|done|closed|resolved|finished)$/i.test(v))return 'Completed';if(/^(active|in progress|in-progress|working|ongoing|open|planned|scheduled|monitoring|pending|not started)$/i.test(v))return 'Active / planned';if(/hold|blocked|paused|waiting|cancelled|canceled/i.test(v))return 'On hold / blocked';return 'Other / unknown'};
export const decaarGroup=r=>status(r.status);
export const agentGroup=r=>status(r.status);
export function dateOnly(v){const m=s(v).match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);if(!m)return '';const [,y,mm,dd]=m,d=new Date(y+'-'+mm+'-'+dd+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===y+'-'+mm+'-'+dd?y+'-'+mm+'-'+dd:''}
export function cyprusDate(now=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Nicosia',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day}
export function taskGroup(r,today){const value=s(r.status);if(/^(completed|done|closed|resolved|cancelled|canceled|finished)$/i.test(value))return 'Closed';if(/hold|paused|blocked|waiting/i.test(value))return 'On hold / blocked';if(!value)return 'Unknown status';const date=dateOnly(r.dueDate);if(!date)return 'No valid date';if(date<today)return 'Overdue';if(date===today)return 'Due today';return 'Upcoming'}
export function metrics(sources,now=new Date()){
 const today=cyprusDate(now),rows=k=>sourceRows(sources,k),n=k=>rows(k)?.length??null,pipelineRows=rows('opportunities'),current=pipelineRows===null?null:pipelineRows.filter(operationalPipeline);
 return {today,counts:{enquiries:n('enquiries'),network:n('network'),opportunities:current?.length??null,tasks:n('tasks'),agents:n('agents'),work:n('work')},decaar:counts(rows('decaar'),decaarGroup),pipeline:counts(current,pipelineGroup),historical:pipelineRows===null?null:pipelineRows.filter(historicalPipeline).length,research:pipelineRows===null?null:pipelineRows.filter(r=>!historicalPipeline(r)&&researchPipeline(r)).length,skincare:pipelineRows===null?null:pipelineRows.filter(r=>!historicalPipeline(r)&&!researchPipeline(r)&&skincarePipeline(r)).length,qualified:current===null?null:current.filter(r=>/^qualified$/i.test(s(r.qualificationStatus))).length,agents:counts(rows('agents'),agentGroup),work:counts(rows('work'),workGroup),tasks:counts(rows('tasks'),r=>taskGroup(r,today)),sourceHealth:Object.entries(sources).map(([key,source])=>({key,status:source.status,checkedAt:source.checkedAt,excludedQA:source.excludedQA??null})),excludedQA:['enquiries','network'].map(k=>sources[k]?.status==='read'?sources[k].excludedQA??0:null)};
}
export const chartColor=(label,i=0)=>/blocked|overdue|missing|lost|not a lead/i.test(label)?'#a64549':/complete|verified|won|delivered/i.test(label)?'#14806e':/validation|wait|hold|due today/i.test(label)?'#b57b26':['#007f86','#365b78','#c8a25d','#668a91','#556e86','#8799a3'][i%6];
