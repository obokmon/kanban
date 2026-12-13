// Month/day uses the current local year; six digits explicitly mean 20YYMMDD.
export function parseDueDateInput(raw:string,now=new Date()):string|null{
  const s=raw.trim();if(!s)return "";
  const m=s.match(/^(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}\/\d{1,2}|\d{8}|\d{6}|\d{4})(?:\s*([+-])\s*(\d{1,5}))?(?:[T\s]+(\d{1,2}):(\d{2}))?$/);
  if(!m)return null;
  const base=m[1];let y=now.getFullYear(),mo:number,d:number;
  if(/^\d{4}[-/]/.test(base)){const parts=base.split(/[-/]/).map(Number);[y,mo,d]=parts;}
  else if(base.includes('/')){[mo,d]=base.split('/').map(Number);}
  else if(base.length===8){y=Number(base.slice(0,4));mo=Number(base.slice(4,6));d=Number(base.slice(6));}
  else if(base.length===6){y=2000+Number(base.slice(0,2));mo=Number(base.slice(2,4));d=Number(base.slice(4));}
  else{mo=Number(base.slice(0,2));d=Number(base.slice(2));}
  if(y<1900||y>9999||mo<1||mo>12||d<1||d>31)return null;
  const date=new Date(Date.UTC(y,mo-1,d,12));
  if(date.getUTCFullYear()!==y||date.getUTCMonth()!==mo-1||date.getUTCDate()!==d)return null;
  if(m[4]&&(Number(m[4])>23||Number(m[5])>59))return null;
  if(m[2])date.setUTCDate(date.getUTCDate()+(m[2]==='-'?-1:1)*Number(m[3]));
  if(date.getUTCFullYear()<1900||date.getUTCFullYear()>9999)return null;
  const result=`${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`;
  return m[4]?`${result}T${m[4].padStart(2,'0')}:${m[5]}`:result;
}
