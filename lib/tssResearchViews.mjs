import {config} from './tssCommandCentre.mjs';
const IDC='10XZutSMt75LWv1DaMXGPg0uLlvqriCVNbwwH4xhx6J4',IRC='1KFLZk_IlFY64IMpEW63wYvJdNF5jmfjZoRM79aVbBKs';
const specs={
 idcCandidates:[IDC,'Research Candidate','A:Y','candidateId','candidateId discoveredName website country region locality sectorHint roleHints discoverySourceRef discoveredAt candidateStatus possibleCompanyId matchReviewState disposition notes'],
 idcSources:[IDC,'Research Source','A:N','sourceId','sourceId sourceName sourceType baseUrl publisher geographyScope sectorScope sourceUsageLevel active lastSweptAt nextReviewAt sourceLimitations notes'],
 idcEvidence:[IDC,'Evidence Observation','A:U','evidenceId','evidenceId companyId candidateId factType attributePath displayValue sourceId sourceRef sourcePublishedAt observedAt verificationStatus freshnessStatus informationClass conflictGroupId reviewNotes'],
 idcRelationships:[IDC,'Identity Relationship','A:N','relationshipId','relationshipId relationshipType fromCompanyId fromCandidateId toCompanyId toCandidateId evidenceId verificationStatus observedAt reviewState notes'],
 idcProjects:[IDC,'Developer Project','A:P','projectId','projectId projectName district locality developmentType propertyType observedStatus statusDate website firstObservedAt lastObservedAt researchState'],
 idcRoles:[IDC,'Developer Project Company Role','A:L','roleId','roleId projectId companyId candidateId projectRole verificationState evidenceId observedAt notes'],
 idcProfiles:[IDC,'Company Intelligence Profile','A:O','companyId','companyId disposition canonicalIdentityState developerRoleVerification contractorRoleVerification operatingStatus developmentActivity geographyAssessment duplicateReviewState researchDepth evidenceState researchGaps updatedAt'],
 ircBuyers:[IRC,'Buyer Enquiries','A:U','buyerId','buyerId createdAt firstName lastName email originCountry destination propertyType budgetBand purchaseHorizon sourceType sourceURL sourceObservedAt requestEvidence contactPermission contactPermissionAt sharePermission status owner lastContactAt notes'],
 ircReferrals:[IRC,'Referral Organisations','A:Q','referralId','referralId organisationName legalName country website organisationType canonicalCompanyId sourceURL sourceObservedAt verification channelAssessment contactBasis contactPermissionEvidence engagementStatus lastContactAt notes'],
 ircOpportunities:[IRC,'Opportunities','A:N','opportunityId','opportunityId createdAt opportunityType buyerId referralId targetPartner destination statement researchStatus qualificationStatus evidenceRefs owner nextAction updatedAt'],
 ircEvidence:[IRC,'Evidence','A:L','evidenceId','evidenceId subjectType subjectId fact sourceURL publisher publishedAt observedAt evidenceType verification freshness limitations'],
 ircOutreach:[IRC,'Outreach Queue','A:T','queueId','queueId leadType leadId recipientEmail recipientName jurisdiction recipientClass permissionBasis permissionEvidenceURL reviewedBy reviewedAt sendApproved optedOut sendAfter status lastAttemptAt sentAt providerMessageId notes'],
 ircSuppressions:[IRC,'Suppressions','A:G','emailLower','emailLower suppressedAt reason source sourceReference appliesTo confirmedBy'],
 ircRuns:[IRC,'Runs','A:M','runId','runId startedAt finishedAt discoverySources newResearchSignals newBuyerEnquiries eligibleForEmail messagesSent held outcome details runType executionMode'],
 ircActivity:[IRC,'Activity Log','A:J','activityId','activityId timestamp entityType entityId event result source messageId actor notes']
};
const s=v=>String(v??'').trim(), fail=(status,code)=>Object.assign(Error(code),{status});
const qaIds=new Set(['RC-PREV-0001','DP-PREV-0001','DPR-PREV-0001','EV-PREV-0001','SRC-TEST']);
export function isLegacySynthetic(r){return ['candidateId','projectId','roleId','evidenceId','sourceId','relationshipId'].some(k=>qaIds.has(s(r[k])))||['sourceRef','discoverySourceRef','website','baseUrl'].some(k=>s(r[k]).toLowerCase().startsWith('synthetic://'))}
export function projectResearch(key,values){const spec=specs[key];if(!spec)throw fail(400,'unknown_view');const h=(values?.[0]||[]).map(s);if(!h.includes(spec[3])||new Set(h.filter(Boolean)).size!==h.filter(Boolean).length)throw fail(502,'source_schema_invalid');const rows=(values||[]).slice(1).map(v=>Object.fromEntries(h.map((k,i)=>[k,s(v[i])]).filter(([k])=>k))).filter(r=>r[spec[3]]);const clean=key.startsWith('idc')?rows.filter(r=>!isLegacySynthetic(r)):rows;return {rows:clean.map(r=>Object.fromEntries(spec[4].split(' ').map(k=>[k,r[k]||'']))),excludedQA:rows.length-clean.length}}
const json=async(f,url,headers)=>{let r;try{r=await f(url,{method:'GET',headers,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)})}catch{throw fail(503,'upstream_unreachable')}if(!r.ok)throw fail(r.status===401?401:r.status===403?403:502,'upstream_http_'+r.status);return r.json()};
export function makeResearchHandler({verifyToken,fetcher=fetch,now=Date.now}={}){return async(req,res)=>{
 for(const [k,v] of Object.entries({'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Content-Type':'application/json','X-Robots-Tag':'noindex, nofollow, noarchive','Vary':'Authorization'}))res.setHeader(k,v);
 const out=(status,payload)=>{res.statusCode=status;res.end(JSON.stringify(payload))};
 if(req.method!=='GET')return out(405,{error:'read_only'});
 if(req.headers?.['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return out(403,{error:'same_origin_required'});
 const m=/^Bearer ([A-Za-z0-9._~-]{30,4096})$/.exec(String(req.headers?.authorization||''));if(!m)return out(401,{error:'owner_sign_in_required'});
 try{const token=m[1],headers={Authorization:'Bearer '+token},info=await verifyToken(token),scope=new Set(info.scopes||[]),needed=config.scope.split(' ');
 if(info.aud!==config.clientId||!Number.isFinite(info.expiry_date)||info.expiry_date<=now())throw fail(401,'credential_invalid');
 if(needed.some(x=>!scope.has(x))||[...scope].some(x=>![...needed,'openid','email'].includes(x)))throw fail(403,'read_only_scope_required');
 const who=await json(fetcher,'https://www.googleapis.com/oauth2/v3/userinfo',headers);if(who.email!==config.owner||who.email_verified!==true)throw fail(403,'owner_required');
 const q=new URL(req.url||'/', 'https://www.thesmartysolution.com').searchParams,key=q.get('view');if(!Object.hasOwn(specs,key)||q.getAll('view').length!==1||[...q.keys()].some(k=>k!=='view'))throw fail(400,'unknown_view');const [id,tab,range]=specs[key];
 const url='https://sheets.googleapis.com/v4/spreadsheets/'+id+'/values/'+encodeURIComponent("'"+tab+"'!"+range);
 const data=await json(fetcher,url,headers);out(200,{view:key,checkedAt:new Date(now()).toISOString(),...projectResearch(key,data.values)});
 }catch(e){out(e.status||503,{error:e.status?e.message:'research_unavailable'})}
}};

export function dispatchCommandCentre(overview,research){return (req,res)=>{const query=new URL(req.url||'/api/tss-command-centre','https://www.thesmartysolution.com').searchParams;return query.has('view')?research(req,res):overview(req,res)}}
