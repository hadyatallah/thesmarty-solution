const OWNER='thesmartysolution@gmail.com';
const CLIENT='103840050410-dlhipb15600ot54jk7m6qj0olrbms7i4.apps.googleusercontent.com';
const SCOPE='https://www.googleapis.com/auth/spreadsheets.readonly';
const IDENTITY='https://www.googleapis.com/auth/userinfo.email';
const INTAKE='1ECB9qs25IdINkLfGLcPTDRVLfXo8E0y3FfjQqP7TReU',NETWORK='1129Qpa4ICnp_A_o4w6NweD4zWX3-Vex_okLtb6E5Cnc',CRM='1mZ7vd2UoGXlyxzwZ8Man593UhlLGt2uS1kIS3ZAWPsU',OPS='1XkQi_xGprUQwlA46p2vulmwddXKQDdbEwsXGhsCseoE';
const DECAAR='1njezgRBgz071q5WGBFgUwlmYzyOQEnpd4iXrwXH5zBM';
const defs=[
 ['enquiries',INTAKE,'Form Responses 1','A:K','Timestamp'],
 ['network',NETWORK,'Form Responses 1','A:N','Timestamp'],
 ['prospects',CRM,'Prospect Queue','A:R','queueId'],
 ['opportunities',OPS,'Pipeline','A:K','id'],
 ['tasks',OPS,'Follow-ups','A:J','id'],
 ['agents',OPS,'Agent Status','A:H','agent'],
 ['work',OPS,'Work Ledger','A:I','id'],
 ['updates',OPS,'Dated Updates','A:G','id'],
 ['decaar',DECAAR,'Buyers','A7:N','Company'],
 ['agenda',OPS,'Agenda','A:M','id'],
 ['agendaSnapshot',OPS,'Agenda Snapshot','A:D','snapshotAt']
];
export const config={owner:OWNER,clientId:CLIENT,scope:IDENTITY+' '+SCOPE};
const str=v=>String(v??'').trim();
const error=(status,code)=>Object.assign(new Error(code),{status});
const time=()=>new Date().toISOString();
function rawRows(values,key,required){
 if(!Array.isArray(values)||!Array.isArray(values[0]))throw error(502,'source_schema_missing');
 const headers=values[0].map(str);
 if(!headers.includes(required)||new Set(headers.filter(Boolean)).size!==headers.filter(Boolean).length)throw error(502,'source_schema_invalid');
 return values.slice(1).filter(r=>Array.isArray(r)&&str(r[headers.indexOf(required)])).map(r=>Object.fromEntries(headers.map((h,i)=>[h,str(r[i])]).filter(([h])=>h)));
}
function normalizedTime(v){const m=str(v).match(/^(?:27[/. -]12[/. -]2026|2026[/. -]12[/. -]27|12[/. -]27[/. -]2026|27 Dec 2026)[ T,]+(21:09:11|21:11:02|21:11:33)(?:\s.*)?$/i);return m?.[1]||''}
export function isQA(key,row){const time=normalizedTime(row.Timestamp);return (key==='enquiries'&&((row['Full name']==='TSS QA TEST - EXCLUDE'&&time==='21:09:11')||(row['Full name']==='TSS QA TEST 2 - EXCLUDE'&&time==='21:11:02')))||(key==='network'&&row['Company name']==='TSS NETWORK QA TEST — EXCLUDE'&&time==='21:11:33')}
function compact(key,rows){
 if(key==='enquiries')return rows.filter(r=>!isQA(key,r)).map(r=>({date:r.Timestamp,name:r['Company (enter Individual if applicable)'],person:r['Full name'],email:r['Business email'],country:r.Country,topic:r['Enquiry topic'],objective:r['Briefly describe your objective'],timing:r['Timing (optional)'],status:'Received; not qualified',nextAction:'Review request'}));
 if(key==='network')return rows.filter(r=>!isQA(key,r)).map(r=>({date:r.Timestamp,name:r['Company name'],country:r['Country of registration'],sector:r['Industry / sector'],website:r['Company website'],offer:r['Products and services you offer'],seeking:r['Markets and commercial opportunities you are seeking'],partners:r['Types of partners you are seeking (distributors, suppliers, strategic partners, customers, other)'],person:r['Contact person and role'],email:r['Business email'],permission:r['Permission to contact you about relevant business opportunities (required)'],marketing:r['Optional marketing updates'],status:'Registration; not qualified',nextAction:'Review consent and fit'}));
 if(key==='decaar')return rows.map(r=>({name:r.Company,country:r['HQ country'],status:r.Status||'Unknown',topic:r['Enquiry type'],market:r['Market discussed'],lastEmail:r['Last email (Cyprus)'],attempts:r['Email attempts'],nextAction:r['Notes and next step'],sourceUrl:r['Company source']}));
 const fields={agenda:['id','title','startAt','endAt','category','status','workstream','entityType','entityId','nextAction','sourceUrl','snapshotAt','completionEvidence'],agendaSnapshot:['snapshotAt','sourceCalendar','status','detail'],prospects:['queueId','companyName','companyId','reviewStatus','campaign','objective','nextAction','followUp','sourceCheck','createdAt','notes'],opportunities:['id','name','companyId','service','stage','qualificationStatus','nextAction','followUp','updatedAt','notes','sourceUrl'],tasks:['id','name','companyId','opportunityId','dueDate','status','notes','updatedAt','owner','sourceUrl'],agents:['agent','observedAt','status','qualifiedCount','needsValidationCount','nextAction','sourceUrl','notes'],work:['id','project','owner','status','nextAction','dueDate','updatedAt','sourceUrl','notes'],updates:['id','entityType','entityId','updatedAt','author','comment','sourceUrl']}[key];
 const projected=rows.map(r=>Object.fromEntries(fields.map(f=>[f,r[f]||''])));
 if(key==='agents'){const byAgent=new Map();for(const r of projected){const current=byAgent.get(r.agent);if(!current||r.observedAt>current.observedAt)byAgent.set(r.agent,r);else if(current.observedAt===r.observedAt)throw error(502,'duplicate_agent_observation');}return [...byAgent.values()];}
 const idKey=key==='prospects'?'queueId':key==='agendaSnapshot'?'snapshotAt':'id';const ids=new Set();for(const r of projected){if(ids.has(r[idKey]))throw error(502,'duplicate_source_id');ids.add(r[idKey]);}return projected;
}
const json=async(f,url,headers)=>{let r;try{r=await f(url,{method:'GET',headers,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)})}catch{throw error(503,'upstream_unreachable')}if(!r.ok)throw error(r.status===401?401:r.status===403?403:502,'upstream_http_'+r.status);try{return await r.json()}catch{throw error(502,'upstream_invalid_json')}};
export function makeHandler({verifyToken,fetcher=fetch,now=Date.now}={}){
 return async (req,res)=>{
  res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Type','application/json');res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');res.setHeader('Vary','Authorization');
  const out=(s,v)=>{res.statusCode=s;res.end(JSON.stringify(v))};
  if(req.method!=='GET')return out(405,{error:'read_only'});
  if(req.headers?.['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return out(403,{error:'same_origin_required'});
  const m=/^Bearer ([A-Za-z0-9._~-]{30,4096})$/.exec(String(req.headers?.authorization||''));
  if(!m)return out(401,{error:'owner_sign_in_required'});
  const token=m[1],headers={Authorization:'Bearer '+token};
  try{
   const info=await verifyToken(token);
   if(info.aud!==CLIENT||!Number.isFinite(info.expiry_date)||info.expiry_date<=now())throw error(401,'credential_invalid');
   const scopes=new Set(info.scopes||[]);if(!scopes.has(SCOPE)||!scopes.has(IDENTITY)||[...scopes].some(s=>!['openid','email','https://www.googleapis.com/auth/userinfo.email',SCOPE].includes(s)))throw error(403,'read_only_scope_required');
   const who=await json(fetcher,'https://www.googleapis.com/oauth2/v3/userinfo',headers);
   if(who.email!==OWNER||who.email_verified!==true)throw error(403,'owner_required');
   const sources=await Promise.all(defs.map(async ([key,id,tab,range,required])=>{
    try{const u='https://sheets.googleapis.com/v4/spreadsheets/'+id+'/values/'+encodeURIComponent("'"+tab+"'!"+range);const data=await json(fetcher,u,headers);const rows=rawRows(data.values,key,required);return [key,{status:'read',checkedAt:time(),rows:compact(key,rows),excludedQA:rows.filter(r=>isQA(key,r)).length}]}catch(e){if(e.status===401)throw e;return [key,{status:'blocked',checkedAt:time(),error:e.message,rows:null}]}
   }));
   out(200,{email:OWNER,checkedAt:time(),sources:Object.fromEntries(sources)});
  }catch(e){out(e.status||401,{error:e.status?e.message:'credential_verification_failed'})}
 };
}
