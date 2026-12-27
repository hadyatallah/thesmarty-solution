const norm=v=>String(v??'').trim().toLowerCase();
export function filterDirectory(rows,{query='',category='',district='',status='',possibleDuplicate=false,sort='name'}={}){
 const q=norm(query).split(/\s+/).filter(Boolean),matches=(v,w)=>!w||norm(v)===norm(w);
 return rows.filter(r=>matches(r.category||'Unknown',category)&&matches(r.district||'Unknown',district)&&matches(r.status||'Unknown',status)&&(!possibleDuplicate||r.possibleDuplicate)&&q.every(t=>[r.id,r.name,r.website,r.category,r.district,r.status].some(v=>norm(v).includes(t)))).sort((a,b)=>String(a[sort]||'').localeCompare(String(b[sort]||''))||String(a.id).localeCompare(String(b.id)));
}
export function selectable(rows,key){return [...new Set(rows.map(r=>String(r[key]||'Unknown')))].sort((a,b)=>a.localeCompare(b))}
export const PAGE_SIZE=50;
export function paginate(rows,page=1){const pages=Math.max(1,Math.ceil(rows.length/PAGE_SIZE));const n=Math.max(1,Math.min(pages,page));return {page:n,pages,rows:rows.slice((n-1)*PAGE_SIZE,n*PAGE_SIZE)}}
