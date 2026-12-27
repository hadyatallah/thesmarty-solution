import {cyprusDate,dateOnly,taskGroup} from './dashboard.mjs';
const str=v=>String(v??'').trim();
const validTime=v=>/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(str(v))&&Number.isFinite(Date.parse(v));
export const targetTabs={work:'work',pipeline:'opportunities',followup:'tasks',company:'directory',agent:'agents',idc:'idc',irc:'irc',decaar:'decaar',enquiries:'enquiries',network:'network',archive:'prospects',updates:'updates'};
export function eventStatus(row,now=new Date()){
 const status=str(row.status), evidence=str(row.completionEvidence);
 if(/^(completed|done|closed|verified complete)$/i.test(status)&&evidence)return 'Completed';
 if(/^(completed|done|closed|verified complete)$/i.test(status)&&!evidence)return 'Pending verification';
 if(/cancelled|canceled|on hold|blocked|paused/i.test(status))return status;
 if(!validTime(row.startAt))return 'Unknown schedule';
 if(now.getTime()>=(validTime(row.endAt)?Date.parse(row.endAt):Date.parse(row.startAt)))return 'Pending verification';
 if(now.getTime()>=Date.parse(row.startAt))return 'Due now';
 return 'Scheduled';
}
export function agendaModel(sources,now=new Date()){
 const today=cyprusDate(now),live=k=>sources[k]?.status==='read'&&Array.isArray(sources[k]?.rows)?sources[k].rows:null;
 const raw=live('agenda'),meta=live('agendaSnapshot'),snapshot=meta?.length===1?meta[0]:null;
 const snapshotAt=snapshot?.snapshotAt||'',validSnapshot=Boolean(snapshot&&validTime(snapshotAt)&&/^verified|complete/i.test(str(snapshot.status)));
 const readStatus=raw===null||meta===null?'Unavailable':validSnapshot?'Snapshot':'Unverified';
 const rows=(raw??[]).filter(r=>validTime(r.startAt)).map(r=>({...r,day:cyprusDate(new Date(r.startAt)),derivedStatus:eventStatus(r,now)})).sort((a,b)=>Date.parse(a.startAt)-Date.parse(b.startAt)||str(a.id).localeCompare(str(b.id)));
 const snapshotDay=validSnapshot?cyprusDate(new Date(snapshotAt)):'';
 const todayRows=rows.filter(r=>r.day===today),upcoming=rows.filter(r=>r.day>today);
 const todayCovered=validSnapshot&&todayRows.length>0; // no claim of an empty today from future-only snapshots
 const work=live('work'),followups=live('tasks');
 const due=[...((work??[]).map(r=>({...r,targetType:'work',targetId:r.id,title:r.project,source:'Work Ledger'}))),...((followups??[]).map(r=>({...r,targetType:'followup',targetId:r.id,title:r.name,source:'Follow-ups'})))].filter(r=>dateOnly(r.dueDate)).map(r=>({...r,day:dateOnly(r.dueDate),derivedStatus:taskGroup(r,today)})).filter(r=>!['Closed','On hold / blocked'].includes(r.derivedStatus)).sort((a,b)=>a.day.localeCompare(b.day));
 return {today,readStatus,snapshotAt,snapshotDay,snapshot,validSnapshot,todayCovered,todayRows,upcoming,invalid:raw===null?null:raw.length-rows.length,due,internalAvailable:work!==null&&followups!==null};
}
