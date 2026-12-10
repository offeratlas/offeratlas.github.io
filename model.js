import {reports,programs} from './data.js?v=oa88';
import {matchesStudyMode} from './catalog.js?v=oa88';
// Admissions-cycle order: applications open in the fall, decisions run from fall through summer.
export const months=['September','October','November','December','January','February','March','April','May','June','July','August','Unknown'];
export const outcomes=['Offer','Rejected','Deferred','Alternate','Waitlisted','Unstated'];
export const defaultFilters=()=>({university:'All',programs:[],year:'All',month:'All',outcome:'All',sourceType:'All',studyMode:'Both',minimum:0,maximum:100,includeUnquantified:true,query:'',sort:'university',applicantGroup:'All',province:[],citizenship:[]});   // province/citizenship: any of the ticked groups; none ticked = all
// The Citizenship and Province filters show short, clean lists. People type these answers freely, so each answer
// is sorted into one group here; the result's detail card still shows exactly what they wrote. '' = unclear (shows under All).
const UNCLEAR=/^(|unstated|-|\d+|none|other|yuh|pp|interning|prefer not to say|born and raised idk|illegal immigrant|ontario|bc|wakanda|private|ca|dual citizens?(hip)?)$/;
export function citizenGroup(v){const s=String(v||'').trim().toLowerCase().replace(/[.\s]+$/,'');
  if(/^(ca|can)$/.test(s))return 'Canadian';
  if(UNCLEAR.test(s))return '';
  if(/applying for pr/.test(s))return 'International';   // not a PR yet
  if(/\bpr\b|permanent res|protected person|refugee|^pm in canada$/.test(s))return 'Permanent resident';
  if(/\bnot?\b.*canad|non-?canad|international|internation|internaitonal|\bintl\b|\bint\b|study permit|visa/.test(s))return 'International';
  if(/canad|candian|^canadw$|^canads$|^citizen|^(yes|yeah|yup)\b|born in canada/.test(s))return 'Canadian';
  return /[a-z]/.test(s)?'International':'';}
export const PROVINCES=['Ontario','British Columbia','Alberta','Quebec','Nova Scotia','Manitoba','Saskatchewan','New Brunswick','Newfoundland and Labrador','Prince Edward Island','Yukon','Northwest Territories','Nunavut'];
const PROV_ALIAS={bc:'British Columbia','british colombia':'British Columbia',ab:'Alberta',sk:'Saskatchewan',on:'Ontario',qc:'Quebec',ns:'Nova Scotia',mb:'Manitoba',nb:'New Brunswick','new brusnwick':'New Brunswick',nl:'Newfoundland and Labrador',newfoundland:'Newfoundland and Labrador',pei:'Prince Edward Island','prince edward isalnd':'Prince Edward Island',yt:'Yukon',nt:'Northwest Territories',nwt:'Northwest Territories',nu:'Nunavut'};
export function provinceGroup(v){const s=String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
  const p=PROVINCES.find(x=>x.toLowerCase()===s)||PROV_ALIAS[s];if(p)return p;
  return UNCLEAR.test(s)?'':'Outside Canada';}

export function filterReports(f,ignoreMonth=false){const pids=new Set(f.programs);return reports.filter(r=>(!f.applicantGroup||f.applicantGroup==='All'||r.groupAB===f.applicantGroup)&&[['province','provGroup'],['citizenship','citGroup']].every(([k,g])=>!f[k]?.length||f[k].includes(r[g]))&&matchesStudyMode(r,f.studyMode)&&(f.university==='All'||r.university===f.university)&&(!pids.size||pids.has(r.program))&&(f.year==='All'||r.year===Number(f.year))&&(ignoreMonth||f.month==='All'||r.month===f.month)&&(f.outcome==='All'||r.outcome===f.outcome)&&(f.sourceType==='All'||r.sourceType===f.sourceType)&&(r.average===null?f.includeUnquantified:r.average>=f.minimum&&r.average<=f.maximum)&&(!f.query||[r.university,r.programName,r.submittedProgram,r.averageLabel,r.outcome,r.month,r.year].join(' ').toLowerCase().includes(f.query.toLowerCase())));}
export function summarize(rows){return {count:rows.length,offers:rows.filter(r=>r.outcome==='Offer').length,institutions:new Set(rows.map(r=>r.university)).size,programs:new Set(rows.filter(r=>!r.isSourceCollection).map(r=>r.program)).size,unknownDates:rows.filter(r=>r.month==='Unknown').length};}
export function median(values){const a=values.filter(Number.isFinite).sort((x,y)=>x-y);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2:null;}
export function timingCounts(rows){const c=Object.fromEntries(months.map(m=>[m,0]));for(const r of rows)c[r.month]++;return c;}
export function sortedRows(rows,sort){return [...rows].sort((a,b)=>sort==='average-desc'?(b.average??-1)-(a.average??-1):sort==='average-asc'?(a.average??101)-(b.average??101):sort==='date'?String(b.decisionDate||'').localeCompare(a.decisionDate||''):a.university.localeCompare(b.university)||a.programName.localeCompare(b.programName)||b.year-a.year);}
export function csvCell(value){const v=String(value??'');return '"'+(/^[=+@\-\t\r]/.test(v)?"'":'')+v.replaceAll('"','""')+'"';}
export function toCsv(rows){return [['record_id','university','program','submitted_program','entry_year','study_option','reported_average','outcome','decision_month','decision_date','home_university','source_type','program_check','review_flags','source_url','applicant_comments','additional_context','reddit_snapshot','application_date','applicant_group','citizenship','province_state_territory','country_of_residence','ouac_code','supplemental_application','grade_11_average','grade_12_midterm_average','grade_12_predicted_average','grade_12_final_average','scholarship_aid','sheet_submission_timestamp'],...rows.map(r=>[r.id,r.university,r.programName,r.submittedProgram||'',r.year,r.studyMode||'Unstated',r.averageLabel,r.outcome,r.month,r.decisionDate||'',r.homeInstitution,r.sourceType,r.programVerified?'Official catalog match':'Original source program label',(r.reviewFlags||[]).join('; '),r.sourceUrl,r.applicantComments||'',r.supplementalContext||'',r.sourceSnapshot||'',...['applicationDate','applicantGroup','citizenship','province','residenceCountry','ouacCode','supplementalApplication','grade11Average','grade12MidtermAverage','grade12PredictedAverage','grade12FinalAverage','scholarship'].map(k=>r.applicationDetails?.[k]||''),r.submissionTimestamp||''])].map(row=>row.map(csvCell).join(',')).join('\r\n');}
