import {config} from './tssCommandCentre.mjs';
const MASTER='1mZ7vd2UoGXlyxzwZ8Man593UhlLGt2uS1kIS3ZAWPsU';
const QA=new Map([['TSS-WEB-2026-0026','TSS QA Integration Repair 20260921'],['COM-8ee64d5e','TSS Internal Email QA'],['TSS-WEB-2026-0031','TSS Internal QA']]);
const str=x=>String(x??'').trim();
const error=(status,code)=>Object.assign(new Error(code),{status});
const readFields=(row,keys)=>Object.fromEntries(keys.map(k=>[k,str(row[k])]));
export const isDirectoryQA=r=>QA.get(str(r.id))===str(r.name)&&QA.has(str(r.id));
function table(values,required){
 if(!Array.isArray(values)||!Array.isArray(values[0]))throw error(502,'directory_schema_missing');
 const h=values[0].map(str);
 if(required.some(k=>!h.includes(k))||new Set(h.filter(Boolean)).size!==h.filter(Boolean).length)throw error(502,'directory_schema_invalid');
 return values.slice(1).map((r,i)=>({...Object.fromEntries(h.map((k,j)=>[k,str(r[j])]).filter(([k])=>k)),rowNumber:i+2})).filter(r=>r.id);
}
const canonicalName=r=>str(r.name).normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
export function projectDirectory(values){
 const all=table(values,['id','name','category','district','status']),ids=new Set(),names=new Map();
 for(const x of all){if(ids.has(x.id))throw error(502,'duplicate_company_id');ids.add(x.id)}
 const companies=all.filter(r=>!isDirectoryQA(r));
 for(const r of companies){const key=canonicalName(r);if(key)names.set(key,(names.get(key)||0)+1)}
 return {total:companies.length,excludedQA:all.length-companies.length,duplicateNameCount:[...names.values()].filter(n=>n>1).reduce((sum,n)=>sum+n,0),rows:companies.map(r=>({...readFields(r,['id','name','category','district','website','status']),possibleDuplicate:(names.get(canonicalName(r))||0)>1}))};
}
const PROFILE=['id','name','category','district','email','phone','website','instagram','status','priority','researchLevel','source1','source2','notes','nextAction','followUp','createdAt','updatedAt','otherPhones','businessAddress','services','portfolio','fitAssessment','researchOwner','lastContact','researchDate','verificationNotes','classification','lifecycle','communicationStatus','leadScore','scoreBand','scoreReason','scoreUpdatedAt'];
const CONTACT=['id','name','companyId','role','email','phone','notes','createdAt','updatedAt','linkedin','decisionMaker','primaryContact','lastInteraction'];
const ACTIVITY=['id','entity','recordId','action','summary','createdAt','actor'];
export function projectRelations(id,contacts,activity){
 return {contacts:table(contacts,['id','companyId']).filter(r=>r.companyId===id).map(r=>readFields(r,CONTACT)),activity:table(activity,['id','entity','recordId']).filter(r=>/^companies$/i.test(r.entity)&&r.recordId===id).map(r=>readFields(r,ACTIVITY)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))};
}
const json=async(fetcher,url,headers)=>{let r;try{r=await fetcher(url,{method:'GET',headers,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)})}catch{throw error(503,'upstream_unreachable')}if(!r.ok)throw error(r.status===401?401:r.status===403?403:502,'upstream_http_'+r.status);return r.json()};
export function makeDirectoryHandler({verifyToken,fetcher=fetch,now=Date.now}={}){
 return async (req,res)=>{
  for(const [k,v] of Object.entries({'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Content-Type':'application/json','X-Robots-Tag':'noindex, nofollow, noarchive','Vary':'Authorization'}))res.setHeader(k,v);
  const out=(s,v)=>{res.statusCode=s;res.end(JSON.stringify(v))};
  if(req.method!=='GET')return out(405,{error:'read_only'});
  if(req.headers?.['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return out(403,{error:'same_origin_required'});
  const m=/^Bearer ([A-Za-z0-9._~-]{30,4096})$/.exec(String(req.headers?.authorization||''));
  if(!m)return out(401,{error:'owner_sign_in_required'});
  try{
   const token=m[1],headers={Authorization:'Bearer '+token};
   const info=await verifyToken(token);if(info.aud!==config.clientId||!Number.isFinite(info.expiry_date)||info.expiry_date<=now())throw error(401,'credential_invalid');
   const scopes=new Set(info.scopes||[]),required=config.scope.split(' ');if(required.some(x=>!scopes.has(x))||[...scopes].some(x=>![...required,'openid','email'].includes(x)))throw error(403,'read_only_scope_required');
   const who=await json(fetcher,'https://www.googleapis.com/oauth2/v3/userinfo',headers);if(who.email!==config.owner||who.email_verified!==true)throw error(403,'owner_required');
   const read=async(tab,range)=>{const url='https://sheets.googleapis.com/v4/spreadsheets/'+MASTER+'/values/'+encodeURIComponent("'"+tab+"'!"+range);return (await json(fetcher,url,headers)).values};
   const rq=new URL(req.url||'/api/tss-company-directory','https://www.thesmartysolution.com');const id=rq.searchParams.get('id');
   if([...rq.searchParams.keys()].some(k=>k!=='id')||rq.searchParams.getAll('id').length>1)throw error(400,'invalid_query');
   if(id===null){const values=await read('Companies','A:I');return out(200,{checkedAt:new Date(now()).toISOString(),...projectDirectory(values)})}
   if(!/^[A-Za-z0-9_-]{1,80}$/.test(id))throw error(400,'invalid_company_id');
   const index=table(await read('Companies','A:B'),['id','name']);const found=index.filter(r=>r.id===id);
   if(found.length>1)throw error(502,'duplicate_company_id');
   if(!found.length||isDirectoryQA(found[0]))throw error(404,'company_not_found');
   const n=found[0].rowNumber;
   const [header,profile,contactRows,activityRows]=await Promise.all([read('Companies','A1:AJ1'),read('Companies','A'+n+':AJ'+n),read('Contacts','A:N'),read('Activity','A:G')]);
   const actual=table([header[0],profile[0]],['id','name']);if(actual.length!==1||actual[0].id!==id||isDirectoryQA(actual[0]))throw error(409,'company_source_changed');
   out(200,{checkedAt:new Date(now()).toISOString(),company:readFields(actual[0],PROFILE),...projectRelations(id,contactRows,activityRows)});
  }catch(e){out(e.status||503,{error:e.status?e.message:'directory_unavailable'})}
 };
}
