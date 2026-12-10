import {stackDots,dotSize} from './plot.js?v=oa91';
import {initEntering} from './entering.js?v=oa91';
import {programs,reports,reportSources,officialSources,checked,loadSnapshot,runtimeStatus,guidance,datasets,importAudit,refreshAudit,archiveInfo,loadState,loadArchive,resetReports} from './data.js?v=oa91';
import {months,outcomes,defaultFilters,citizenGroup,provinceGroup,PROVINCES,filterReports,summarize,median,timingCounts,sortedRows,toCsv} from './model.js?v=oa91';
import {buildProgramCatalog,matchesStudyMode} from './catalog.js?v=oa91';
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-CA');
const date=d=>d?new Intl.DateTimeFormat('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'America/Toronto'}).format(new Date(d+'T12:00:00Z')):'Unstated';
const link=(url,label,cls='')=>`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
const badge=r=>`<span class="outcome-badge ${esc(r.outcome)}">${r.outcome==='Alternate'?'Alternate offer':esc(r.outcome)}</span>`;
let filters={...defaultFilters(),year:'2027'},page=0,catalogLimit=30,pmap=new Map(),rmap=new Map(),trigger,lastRows=[],toastTimer;
let catalogPrograms=[],cardModes=new Map();
function indexData(){resetReports();const view=buildProgramCatalog(programs,reports,reportSources);catalogPrograms=view.programs;reports.length=0;for(const r of view.reports){const d=reportSources[r.source]?.applicationDetails||{};reports.push({...r,...Object.fromEntries(['applicantGroup','province','citizenship','residenceCountry','applicationDate'].map(k=>[k,d[k]||'Unstated'])),groupAB:abGroup(d.applicantGroup),citGroup:citizenGroup(d.citizenship),provGroup:provinceGroup(d.province)});}pmap=new Map(catalogPrograms.map(p=>[p.id,p]));rmap=new Map(reports.map(r=>[r.id,r]));}

// ---- Anonymous, cookie-free visit counting (GoatCounter). Counts tab views and button uses only: never averages, filters or anything typed. ----
function gc(path,title,event){let n=0;const go=()=>{const g=window.goatcounter;if(g&&g.count){try{g.count({path,title,event:!!event});}catch{}}else if(++n<20)setTimeout(go,500);};go();}
const gcOnceSeen=new Set(),gcOnce=name=>{if(!gcOnceSeen.has(name)){gcOnceSeen.add(name);gc(name,name,true);}};let gcView='';
document.addEventListener('click',e=>{const t=e.target;if(!t?.closest)return;if(t.closest('.rx-flag'))gc('flag-report','Flag a report',true);else if(t.closest('a[href*="docs.google.com/forms"]'))gc('submit-click','Submit your result',true);},true);
// ---- Nickname search: "UW CS", "Mac Health Sci", "Ivey AEO", "Queens Comm"… ----
// A query word matches if it appears in the text, or if every word of its expansion does.
const NICK={uw:'waterloo',uwaterloo:'waterloo',loo:'waterloo',mac:'mcmaster',macs:'mcmaster',uoft:'toronto ·',utsg:'george',utsc:'scarborough',utm:'mississauga',stg:'george',
 queens:"queen's",qu:"queen's",tmu:'metropolitan',ryerson:'metropolitan',tmetro:'metropolitan',wlu:'laurier',uwo:'western',uottawa:'ottawa',uo:'ottawa',ubc:'british columbia',ubco:'okanagan',
 uvic:'victoria',ualberta:'alberta',uofa:'alberta',ucalgary:'calgary',uofc:'calgary',otu:'ontario tech',uoit:'ontario tech',ontech:'ontario tech',guelph:'guelph',carl:'carleton',sfu:'simon fraser',
 cs:'computer science',compsci:'computer science',ce:'computer engineering',compeng:'computer engineering',se:'software engineering',softeng:'software engineering',ee:'electrical engineering',
 ece:'electrical',mech:'mechanical',mecheng:'mechanical engineering',civ:'civil',syde:'systems design',tron:'mechatronics',nano:'nanotechnology',bme:'biomedical engineering',
 engsci:'engineering science',eng:'engineering',engg:'engineering',hsci:'health science',healthsci:'health science',hthsci:'health science',bhsc:'health science',
 lifesci:'life science',medsci:'medical science',ibio:'biomedical',ibiomed:'biomedical',biomed:'biomedical',kin:'kinesiology',psych:'psychology',polisci:'political science',
 econ:'economics',stats:'statistic',stat:'statistic',math:'math',maths:'math',bio:'bio',biochem:'biochemistry',neuro:'neuroscience',nursing:'nursing',nurs:'nursing',
 comm:'commerce',bcom:'commerce',bcomm:'commerce',commerce:'commerce',bba:'business administration',biz:'business',schulich:'york business',sauder:'british columbia commerce',
 rotman:'rotman',desautels:'mcgill',ivey:'ivey',aeo:'advanced entry',hba:'ivey',bmos:'management organizational',mos:'management organizational',
 afm:'accounting financial',cfm:'computing financial',farm:'financial analysis risk',acc:'accounting',accounting:'accounting',fin:'financ',finance:'financ',
 arts:'arts',artsci:'arts science',sci:'sci',gensci:'science',comp:'comput',it:'information technology',ux:'user experience',aero:'aerospace',arch:'architect',pharm:'pharmacy',
 laurier:"laurier",wilfrid:"laurier",mcmaster:"mcmaster",uofg:"guelph",york:"york",yorku:"york",brock:"brock",trent:"trent",uwindsor:"windsor",uwin:"windsor",windsor:"windsor",laurentian:"laurentian",nipissing:"nipissing",ocad:"ocad",dal:"dalhousie",mun:"memorial",unb:"new brunswick",usask:"saskatchewan",umanitoba:"manitoba",concordia:"concordia",tru:"thompson rivers",unbc:"northern british columbia",ufv:"fraser valley",bcit:"british columbia institute",ecuad:"emily carr",capu:"capilano",kpu:"kwantlen",ottawa:"ottawa",seneca:"seneca",humber:"humber",sheridan:"sheridan",scarborough:"scarborough",mississauga:"mississauga",bus:"business",busi:"business",mgmt:"management",mktg:"marketing",marketing:"marketing",hr:"human resource",intl:"international",ibus:"international business",acct:"accounting",cpa:"accounting",smith:"queen's commerce",telfer:"ottawa commerce",sprott:"carleton commerce",lazaridis:"laurier business",goodman:"brock business",degroote:"mcmaster business",trsm:"metropolitan business",tedrogers:"metropolitan business",dd:"double degree",double:"double degree",bmath:"math",actsci:"actuarial",actuarial:"actuarial",datasci:"data science",ds:"data science",ai:"artificial intelligence",cogsci:"cognitive science",cog:"cognitive",chem:"chemi",phys:"physic",astro:"astro",geo:"geograph",geog:"geograph",enviro:"environment",env:"environment",envsci:"environmental science",foodsci:"food science",ag:"agricult",agri:"agricult",animal:"animal",marine:"marine",forensic:"forensic",bms:"biomedical science",bmsc:"biomedical science",biomedsci:"biomedical science",microbio:"microbiolog",molbio:"molecular",genetics:"genetic",pharmsci:"pharmaceutical",bpharm:"pharmac",chemeng:"chemical engineering",civeng:"civil engineering",enveng:"environmental engineering",elec:"electrical",eleceng:"electrical engineering",swe:"software engineering",sfwr:"software",cpe:"computer engineering",cmpe:"computer engineering",mte:"mechatronics",mtron:"mechatronics",indeng:"industrial",mgmteng:"management engineering",archeng:"architectural engineering",aeroeng:"aerospace engineering",geoeng:"geological engineering",integrated:"integrated engineering",nurse:"nursing",bscn:"nursing",bsn:"nursing",bkin:"kinesiology",kines:"kinesiology",hk:"human kinetics",humkin:"human kinetics",medrad:"medical radiation",mlt:"medical laboratory",paramedic:"paramedic",publichealth:"public health",gh:"global health",midwife:"midwifery",nutrition:"nutrition",dietetics:"nutrition",rec:"recreation",sportmgmt:"sport management",psyc:"psychology",pol:"political",poli:"political",ir:"international relations",papm:"public affairs",crim:"criminolog",socio:"sociolog",soc:"sociolog",anthro:"anthropolog",hist:"histor",phil:"philosoph",ling:"linguistic",comms:"communication",journ:"journalism",media:"media",film:"film",design:"design",bfa:"fine art",finearts:"fine art",music:"music",bmus:"music",law:"law",llb:"law",legal:"legal",ed:"education",educ:"education",bed:"education",teach:"education",teacher:"education",concurrent:"concurrent",conted:"concurrent education",ecs:"early childhood",earlychild:"early childhood",sw:"social work",bsw:"social work",socialwork:"social work",gender:"gender",indigenous:"indigenous",french:"french",english:"english"};
function nickMatch(hay,q){hay=String(hay).toLowerCase().replace(/[’‘]/g,"'");const toks=(Array.isArray(q)?q:String(q).toLowerCase().split(/\s+/)).map(t=>String(t).replace(/[’‘]/g,"'")).filter(Boolean);
 const lit=t=>NICK[t]!==undefined&&t.length<=3?(" "+hay.replace(/[^a-z0-9']+/g," ")+" ").includes(" "+t+" "):hay.includes(t);
 return toks.every(t=>lit(t)||(NICK[t]!==undefined&&NICK[t].split(' ').every(w=>hay.includes(w)))||(t.endsWith("'s")&&hay.includes(t.slice(0,-2))));}
function setView(view,push){if(view==='search'){view='explorer';setTimeout(()=>gsOpen(),50);}if(!['explorer','compare','tracker','catalog','entering','sources','guides','changelog'].includes(view))view='explorer';if(gcView!==view){gcView=view;gc(view==='explorer'?'/':'/#'+view,view.charAt(0).toUpperCase()+view.slice(1));}document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==view+'-view');document.querySelectorAll('[data-show]').forEach(el=>el.hidden=!el.dataset.show.split(' ').includes(view));{const d=document.querySelector('aside.disclaimer'),v=document.getElementById(view+'-view'),hd=v?.querySelector('.section-head');if(d){if(view==='explorer')document.getElementById('explorer-view').before(d);else if(hd)hd.after(d);}}document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));document.querySelector('.nav-drop')?.classList.remove('open');document.querySelector('[data-drop]')?.setAttribute('aria-expanded','false');document.querySelectorAll('.nav').forEach(b=>{const on=b.hasAttribute('data-drop')?(view==='guides'||view==='entering'):b.dataset.view===view;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});const target=location.pathname+location.search+'#'+view;if(push&&location.hash!=='#'+view)history.pushState({view},'',target);else history.replaceState({view},'',target);if(view==='guides'||view==='changelog')loadFragment(view);if(view==='compare')compareRender();if(view==='tracker'){trackerRender();waitRender();}}
function controls(){const old=filters.university,unis=[...new Set(reports.map(r=>r.university))].sort();$('#university').innerHTML='<option value="All">All Canadian institutions</option>'+unis.map(u=>`<option value="${esc(u)}">${esc(u)}</option>`).join('');$('#university').value=old;$('#applicantGroup').innerHTML='<option value="All">All</option><option>Group A</option><option>Group B</option>';if(!['All','Group A','Group B'].includes(filters.applicantGroup))filters.applicantGroup=abGroup(filters.applicantGroup)||'All';const provs=new Set(reports.map(r=>r.provGroup));originOpts.province=[...PROVINCES.filter(p=>provs.has(p)),...(provs.has('Outside Canada')?['Outside Canada']:[])];originOpts.citizenship=['Canadian','Permanent resident','International'];for(const [k,norm] of [['province',provinceGroup],['citizenship',citizenGroup]])filters[k]=[...new Set(asList(filters[k]).map(v=>originOpts[k].includes(v)?v:norm(v)).filter(Boolean))];$('#month').innerHTML='<option value="All">All months</option>'+months.map(m=>`<option>${m}</option>`).join('');$('#outcome').innerHTML='<option value="All">All outcomes</option>'+outcomes.map(o=>`<option>${o}</option>`).join('');sync();}
// Province and Citizenship are tick-any-number chips; nothing ticked means everyone.
const originOpts={province:[],citizenship:[]};const asList=v=>Array.isArray(v)?v:String(v||'').split(',').map(x=>x.trim()).filter(x=>x&&x!=='All');
function originChips(){for(const k of ['province','citizenship']){const el=$('#'+k);if(!el)continue;const on=new Set(asList(filters[k]));el.innerHTML=originOpts[k].map(x=>`<label><input type="checkbox" value="${esc(x)}"${on.has(x)?' checked':''}><span>${esc(x)}</span></label>`).join('');}}
function sync(){for(const k of ['university','year','sourceType','studyMode','month','outcome','minimum','maximum','query','sort','applicantGroup'])$('#'+k).value=filters[k];originChips();$('#unquantified').checked=filters.includeUnquantified;syncExtras();}
function picker(){const q=$('#program-search').value.trim().toLowerCase();const ids=new Set(reports.filter(r=>filters.university==='All'||r.university===filters.university).map(r=>r.program));const choices=catalogPrograms.filter(p=>ids.has(p.id)&&(!q||nickMatch([p.name,p.university,...(p.aliases||[])].join(' '),q))).sort((a,b)=>a.name.localeCompare(b.name));const markup=choices.map(p=>`<label class="program-choice"><input type="checkbox" data-program="${p.id}" ${filters.programs.includes(p.id)?'checked':''}><span>${esc(p.name)}<small>${esc(p.university)}</small></span></label>`).join('')||'<p class="fine">No matching program labels.</p>';$('#program-options').innerHTML=markup;$('#expanded-options').innerHTML=markup;$('#expanded-note').textContent=filters.programs.length+' selected';$('#selection-note').textContent=(filters.programs.length?`${filters.programs.length} selected. Clear the selection to include all programs.`:'All programs included.')+` ${fmt(choices.length)} matching programs.`;}
function stats(rows){const s=summarize(rows);$('#stats').innerHTML=[[s.count,'REPORTED OUTCOMES','source records, not applicants'],[s.institutions,'INSTITUTIONS','in this filtered view'],[s.programs,'OFFICIAL PROGRAMS','source collections excluded'],[s.offers,'REPORTED OFFERS','counts, not a success rate']].map(a=>`<div class="stat"><div class="stat-value">${fmt(a[0])}</div><div class="stat-label">${a[1]}</div><div class="stat-detail">${a[2]}</div></div>`).join('');}
let plotMin=80,plotMax=100,plotExpanded=false;
const PHONE=matchMedia('(max-width:760px)'),HIST_H=96;
function binStep(span,width){const raw=span/Math.max(8,Math.floor(width/11));return [0.25,0.5,1,2,2.5,5,10,20,25].find(s=>s>=raw)||50;}
function histogram(pid,p,nums,scale=0,H=HIST_H){const span=plotMax-plotMin,width=Math.max(220,(document.querySelector('#average-chart')?.clientWidth||320)-16),step=binStep(span,width),n=Math.ceil(span/step-1e-9),bins=Array.from({length:n},()=>({Offer:0,Rejected:0,Other:0}));
 for(const r of nums){const i=Math.min(n-1,Math.max(0,Math.floor((r.average-plotMin)/step+1e-9)));bins[i][r.outcome==='Offer'?'Offer':r.outcome==='Rejected'?'Rejected':'Other']++;}
 const max=Math.max(1,scale,...bins.map(b=>b.Offer+b.Rejected+b.Other)),w=step/span*100,f=v=>+v.toFixed(2);
 return bins.map((b,i)=>{const t=b.Offer+b.Rejected+b.Other;if(!t)return '';const lo=f(plotMin+i*step),hi=f(Math.min(plotMax,lo+step)),h=v=>(v/max*H).toFixed(1);
  return `<button class="hist-bar" style="left:${(i*w).toFixed(3)}%;width:${w.toFixed(3)}%" data-inspect-program="${pid}" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(p.name)}: ${t} report${t===1?'':'s'} between ${lo}% and ${hi}% (${b.Offer} offer${b.Offer===1?'':'s'}, ${b.Rejected} rejected, ${b.Other} other)" title="${lo}–${hi}%: ${t} report${t===1?'':'s'} · tap to list"><span class="hb-other" style="height:${h(b.Other)}px"></span><span class="hb-rej" style="height:${h(b.Rejected)}px"></span><span class="hb-offer" style="height:${h(b.Offer)}px"></span></button>`;}).join('');}

// ---- Your average on the Averages by program chart ----
let youAvg=NaN;try{youAvg=parseFloat(localStorage.getItem('offeratlas.you'));}catch{}
function youParts(rs,pct){if(!Number.isFinite(youAvg))return {line:'',bare:'',verdict:''};
 const x=Math.max(plotMin,Math.min(plotMax,youAvg)),edge=youAvg<plotMin?'← ':youAvg>plotMax?' →':'';
 const line=`<span class="you-line" style="left:${pct(x)}%"><b>${edge.startsWith('←')?edge:''}you${edge.endsWith('→')?edge:''}</b></span>`,bare=`<span class="you-line" style="left:${pct(x)}%"></span>`;
 const R=offerRange(rs);if(!R)return {line,bare,verdict:''};
 const [t,c]=R.n<5?['Too few offers to compare','mid']:youAvg<R.min?['▼ Below every reported offer','down']:youAvg>R.max?['▲ Above every reported offer','up']:youAvg<R.lo?['Near the low end of reported offers','mid']:youAvg>R.hi?['▲ Above most reported offers','up']:['✓ Inside the usual offer range','up'];
 return {line,bare,verdict:`<span class="you-verdict ${c}">${t}</span>`};}
// ---- Usual offer range: where most reported offers sit, instead of one median line that reads like a cutoff ----
function quantile(a,p){const i=p*(a.length-1),l=Math.floor(i);return a[l]+((a[l+1]??a[l])-a[l])*(i-l);}
// 10+ offers: the middle 80%. Fewer: simply lowest to highest, since percentiles of a handful mean nothing.
function offerRange(rs){const a=rs.filter(r=>r.outcome==='Offer'&&Number.isFinite(r.average)).map(r=>r.average).sort((x,y)=>x-y);if(!a.length)return null;const wide=a.length>=10;return {n:a.length,min:a[0],max:a[a.length-1],lo:wide?quantile(a,.1):a[0],hi:wide?quantile(a,.9):a[a.length-1],mid:median(a),wide};}
const pctTxt=v=>String(+v.toFixed(1)),rangeTxt=R=>R.lo.toFixed(1)===R.hi.toFixed(1)?pctTxt(R.lo)+'%':`${pctTxt(R.lo)}–${pctTxt(R.hi)}%`;
function spanBox(lo,hi,pct,cls,inner=''){const a=Math.max(plotMin,lo),b=Math.min(plotMax,hi);return b<a?'':`<span class="${cls}" style="left:${pct(a).toFixed(2)}%;width:${(pct(b)-pct(a)).toFixed(2)}%">${inner}</span>`;}
// This year's data has few rejections until spring; after that, few posted rejections means the data can't show a cutoff (people post rejections less often). Only said when nothing is filtered out.
function cutoffTag(rs,R){if(!R||!R.wide||filters.outcome!=='All')return '';const n=rs.filter(r=>r.outcome==='Rejected').length;if(n>=10)return '';if(rs.every(r=>r.year===CUR()))return `<span class="cut-tag">Too early to see a cutoff</span><span class="cut-why">${n?`${n} rejection${n===1?'':'s'} reported so far this year`:'No rejections reported yet this year'}. Most come later.</span>`;return `<span class="cut-tag">No clear cutoff in these reports</span><span class="cut-why">${n?`Only ${n} rejection${n===1?'':'s'} reported`:'No rejections reported'}. People post those less often.</span>`;}
// Early rounds often go to higher averages, so a late offer range can sit well below the overall one.
const EARLY=new Set(['September','October','November','December','January']);
function timeSplit(rs,pct){if(filters.month!=='All')return '';const off=rs.filter(r=>r.outcome==='Offer'&&months.includes(r.month)&&r.month!=='Unknown'),E=offerRange(off.filter(r=>EARLY.has(r.month))),L=offerRange(off.filter(r=>!EARLY.has(r.month)));if(!E||!L||E.n<10||L.n<10)return '';
 return `<div class="time-split">${[['Offers up to January',E,'early'],['February onward',L,'late']].map(([t,R,c])=>`<div class="ts-row"><p><b>${t}</b> · ${rangeTxt(R)} <small>(${fmt(R.n)} offers)</small></p><div class="ts-bar">${spanBox(R.lo,R.hi,pct,'ts-fill '+c)}${R.mid>=plotMin&&R.mid<=plotMax?`<i class="ts-mid" style="left:${pct(R.mid)}%"></i>`:''}${Number.isFinite(youAvg)&&youAvg>=plotMin&&youAvg<=plotMax?`<i class="ts-you" style="left:${pct(youAvg)}%"></i>`:''}</div></div>`).join('')}</div>`;}
// Dots are laid out for the track's real width, so measure it and redraw when it changes.
let trackPx=600,trackBusy=false;
function fitTracks(){const t=$('#average-chart .plot-track'),w=t?.clientWidth||0;if(!w||trackBusy||Math.abs(w-trackPx)<6)return;trackPx=w;trackBusy=true;averages(lastRows);trackBusy=false;}
new ResizeObserver(()=>{clearTimeout(fitTracks.t);fitTracks.t=setTimeout(fitTracks,120);}).observe($('#average-chart'));
// You don't have to hit a dot exactly: the closest one within reach lights up with its average, and clicking opens it.
let nearDot=null;
function nearestDot(track,x,y){const b=track.getBoundingClientRect();x-=b.left;y-=b.top;let best=null,d=16*16;for(const e of track.querySelectorAll('.chart-point')){const h=e.offsetHeight/2,dx=e.offsetLeft-x,dy=e.offsetTop+h-y,q=dx*dx+dy*dy;if(q<d){d=q;best=e;}}return best;}
function showDot(e){if(e===nearDot)return;nearDot?.classList.remove('near');document.querySelector('.dot-tip')?.remove();nearDot=e;if(!e)return;e.classList.add('near');const t=e.parentElement,tip=document.createElement('span');tip.className='dot-tip';tip.textContent=e.dataset.tip;t.appendChild(tip);tip.style.left=Math.max(0,Math.min(t.clientWidth-tip.offsetWidth,e.offsetLeft-tip.offsetWidth/2))+'px';tip.style.top=e.offsetTop-tip.offsetHeight-9+'px';}
const dotTrack=e=>e.target.closest?.('#average-chart .plot-track:not(.hist)');
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const t=dotTrack(e);showDot(t?nearestDot(t,e.clientX,e.clientY):null);},{passive:true});
document.addEventListener('focusin',e=>showDot(e.target.closest?.('#average-chart .chart-point')||null));
// Runs first, so a click next to a dot (or on the edge of its neighbour) opens the dot that is lit up.
document.addEventListener('click',e=>{const t=dotTrack(e);if(!t||!e.clientX)return;const d=nearestDot(t,e.clientX,e.clientY);if(d&&d!==e.target){e.preventDefault();e.stopImmediatePropagation();d.click();}},true);
// One program's chart: offers on top with the usual range shaded, everything that wasn't an offer in its own strip below.
function programTracks(pid,p,rs,nums,useHist,yp,R,pct){const off=nums.filter(r=>r.outcome==='Offer'),rest=nums.filter(r=>r.outcome!=='Offer');
 const size=useHist?0:dotSize(off.length?off:rest,plotMin,plotMax,trackPx);
 const dots=list=>{const l=stackDots(list,plotMin,plotMax,trackPx,size);return [l.points.map(({record:r,x,y})=>`<button class="chart-point ${r.outcome}" data-record="${r.id}" style="left:${x.toFixed(3)}%;bottom:${y}px;width:${size}px;height:${size}px" data-tip="${esc(r.averageLabel+'% · '+r.outcome+' · Fall '+r.year)}" aria-label="Open evidence: ${esc(p.name+' '+r.averageLabel+'% '+r.outcome+' '+r.year)}"></button>`).join(''),l.height];};
 const axis=`<div class="track-axis" aria-hidden="true"><span>${plotMin}</span><span>${Math.round((plotMin+plotMax)/2)}</span><span>${plotMax}</span></div>`;
 const tick=R&&R.wide&&R.mid>=plotMin&&R.mid<=plotMax?`<span class="median-tick" style="left:${pct(R.mid)}%"></span>`:'',band=R&&R.wide?spanBox(R.lo,R.hi,pct,'offer-band'):'';
 const hb=useHist?histogram(pid,p,off):'',[od,oh]=useHist?['',0]:dots(off),[rd,rh]=useHist?['',0]:dots(rest);
 const counts=['Rejected','Waitlisted','Deferred','Alternate','Unstated'].map(o=>[o,rest.filter(r=>r.outcome===o).length]).filter(x=>x[1]).map(([o,n])=>`${fmt(n)} ${o==='Rejected'?`rejection${n===1?'':'s'}`:o==='Alternate'?`alternate offer${n===1?'':'s'}`:o==='Unstated'?'unstated':o.toLowerCase()}`).join(' · ');
 const top=off.length||!rest.length;
 return `<div class="plot-tracks">${top?`<p class="trk-cap ok">${fmt(off.length)} offer${off.length===1?'':'s'}${band?'<small> · Middle 80% (shaded): '+rangeTxt(R)+'</small>':''}</p><div class="plot-track${useHist?' hist':''}${rest.length?'':' last'}" style="height:${useHist?HIST_H+8:Math.max(64,oh)}px">${band}${useHist?hb:od}${tick}${yp.line}${rest.length?'':axis}</div>`:''}${rest.length?`<p class="trk-cap no">${counts}</p><div class="plot-track rest last${useHist?' hist':''}" style="height:${useHist?56:Math.max(40,rh)}px">${useHist?histogram(pid,p,rest,0,48):rd}${top?yp.bare:yp.line}${axis}</div>`:''}${timeSplit(rs,pct)}</div>`;}
function youSetup(){const el=$('#you-avg');if(!el||el.dataset.ready)return;el.dataset.ready='1';const clr=$('.you-clear');const box=el.closest('.you-box'),mark=()=>box?.classList.toggle('filled',!!el.value);mark();el.addEventListener('input',mark);clr?.addEventListener('click',()=>setTimeout(mark));
 const sync=()=>{el.value=Number.isFinite(youAvg)?String(youAvg):el.value;clr.hidden=!el.value;};
 if(Number.isFinite(youAvg))el.value=String(youAvg);clr.hidden=!el.value;
 el.addEventListener('input',()=>{el.value=el.value.replace(/[^0-9.]/g,'');const v=parseFloat(el.value);youAvg=v>=50&&v<=100?v:NaN;try{Number.isFinite(youAvg)?localStorage.setItem('offeratlas.you',youAvg):localStorage.removeItem('offeratlas.you');}catch{}clr.hidden=!el.value;averages(lastRows);});
 clr.addEventListener('click',()=>{el.value='';youAvg=NaN;try{localStorage.removeItem('offeratlas.you');}catch{}clr.hidden=true;averages(lastRows);el.focus();});}
// ---- Admission rounds: a school with lots of dated offers on one day (or back-to-back days) ----
const ROUND_MIN=8;
function roundsData(){const cy=CUR(),today=todayISO(),by=new Map(),day=new Map();
 for(const r of reports){if(r.year!==cy||r.outcome!=='Offer'||!r.decisionDate||r.decisionDate>today)continue;const k=r.university+'|'+r.decisionDate;if(!by.has(k))by.set(k,[]);by.get(k).push(r);day.set(r.decisionDate,(day.get(r.decisionDate)||0)+1);}
 const big=[...by].filter(([,rs])=>rs.length>=ROUND_MIN).map(([k,rs])=>({uni:k.split('|')[0],d:k.split('|')[1],rs})).sort((a,b)=>a.uni.localeCompare(b.uni)||a.d.localeCompare(b.d));
 const merged=[];for(const x of big){const last=merged[merged.length-1];const next=last&&last.uni===x.uni&&(Date.parse(x.d)-Date.parse(last.to))<=864e5;if(next){last.to=x.d;last.rs=last.rs.concat(x.rs);}else merged.push({uni:x.uni,from:x.d,to:x.d,rs:x.rs.slice()});}
 return {rounds:merged.sort((a,b)=>b.to.localeCompare(a.to)||b.rs.length-a.rs.length),day};}
const shortDay=d=>new Intl.DateTimeFormat('en-CA',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const whenLabel=(f,t)=>{if(f===t)return shortDay(t);const a=shortDay(f),b=shortDay(t);return a.split(' ')[0]===b.split(' ')[0]?`${a}–${b.split(' ')[1]}`:`${a} – ${b}`;};
function roundsCard(){const els=[$('#hc-rounds'),$('#hc-rounds-m')].filter(Boolean);if(!els.length)return;const {rounds,day}=roundsData(),today=todayISO(),cy=CUR();
 const days=[];for(let i=20;i>=0;i--)days.push(new Date(Date.parse(today+'T12:00:00Z')-i*864e5).toISOString().slice(0,10));
 const perDay=new Map();for(const r of reports){if(r.year!==cy||r.outcome!=='Offer'||!r.decisionDate)continue;if(!perDay.has(r.decisionDate))perDay.set(r.decisionDate,new Map());const m=perDay.get(r.decisionDate);m.set(r.university,(m.get(r.university)||0)+1);}
 const hot=new Set();for(const r of rounds)for(const d of days)if(d>=r.from&&d<=r.to)hot.add(d);
 const mx=Math.max(1,...days.map(d=>day.get(d)||0)),short=u=>u.replace(/ University$/,'').replace(/^University of /,'');
 const progList=rs=>{const c=new Map();for(const r of rs){const k=r.isSourceCollection?(r.submittedProgram||'Program not given'):r.programName;c.set(k,(c.get(k)||0)+1);}return [...c].sort((a,b)=>b[1]-a[1]);};
 RD={rounds,perDay,days};
 const tip=d=>{const m=perDay.get(d),n=day.get(d)||0;const top=m?[...m].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([u,k])=>`${esc(short(u))} ${fmt(k)}`).join(' · '):'';return `<b>${dlDate(d)}</b>${fmt(n)} offer${n===1?'':'s'} reported${hot.has(d)?' · <em>round</em>':''}${top?`<span>${top}</span>`:''}`;};
 const lead=rounds[0],latest=lead?rounds.filter(r=>Date.parse(lead.to)-Date.parse(r.to)<=864e5).slice(0,4):[],recent=rounds.slice(latest.length,latest.length+3);RD.list=rounds;RD.progList=progList;
 const html=`<div class="rounds-head"><h3>Admission rounds</h3><span class="hc-sub">8+ offers from one school in a day · tap for programs</span></div>
 ${latest.length?`<div class="rl-box"><p class="rl-head">Latest round${latest.length>1?'s':''}</p>${latest.map((r,i)=>`<button type="button" class="rl-row" data-round-open="${i}"><span class="rl-d">${whenLabel(r.from,r.to)}</span><strong><span class="rn-long">${esc(r.uni)}</span><span class="rn-short">${esc(short(r.uni))}</span></strong><b>${fmt(r.rs.length)}</b><em>offers ›</em><small>${progList(r.rs).slice(0,3).map(([p])=>esc(p)).join(' · ')}</small></button>`).join('')}</div>`:'<p class="fine">No big rounds reported yet this cycle.</p>'}
 <div class="round-chart"><div class="round-strip" aria-label="Offers reported per day, last 3 weeks">${days.map(d=>`<button type="button" class="rs-bar${hot.has(d)?' hot':''}" data-day="${d}" aria-label="${esc(dlDate(d))}: ${fmt(day.get(d)||0)} offers"><i style="height:${Math.max(3,(day.get(d)||0)/mx*100)}%"></i></button>`).join('')}</div><div class="round-tip" hidden></div></div>
 <div class="round-axis"><span>${shortDay(days[0])}</span><span>Offers per day · <i class="dot-hot"></i> round</span><span>Today</span></div>
 ${recent.length?`<ul class="round-list">${recent.map((r,j)=>`<li><button type="button" data-round-open="${j+latest.length}"><span>${whenLabel(r.from,r.to)}</span><b><span class="rn-long">${esc(r.uni)}</span><span class="rn-short">${esc(short(r.uni))}</span></b><em>${fmt(r.rs.length)} ›</em></button></li>`).join('')}</ul>`:''}`;
 for(const el of els){el.innerHTML=html;el.querySelectorAll('.rs-bar').forEach(b=>b.dataset.tip=tip(b.dataset.day));}}
let RD=null;
function roundTip(bar,show){const box=bar.closest('.round-chart')?.querySelector('.round-tip');if(!box)return;if(!show){box.hidden=true;return;}box.innerHTML=bar.dataset.tip;box.hidden=false;
 const c=bar.closest('.round-chart').getBoundingClientRect(),b=bar.getBoundingClientRect();const w=box.offsetWidth;box.style.left=Math.max(0,Math.min(c.width-w,b.left-c.left+b.width/2-w/2))+'px';}
document.addEventListener('pointerover',e=>{const b=e.target.closest?.('.rs-bar');if(b)roundTip(b,true);});
document.addEventListener('pointerout',e=>{const b=e.target.closest?.('.rs-bar');if(b&&!b.contains(e.relatedTarget))roundTip(b,false);});
document.addEventListener('focusin',e=>{const b=e.target.closest?.('.rs-bar');if(b)roundTip(b,true);});
document.addEventListener('focusout',e=>{const b=e.target.closest?.('.rs-bar');if(b)roundTip(b,false);});
document.addEventListener('click',e=>{const o=e.target.closest?.('[data-round-open]');if(o){roundDialog(+o.dataset.roundOpen);return;}
 const b=e.target.closest?.('.rs-bar');if(b&&matchMedia('(hover:none)').matches){const box=b.closest('.round-chart').querySelector('.round-tip');roundTip(b,box.hidden||box.dataset.day!==b.dataset.day);box.dataset.day=b.dataset.day;}});
function roundEl(){let d=$('#round-dialog');if(!d){d=document.createElement('dialog');d.id='round-dialog';d.className='round-dialog';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-rd-close]'))d.close();if(e.target.closest('[data-round-uni],[data-record]'))d.close();});}return d;}
function roundDialog(i){const r=RD?.list?.[i];if(!r)return;const d=roundEl();
 const list=RD.progList(r.rs),mx=Math.max(1,...list.map(x=>x[1]));
 d.innerHTML=`<div class="rd-head"><div><p class="eyebrow">${esc(whenLabel(r.from,r.to))} · admission round</p><h2>${esc(r.uni)}</h2><p class="rd-sub"><b>${fmt(r.rs.length)}</b> offers reported across <b>${fmt(list.length)}</b> program${list.length===1?'':'s'}</p></div><button type="button" class="pill-button" data-rd-close>Close</button></div>
 <ul class="rd-list">${list.map(([p,k])=>`<li><span>${esc(p)}</span><i style="width:${k/mx*100}%"></i><b>${fmt(k)}</b></li>`).join('')}</ul>
 <button type="button" class="pill-button rd-go" data-round-uni="${esc(r.uni)}">Show ${esc(r.uni.replace(/ University$/,'').replace(/^University of /,''))} on the chart →</button>`;
 d.showModal();}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-round-uni]');if(!b)return;filters.university=b.dataset.roundUni;filters.query='';sync();render();$('#average-panel')?.scrollIntoView({behavior:'smooth',block:'start'});});
function averages(rows){const groups=new Map();for(const r of rows){if(r.isSourceCollection)continue;if(!groups.has(r.program))groups.set(r.program,[]);groups.get(r.program).push(r);}const chosen=[...groups].sort((a,b)=>b[1].length-a[1].length).slice(0,filters.programs.length||5);const span=plotMax-plotMin,pct=x=>(x-plotMin)/span*100;let shown=0,outside=0;
$('#average-chart').innerHTML=`<div class="plot-axis"><div>PROGRAM / SCHOOL</div><div class="axis-scale">${[0,25,50,75,100].map(x=>`<span style="left:${x}%">${(plotMin+span*x/100).toFixed(span<10?1:0)}</span>`).join('')}</div><div>USUAL OFFERS</div></div>`+chosen.map(([pid,rs])=>{const p=pmap.get(pid),all=rs.filter(r=>Number.isFinite(r.average)),nums=all.filter(r=>r.average>=plotMin&&r.average<=plotMax);shown+=nums.length;outside+=all.length-nums.length;const useHist=PHONE.matches&&nums.length>24;const yp=youParts(rs,pct);const R=offerRange(rs);const rxBtn=`<button class="plot-remove" data-remove-program="${pid}" title="Remove from chart" aria-label="Remove ${esc(p.name+' at '+p.university)} from chart">×</button>`;return `<div class="plot-row${useHist?' is-hist':''}">${rxBtn}<div><button class="plot-name" data-only-program="${pid}">${esc(p.name)}<small>${esc(p.university)} · ${fmt(rs.length)} outcomes</small></button>${yp.verdict}${cutoffTag(rs,R)}<button class="plot-inspect" data-inspect-program="${pid}">${useHist?'List all reports ↗':'Expand all dots ↗'}</button><span class="row-tools">${favBtn(pid)}<button class="plot-share" data-share="${pid}">Share</button></span></div>${programTracks(pid,p,rs,nums,useHist,yp,R,pct)}<div class="program-stat">${R?rangeTxt(R):'—'}<small>${!R?'no offers yet':R.wide?'most offers':R.n===1?'the only offer':`all ${R.n} offers`}</small>${R&&R.wide?`<small class="st-mid">median: ${pctTxt(R.mid)}%</small>`:''}</div></div>`;}).join('')+(chosen.length?'':'<p class="panel-note">No matching reports.</p>');$('#plot-note').textContent=`${fmt(shown)} individually selectable dots; ${fmt(outside)} numeric reports outside the zoom window. No per-program dot cap. Use Full range to include outliers. Dots stack up where averages are close, so a dot can sit a fraction of a percent from its exact average; point at it to see the exact number. Shading covers the middle 80% of a program’s offers (10 or more needed), and the small mark on top is the median offer. Rejections are posted far less often than offers, so a low number of them does not mean few people were rejected.`;nearDot=null;fitTracks();}
function inspectProgram(id,lo,hi){const p=pmap.get(id),ranged=lo!==undefined&&hi!==undefined,a=+lo,b=+hi,rs=lastRows.filter(r=>r.program===id&&Number.isFinite(r.average)&&(!ranged||(r.average>=a&&(r.average<b||(b>=plotMax&&r.average<=b)))));$('#dot-title').textContent=p.name+(ranged?` · ${a}–${b}%`:' · every numeric report');$('#dot-list').innerHTML=rs.sort((a,b)=>b.average-a.average).map(r=>`<button data-record="${r.id}" class="dot-detail"><i class="legend-dot ${r.outcome}"></i><strong>${esc(r.averageLabel)}%</strong><span>${esc(r.outcome)} · Fall ${r.year}</span><small>${esc(decision(r))}</small></button>`).join('');$('#dot-count').textContent=fmt(rs.length)+' reports. Every button opens its source and applicant context.';$('#dot-dialog').showModal();}
function timing(){const c=timingCounts(filterReports(filters,true)),max=Math.max(1,...Object.values(c));$('#timing-chart').innerHTML=months.map(m=>`<button class="month-bar" data-month="${m}" aria-pressed="${filters.month===m}" title="${m}: ${fmt(c[m])} outcomes"><span class="bar-count">${c[m]}</span><span class="bar-fill" style="height:${c[m]?Math.max(3,c[m]/max*90):2}px"></span><span class="bar-name">${m==='Unknown'?'?':m.slice(0,3)}</span></button>`).join('');}
function outcomeChart(){const rows=filterReports({...filters,outcome:'All'}),c=Object.fromEntries(outcomes.map(o=>[o,0]));for(const r of rows)c[r.outcome]++;const max=Math.max(1,...Object.values(c));$('#outcomes-chart').innerHTML=outcomes.map(o=>`<button class="outcome-row" data-outcome="${o}" aria-pressed="${filters.outcome===o}"><span>${o==='Alternate'?'Alternate offer':o}</span><span class="outcome-track"><span class="outcome-fill" style="width:${c[o]/max*100}%;background:${o==='Offer'?'var(--green)':o==='Rejected'?'var(--red)':'var(--blue)'}"></span></span><b>${fmt(c[o])}</b></button>`).join('');}
function decision(r){return r.decisionDate?date(r.decisionDate):r.month==='Unknown'?'Unstated':r.month+' · day/year uncertain';}
function table(){const sorted=sortedRows(lastRows,filters.sort),pages=Math.max(1,Math.ceil(sorted.length/17));page=Math.min(page,pages-1);$('#report-rows').innerHTML=sorted.slice(page*17,page*17+17).map(r=>`<tr><td><div class="school-name">${esc(r.university)}</div><div class="program-name">${esc(r.programName)}</div>${r.isSourceCollection?`<small>Submitted: ${esc(r.submittedProgram)}</small>`:''}<small>Fall ${r.year} · ${r.sourceType}${r.homeInstitution==='Laurier'?' · Laurier home':''} · ${esc(r.studyMode==='Unstated'?'Study option unstated':r.studyMode)}</small></td><td><span class="average-number">${esc(r.averageLabel)}${r.average!==null?'%':''}</span>${r.average===null?'<small>Not a numeric percentage</small>':''}</td><td>${badge(r)}</td><td>${esc(decision(r))}</td><td><button class="evidence-button" data-record="${r.id}">View details ↗</button>${reportSources[r.source]?.applicantComments?'<small>Applicant comment available</small>':''}</td></tr>`).join('');$('#table-footer').innerHTML=`<span>${fmt(sorted.length)} source outcomes · page ${page+1} of ${pages}</span><span class="pagination"><button data-page="prev" ${page?'':'disabled'}>← Previous</button><button data-page="next" ${page+1<pages?'':'disabled'}>Next →</button></span>`;$('#empty').hidden=!!sorted.length;$('#export').disabled=!sorted.length;}
function render(){page=0;lastRows=filterReports(filters);stats(lastRows);averages(lastRows);timing();outcomeChart();table();afterRender();}
function catalog(){const q=$('#catalog-query').value.trim().toLowerCase(),counts=new Map();for(const r of reports){if(!counts.has(r.program))counts.set(r.program,[]);counts.get(r.program).push(r);}const ps=catalogPrograms.filter(p=>!p.isSourceCollection&&counts.has(p.id)&&(!q||nickMatch([p.displayName||p.name,p.university,...(p.aliases||[])].join(' '),q))).sort((a,b)=>a.university.localeCompare(b.university)||(a.displayName||a.name).localeCompare(b.displayName||b.name));$('#catalog-count').textContent=`${fmt(ps.length)} official programs with reported outcomes. Every report is listed under an official program name; reports that were blank, gibberish or couldn’t be matched to one are left out.`;$('#catalog-cards').innerHTML=ps.slice(0,catalogLimit).map(p=>{const all=counts.get(p.id),mode=cardModes.get(p.id)||'Both',rs=all.filter(r=>matchesStudyMode(r,mode)),offers=rs.filter(r=>r.outcome==='Offer'),m=median(offers.map(r=>r.average)),years=[...new Set(rs.map(r=>r.year))].sort();return `<article class="program-card"><span class="uni">${esc(p.university)}</span><h3>${esc(p.displayName||p.name)}</h3>${p.reportedName?'<span class="name-tag" title="Grouped from how applicants wrote the program name. Not matched to an official university program yet.">Name as reported</span>':''}${p.admissionNote?`<p class="evidence-caveat">${esc(p.admissionNote)}</p>`:''}<label class="card-mode">Study option<select data-program-mode="${p.id}" aria-label="Study option for ${esc(p.name)}">${['Both','Co-op','Non-co-op','Unstated'].map(x=>`<option ${x===mode?'selected':''}>${x}</option>`).join('')}</select></label><p class="fine">Both includes unstated options. Source labels determine the split.</p><div class="program-data"><strong>${fmt(rs.length)} reported outcomes</strong><p>${fmt(offers.length)} offers · ${years.join(', ')}</p><p>${m===null?'No numeric offer averages reported':m.toFixed(1)+'% median reported offer average'}</p></div><details><summary>Sources & name mapping</summary><p>${esc(p.verification==='Official catalog match'?p.verificationNote:'Original submitted program label. Exact official-name mapping is not established; the source reports remain fully browsable.')}</p>${link(p.url,'Official institution / program')}</details><div class="card-actions">${favBtn(p.id)}<button class="pill-button ghosty" data-share="${p.id}">Share</button><button class="pill-button ghosty" data-cmp-add="${p.id}" data-view="compare">Compare my average</button><button class="pill-button" data-only-program="${p.id}" data-explore="true" data-study-mode="${mode}">Browse ${fmt(rs.length)} reports →</button></div></article>`;}).join('');$('#catalog-more').hidden=ps.length<=catalogLimit;const pools=catalogPrograms.filter(p=>p.isSourceCollection&&(!q||[p.university,...p.aliases].join(' ').toLowerCase().includes(q)));$('#source-collections').innerHTML=pools.map(p=>`<div class="source-collection"><strong>${esc(p.university)}</strong><p>${fmt(counts.get(p.id)?.length||0)} source reports. Original labels are searchable in Explore.</p><button class="pill-button" data-only-program="${p.id}" data-explore="true">Browse source reports →</button></div>`).join('');}

function sources(){const sheet=reports.filter(r=>r.sourceType==='Spreadsheet');$('#dataset-summary').textContent=`${fmt(sheet.length)} spreadsheet outcome records from ${fmt(new Set(sheet.map(r=>r.source)).size)} source rows, plus ${reports.length-sheet.length} curated Reddit outcomes. These are not distinct applicants.${ALLY()?'':` (Counting Fall ${archiveInfo.currentYear||2027} only. Load all years to include ${fmt(archiveInfo.reports||0)} more.)`}`;$('#spreadsheet-coverage').innerHTML=`<table><thead><tr><th>Source / entry year</th><th>Outcomes</th><th>Flagged</th></tr></thead><tbody>${datasets.map(d=>`<tr><td>${link(d.url,d.year+' · '+d.sheetName)}<small>${esc(d.title)}</small></td><td>${fmt(d.includedOutcomes)}</td><td>${fmt(d.flaggedOutcomes||0)}</td></tr>`).join('')}</tbody></table>`;$('#official-sources').innerHTML=officialSources.map(s=>`<article class="source-item">${link(s.url,s.title)}<p>${esc(s.note)}</p><span class="source-meta">${esc(s.checked?'Checked '+s.checked:'Date not recorded')}</span></article>`).join('');$('#report-sources').innerHTML=Object.entries(reportSources).filter(([k,s])=>s.kind!=='Spreadsheet').map(([k,s])=>`<article class="source-item">${link(s.url,s.title)}<p>${esc(s.evidence)}</p><details><summary>Interpretation & limits</summary><p>${esc(s.note)}</p><p>${esc(s.access)}</p></details></article>`).join('');$('#waterloo-guidance').innerHTML=Object.entries(guidance).map(([k,v])=>`<div class="waterloo-item"><strong>${esc(k.replace(/([A-Z])/g,' $1'))} · Waterloo Mathematics</strong><p>${esc(v)}</p></div>`).join('');$('#refresh-status').textContent=runtimeStatus.message;$('#audit-summary').innerHTML=`<p><strong>${fmt(importAudit.sourceRowsScanned||0)}</strong> submitted rows inspected · <strong>${fmt(importAudit.officialMatchedPrograms||0)}</strong> program labels with catalog matches.</p><p>${Object.entries(importAudit.excluded||{}).map(([k,n])=>esc(k)+': '+fmt(n)).join(' · ')}</p><p>Catalog access limitations: ${esc((importAudit.incompleteCatalogAccess||[]).join(", ")||"None recorded")}. Unassigned labels remain searchable as source records and never create program names.</p><p>Original Canadian program labels are preserved; all retained data is included in comparisons. Historical source-row flags remain intact.</p>`;}
function freshness(){const t=runtimeStatus.lastUpdated?new Intl.DateTimeFormat('en-CA',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Toronto'}).format(new Date(runtimeStatus.lastUpdated))+' Toronto time':'bundled research snapshot';$('#freshness-text').textContent='Last saved update: '+t+'. Self-reports are not a representative admissions database.';$('#coverage-summary').textContent=`${fmt(reports.length)} source outcomes · ${fmt(new Set(reports.map(r=>r.university)).size)} Canadian institution / campus groups. ${ALLY()?'All years are loaded.':'Fall '+(archiveInfo.currentYear||2027)+' is loaded; earlier years load on request.'}`;}
// OUAC renamed the 101 applicant group to Group A and 105 to Group B in 2024. Older reports still use the old labels.
const legacyGroup=v=>/^\s*101(?!\d)/.test(String(v))?'Group A':/^\s*105/i.test(String(v))?'Group B':'';
// The Applicant group filter offers only Group A and Group B; old 101/105 names count as their new group.
function abGroup(v){const s=String(v||'').trim();return /^group a$/i.test(s)?'Group A':/^group b$/i.test(s)?'Group B':legacyGroup(s);}
const INFO_SVG='<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.15" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8" cy="4.8" r="1.15" fill="currentColor"/><rect x="7.1" y="7" width="1.8" height="5.3" rx=".9" fill="currentColor"/></svg>';
document.addEventListener('click',e=>{const b=e.target.closest('.legacy-i');if(!b)return;const n=b.closest('.rx-fact')?.querySelector('.legacy-slide');if(!n)return;const open=n.classList.toggle('open');n.setAttribute('aria-hidden',String(!open));b.setAttribute('aria-expanded',String(open));});
const RECEIPT_LABELS={applicantGroup:'Applicant group',citizenship:'Citizenship',province:'Province / state',residenceCountry:'Country of residence',ouacCode:'OUAC code',grade11Average:'Grade 11 final',grade12MidtermAverage:'Grade 12 midterm',grade12PredictedAverage:'Grade 12 predicted',grade12FinalAverage:'Grade 12 final',grade12Average:'Grade 12 average',coreAverage:'Core average',scholarship:'Scholarship / aid'};
const rxDate=t=>{const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(t||'').trim());return m?new Date(Date.UTC(+m[3],m[1]-1,+m[2])):null;};
const rxIso=t=>t?new Date(t+'T00:00:00Z'):null;
const rxShort=d=>new Intl.DateTimeFormat('en-CA',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(d);
const rxPct=v=>v===null||v===undefined?'':(Math.round(v*100)/100)+'%';
let receiptId=null,receiptScope='year';
function receiptOrder(){try{return sortedRows(lastRows,filters.sort).map(x=>x.id);}catch{return [];}}
function receiptTimeline(r,s,d){
  const steps=[['Applied',rxDate(d.applicationDate)],['Decision',rxIso(r.decisionDate)],['Reported',rxDate(s.submissionTimestamp)||rxIso(s.reportDate)]];
  const shown=steps.filter(x=>x[1]);
  if(!shown.length)return '';
  let out='',prev=null;
  for(const [label,when] of steps){
    if(!when){if(label==='Decision')out+=`<li class="rx-step muted"><span>Decision</span><strong>${esc(decision(r))}</strong></li>`;continue;}
    if(prev){const gap=Math.round((when-prev)/864e5);out+=`<li class="rx-gap" aria-hidden="true"><span>${gap>=0?gap+(gap===1?' day':' days'):'date order unclear'}</span></li>`;}
    out+=`<li class="rx-step"><span>${label}</span><strong>${rxShort(when)}</strong></li>`;prev=when;
  }
  return `<ol class="rx-timeline" aria-label="Application timeline">${out}</ol>`;
}
function receiptCompare(r){
  const key=x=>String(x.submittedProgram||'').trim().toLowerCase(),same=r.isSourceCollection?x=>x.university===r.university&&key(x)===key(r):x=>x.program===r.program;
  const pool=reports.filter(x=>same(x)&&x.average!==null&&x.average!==undefined&&(receiptScope==='all'||x.year===r.year));
  const scopeLabel=receiptScope==='all'?'all years':'Fall '+r.year;
  const toggle=`<div class="rx-scope" role="group" aria-label="Comparison range"><button data-scope="year" aria-pressed="${receiptScope==='year'}">Fall ${r.year}</button><button data-scope="all" aria-pressed="${receiptScope==='all'}">All years</button></div>`;
  if(pool.length<2)return `<section class="rx-section"><div class="rx-head"><h3>Compared with others</h3>${toggle}</div><p class="rx-empty">Not enough reports with a numeric average for this program in ${scopeLabel} to compare yet.</p></section>`;
  const vals=pool.map(x=>x.average),lo=Math.max(0,Math.floor(Math.min(...vals)/5)*5),hi=Math.min(100,Math.max(lo+5,Math.ceil(Math.max(...vals)/5)*5)),span=hi-lo||1;
  const cols=new Map();let maxStack=1;
  const dots=pool.slice().sort((a,b)=>a.average-b.average).map(x=>{const pos=(x.average-lo)/span,col=Math.round(pos*70),k=cols.get(col)||0;cols.set(col,k+1);maxStack=Math.max(maxStack,k+1);return {x,pos,k};});
  const stack=Math.min(maxStack,10),h=24+stack*11;
  const html=dots.map(({x,pos,k})=>`<button class="rx-dot ${esc(x.outcome)}${x.id===r.id?' me':''}" style="left:${(pos*100).toFixed(2)}%;bottom:${8+Math.min(k,stack-1)*11}px" data-receipt="${esc(x.id)}" title="${esc(x.averageLabel)}${x.average!==null&&!String(x.averageLabel).includes('%')?'%':''} · ${esc(x.outcome)} · Fall ${x.year}" aria-label="${esc(x.averageLabel)} percent, ${esc(x.outcome)}, Fall ${x.year}${x.id===r.id?' (this report)':''}"></button>`).join('');
  const offers=pool.filter(x=>x.outcome==='Offer').map(x=>x.average).sort((a,b)=>a-b);
  let line=`${fmt(pool.length)} reports with a numeric average for this ${r.isSourceCollection?'submitted program name':'program'} (${scopeLabel}).`;
  if(offers.length>=3){const mid=offers.length%2?offers[(offers.length-1)/2]:(offers[offers.length/2-1]+offers[offers.length/2])/2;line+=` Median reported offer: <strong>${rxPct(mid)}</strong>.`;
    if(r.average!==null&&r.average!==undefined){const below=offers.filter(v=>v<r.average).length;line+=` This average is higher than <strong>${Math.round(below/offers.length*100)}%</strong> of ${fmt(offers.length)} reported offers.`;}}
  return `<section class="rx-section"><div class="rx-head"><h3>Compared with others</h3>${toggle}</div><div class="rx-strip" style="height:${h}px">${html}</div><div class="rx-axis"><span>${lo}%</span><span>${Math.round((lo+hi)/2)}%</span><span>${hi}%</span></div><p class="rx-note">${line} <span class="rx-hint">Select a dot to open that receipt.</span></p></section>`;
}
function receiptNote(title,text){
  const t=String(text||'').trim();if(!t||/^(none|n\/?a|nope|no|-+|\.|nothing|null)\.?$/i.test(t))return '';
  const long=t.length>220;
  return `<div class="rx-note-card${long?' clamp':''}"><span class="rx-label">${esc(title)}</span><p>${esc(t)}</p>${long?'<button class="rx-more" data-more>Show more</button>':''}</div>`;
}
function evidence(id,b){if(b)gc('receipt-open','Open a receipt',true);
  const r=rmap.get(id);if(!r)return;
  const dlg=$('#evidence-dialog'),wasOpen=dlg.open;
  if(!wasOpen)trigger=b||document.activeElement;
  receiptId=id;
  const p=pmap.get(r.program)||{},s=reportSources[r.source]||{},d=s.applicationDetails||{};
  const order=receiptOrder(),idx=order.indexOf(id);
  const nav=idx>=0&&order.length>1?`<div class="rx-nav"><button data-nav="-1" aria-label="Previous receipt" ${idx===0?'disabled':''}>‹</button><span>${fmt(idx+1)} of ${fmt(order.length)}</span><button data-nav="1" aria-label="Next receipt" ${idx===order.length-1?'disabled':''}>›</button></div>`:'';
  const avg=r.average!==null&&r.average!==undefined?esc(r.averageLabel)+(String(r.averageLabel).includes('%')?'':'%'):esc(r.averageLabel||'Unstated');
  const facts=[],unstated=[];
  for(const [k,v] of Object.entries(d)){if(k==='applicationDate'||k==='supplementalApplication')continue;const label=RECEIPT_LABELS[k]||k;String(v).trim()?facts.push([label,v]):unstated.push(label);}
  for(const [label,v] of [['Study option',r.studyMode],['Home university',r.homeInstitution]])(!v||v==='Unstated')?unstated.push(label.toLowerCase()):facts.push([label,v]);
  const factHtml=facts.map(([k,v])=>{const g=k==='Applicant group'&&legacyGroup(v);return `<div class="rx-fact${String(v).length>28?' wide':''}"><span>${esc(k)}</span><strong>${esc(v)}${g?`<button type="button" class="legacy-i" aria-expanded="false" aria-label="What does ${esc(v)} mean?">${INFO_SVG}</button>`:''}</strong>${g?`<div class="legacy-slide" aria-hidden="true"><div><small class="legacy-note">Legacy OUAC name, now ${g}.</small></div></div>`:''}</div>`;}).join('');
  const verified=p.verification==='Official catalog match'&&r.programVerified!==false;
  const flags=r.reviewFlags||[];
  const pills=`<span class="rx-pill ${verified?'ok':'warn'}">${verified?'✓ Official program name confirmed':'⚑ Program name not matched to an official catalog'}</span>`+(flags.filter(f=>!/official catalog/i.test(f)).map(f=>`<span class="rx-pill warn">⚑ ${esc(f)}</span>`).join('')||`<span class="rx-pill ok">✓ No other review flags</span>`);
  const supp=String(s.supplementalContext||'').replace(/^Supplemental application:\s*/i,'');
  const notes=receiptNote('Applicant comments',s.applicantComments)+receiptNote('Supplemental application',d.supplementalApplication)+receiptNote('Supplemental highlights',supp)+(r.sourceType==='Reddit'?receiptNote('Reddit snapshot',s.snapshot||s.evidence):'');
  const raw=[['Submitted program',s.rawProgram||p.name],['Submitted decision',s.rawOutcome||r.outcome],['Submitted average',s.rawAverage],['Sheet submission / post',s.submissionTimestamp||date(s.reportDate)]].filter(x=>x[1]&&String(x[1]).trim());
  $('#evidence-content').innerHTML=`
  <header class="rx-top">
    <div class="dialog-eyebrow"><span class="badge">SELF-REPORTED</span><span>Fall ${r.year} · ${esc(r.sourceType)}</span></div><div class="rx-topright">${r.isSourceCollection?'':favBtn(r.program)}${nav}</div>
  </header>
  <div class="rx-hero">
    <div class="rx-title"><h2 id="evidence-title">${esc(r.isSourceCollection?(r.submittedProgram||s.rawProgram||r.programName):r.programName)}</h2><p>${esc(r.university)}${r.isSourceCollection?' · <span class="rx-muted">not assigned to a single official program</span>':''}</p></div>
    <div class="rx-score ${esc(r.outcome)}"><span class="rx-avg">${avg}</span>${badge(r)}</div>
  </div>
  ${receiptTimeline(r,s,d)}
  ${factHtml?`<div class="rx-facts">${factHtml}</div>`:''}
  ${unstated.length?`<p class="rx-unstated">Not stated: ${esc(unstated.join(', '))}</p>`:''}
  <div class="rx-pills">${pills}</div>
  ${notes?`<section class="rx-section"><h3>In their words</h3><div class="rx-notes">${notes}</div></section>`:r.sourceType==='Spreadsheet'?`<p class="rx-unstated">${s.contextChecked?'No applicant comment supplied in the source row.':'Applicant comments not yet available for this source.'}</p>`:''}
  ${receiptCompare(r)}
  <p class="rx-disclaimer">Self-reported by an anonymous applicant and not verified. Treat it as one data point, not proof.</p>
  <div class="rx-actions">${s.url?link(s.url,'Open source row / post','evidence-source'):''}${p.url?link(p.url,'Program page','rx-secondary'):''}<button class="rx-secondary" data-copy-receipt>Copy link to this receipt</button><a class="rx-flag" href="${esc(flagUrl(r))}" target="_blank" rel="noopener noreferrer">⚑ Flag this report</a></div>
  <details class="rx-source"><summary>About this source</summary>
    ${raw.length?`<dl>${raw.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}
    <p>${esc(s.evidence)}</p><p class="evidence-caveat">${esc(s.note)}</p>
    <p class="fine">${esc(s.access)}. Catalog matching confirms program existence, not this applicant’s outcome. Possible cross-source overlap remains.</p>
  </details>`;
  if(!wasOpen){dlg.showModal();$('#close-dialog').focus();}
  writeUrl();
}
function receiptGo(step){const order=receiptOrder(),i=order.indexOf(receiptId),next=order[i+step];if(i>=0&&next){evidence(next);$(`#evidence-content [data-nav="${step}"]`)?.focus();}}
$('#evidence-content').addEventListener('click',e=>{
  const nav=e.target.closest('[data-nav]');if(nav){receiptGo(Number(nav.dataset.nav));return;}
  const dot=e.target.closest('[data-receipt]');if(dot){const id=dot.dataset.receipt;if(id!==receiptId){evidence(id);$('#evidence-content').scrollIntoView?.();$('#evidence-dialog').scrollTop=0;}return;}
  const sc=e.target.closest('[data-scope]');if(sc){receiptScope=sc.dataset.scope;evidence(receiptId);$(`#evidence-content [data-scope="${receiptScope}"]`)?.focus();return;}
  if(e.target.closest('[data-copy-receipt]')){copyText(urlFor(filters,receiptId),'Link to this receipt copied');return;}
  const more=e.target.closest('[data-more]');if(more){const card=more.closest('.rx-note-card');const open=card.classList.toggle('open');more.textContent=open?'Show less':'Show more';}
});
$('#evidence-dialog').addEventListener('keydown',e=>{if(e.target?.matches?.('input,select,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();receiptGo(1);}else if(e.key==='ArrowLeft'){e.preventDefault();receiptGo(-1);}});
function reset(){filters=baseFilters();$('#program-search').value='';sync();picker();render();}
function notify(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,4000);}
for(const k of ['university','year','sourceType','studyMode','month','outcome','sort','applicantGroup'])$('#'+k).addEventListener('change',e=>{filters[k]=e.target.value;if(k==='university'){filters.programs=[];picker();}render();});
for(const k of ['province','citizenship'])$('#'+k).addEventListener('change',()=>{filters[k]=[...$('#'+k).querySelectorAll('input:checked')].map(i=>i.value);render();});
$('#program-search').addEventListener('input',picker);$('#clear-programs').addEventListener('click',()=>{filters.programs=[];picker();render();});$('#query').addEventListener('input',e=>{filters.query=e.target.value.trim();render();});$('#unquantified').addEventListener('change',e=>{filters.includeUnquantified=e.target.checked;render();});for(const k of ['minimum','maximum'])$('#'+k).addEventListener('input',()=>{const a=Number($('#minimum').value),b=Number($('#maximum').value),bad=$('#minimum').value===''||$('#maximum').value===''||a<0||b>100||a>b;$('#range-error').hidden=!bad;if(!bad){filters.minimum=a;filters.maximum=b;render();}});
$('#reset').addEventListener('click',reset);$('#empty-reset').addEventListener('click',reset);$('#catalog-query').addEventListener('input',()=>{catalogLimit=30;catalog();});$('#catalog-more').addEventListener('click',()=>{catalogLimit+=30;catalog();});
$('#close-dialog').addEventListener('click',()=>$('#evidence-dialog').close());$('#evidence-dialog').addEventListener('close',()=>trigger?.isConnected&&trigger.focus());$('#evidence-dialog').addEventListener('click',e=>{if(e.target===$('#evidence-dialog')){const box=e.target.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)e.target.close();}});
$('#export').addEventListener('click',()=>{const rows=lastRows.map(r=>({...r,sourceUrl:reportSources[r.source].url,applicantComments:reportSources[r.source].applicantComments||'',sourceSnapshot:reportSources[r.source].snapshot||'',applicationDetails:reportSources[r.source].applicationDetails||{},submissionTimestamp:reportSources[r.source].submissionTimestamp||'',supplementalContext:reportSources[r.source].supplementalContext||''}));if(!rows.length)return;const u=URL.createObjectURL(new Blob(['\ufeff'+toCsv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='canada-offer-atlas-'+filters.year+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);notify('Exported '+fmt(rows.length)+' sourced outcomes.');});
for(const box of ['#program-options','#expanded-options'])$(box).addEventListener('change',e=>{const id=e.target.dataset.program;if(!id)return;filters.programs=e.target.checked?[...filters.programs,id]:filters.programs.filter(x=>x!==id);picker();render();});
 document.addEventListener('change',e=>{const id=e.target.dataset.programMode;if(id){cardModes.set(id,e.target.value);catalog();}});
 document.addEventListener('click',e=>{const v=e.target.closest('[data-view]');if(v){e.preventDefault();setView(v.dataset.view,true);document.querySelector('.view:not([hidden])')?.scrollIntoView({behavior:'auto',block:'start'});return;}const r=e.target.closest('[data-record]');if(r){evidence(r.dataset.record,r);return;}const ip=e.target.closest('[data-inspect-program]');if(ip){inspectProgram(ip.dataset.inspectProgram,ip.dataset.lo,ip.dataset.hi);return;}const pg=e.target.closest('[data-page]');if(pg&&!pg.disabled){page+=pg.dataset.page==='next'?1:-1;table();return;}const m=e.target.closest('[data-month]');if(m){filters.month=filters.month===m.dataset.month?'All':m.dataset.month;sync();render();return;}const o=e.target.closest('[data-outcome]');if(o){filters.outcome=filters.outcome===o.dataset.outcome?'All':o.dataset.outcome;sync();render();return;}const rmv=e.target.closest('[data-remove-program]');if(rmv){const id=rmv.dataset.removeProgram;const shown=[...document.querySelectorAll('#average-chart [data-remove-program]')].map(b=>b.dataset.removeProgram);filters.programs=(filters.programs.length?filters.programs:shown).filter(x=>x!==id);picker();render();return;}const fc=e.target.closest('[data-fav-chart]');if(fc){if(favs.some(id=>!pmap.has(id))&&!ALLY()){fc.disabled=true;fc.textContent='Loading earlier years…';requestArchive({setAllYears:true}).then(()=>{if(ALLY())document.querySelector('[data-fav-chart]')?.click();});return;}filters.programs=favs.filter(id=>pmap.has(id));filters.studyMode='Both';filters.university='All';filters.year='All';setView('explorer');$('#workspace').scrollIntoView({behavior:'auto'});sync();picker();render();return;}const p=e.target.closest('[data-only-program]');if(p&&!pmap.has(p.dataset.onlyProgram)&&!ALLY()){const id=p.dataset.onlyProgram;requestArchive({setAllYears:true}).then(()=>{if(ALLY())document.querySelector(`[data-only-program="${CSS.escape(id)}"]`)?.click();});return;}if(p){filters.programs=[p.dataset.onlyProgram];if(p.dataset.explore){filters.studyMode=p.dataset.studyMode||'Both';filters.university='All';filters.year='All';setView('explorer');$('#workspace').scrollIntoView({behavior:'auto'});}sync();picker();render();}});
$('#expand-picker').onclick=()=>{$('#expanded-search').value=$('#program-search').value;picker();$('#program-dialog').showModal();};
$('#close-picker').onclick=()=>$('#program-dialog').close();$('#expanded-search').oninput=e=>{$('#program-search').value=e.target.value;picker();};
$('#picker-columns').onchange=e=>$('#expanded-options').style.setProperty('--picker-columns',e.target.value);
$('#expanded-clear').onclick=()=>{filters.programs=[];picker();render();};$('#close-dots').onclick=()=>$('#dot-dialog').close();
function zoom(a,b){plotMin=a;plotMax=b;$('#plot-min').value=a;$('#plot-max').value=b;averages(lastRows);}
$('#plot-full').onclick=()=>zoom(0,100);$('#plot-focus').onclick=()=>zoom(80,100);
for(const id of ['plot-min','plot-max'])$('#'+id).onchange=()=>{const a=+$('#plot-min').value,b=+$('#plot-max').value;if(a>=0&&b<=100&&a<b)zoom(a,b);};
$('#plot-expand').onclick=()=>{plotExpanded=!plotExpanded;$('#average-panel').classList.toggle('plot-expanded',plotExpanded);$('#plot-expand').textContent=plotExpanded?'Exit expanded view':'Expand chart';};
// ---- Shared helpers for links, archive loading, freshness, filters, credits ----
const FORM_URL='https://docs.google.com/forms/d/e/1FAIpQLSduOQcWoG-Hk8s-pn-TyM8CyDvxe8otqYOklNhDJChptaRRxg/viewform';
const ISSUES_URL='https://github.com/offeratlas/offeratlas.github.io/issues/new';
const URLKEYS={university:'u',year:'y',sourceType:'src',studyMode:'mode',month:'m',outcome:'o',minimum:'min',maximum:'max',query:'q',sort:'sort',applicantGroup:'grp',province:'prov',citizenship:'cit'};
const PREF_KEY='offeratlas.loadAllYears';
const ALLY=()=>loadState.archiveLoaded&&loadState.includeArchive;
const prefGet=()=>{try{return localStorage.getItem(PREF_KEY);}catch{return null;}};
const prefSet=v=>{try{v?localStorage.setItem(PREF_KEY,v):localStorage.removeItem(PREF_KEY);}catch{}};
function baseFilters(){return {...defaultFilters(),year:ALLY()?'All':String(archiveInfo.currentYear||2027)};}
function readUrl(){const q=new URLSearchParams(location.search),f={};let any=false;for(const [k,key] of Object.entries(URLKEYS))if(q.has(key)){any=true;const v=q.get(key);f[k]=(k==='minimum'||k==='maximum')?Number(v):(k==='province'||k==='citizenship')?[...new Set(asList(v).map(k==='province'?provinceGroup:citizenGroup).filter(Boolean))]:v;}if(q.has('p')){any=true;f.programs=q.get('p').split(',').filter(Boolean);}if(q.get('nq')==='1'){any=true;f.includeUnquantified=false;}if(any&&!('year' in f))f.year='All';return {filters:any?f:null,receipt:q.get('r')};}
function urlFor(f,receipt){const d=defaultFilters(),q=new URLSearchParams();for(const [k,key] of Object.entries(URLKEYS))if(f[k]!==undefined&&String(f[k])!==String(d[k])&&!(k==='query'&&!f[k]))q.set(key,f[k]);if(f.year&&(f.year!==d.year||ALLY()))q.set('y',f.year);if(f.programs?.length)q.set('p',f.programs.join(','));if(f.includeUnquantified===false)q.set('nq','1');if(receipt)q.set('r',receipt);let s=q.toString();if(s==='y='+(archiveInfo.currentYear||2027)&&!ALLY())s='';return location.origin+location.pathname+(s?'?'+s:'')+(location.hash||'');}
let lastRunAt=null,lastRunAsked=false;const lastRunHtml=()=>{if(!lastRunAt)return '';const d=new Date(lastRunAt);if(isNaN(d))return '';const tz='America/Toronto',day=new Intl.DateTimeFormat('en-US',{timeZone:tz,month:'short',day:'numeric',year:'numeric'}).format(d),time=new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}).format(d);return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>Last updated</span><span class="lr-sep" aria-hidden="true">·</span><b>${esc(day)}</b><span class="lr-sep" aria-hidden="true">·</span><b>${esc(time)} ET</b>`;};function loadLastRun(){if(lastRunAsked)return;lastRunAsked=true;fetch('data/last-run.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.checkedAt)return;lastRunAt=j.checkedAt;const el=document.getElementById('last-run');if(el){el.innerHTML=lastRunHtml();el.hidden=!el.innerHTML;}}).catch(()=>{});}
const PICKS_KEY='offeratlas.explorerPicks';let picksReady=false;const savePicks=()=>{if(!picksReady)return;try{filters.programs?.length?localStorage.setItem(PICKS_KEY,JSON.stringify(filters.programs)):localStorage.removeItem(PICKS_KEY);}catch{}};const rawPicks=()=>{try{const v=JSON.parse(localStorage.getItem(PICKS_KEY)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[];}catch{return [];}};const savedPicks=()=>{const ok=new Set(catalogPrograms.map(p=>p.id));return rawPicks().filter(id=>ok.has(id));};
let urlTimer;function writeUrl(){clearTimeout(urlTimer);urlTimer=setTimeout(()=>{savePicks();const open=$('#evidence-dialog').open?receiptId:null;const u=urlFor(filters,open);if(u!==location.href)history.replaceState(null,'',u);},150);}
async function copyText(text,msg){try{await navigator.clipboard.writeText(text);}catch{const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();try{document.execCommand('copy');}catch{}t.remove();}notify(msg||'Link copied');}
// Archive (earlier years)
function banner(state){const el=$('#data-banner');if(!el)return;const n=fmt(archiveInfo.reports||0),yrs=archiveInfo.years||[],range=yrs.length?`${yrs[0]}–${yrs[yrs.length-1]}`:'earlier years',mb=((archiveInfo.gzipBytes||0)/1048576).toFixed(1);
 if(state==='hidden'||ALLY()){el.hidden=true;return;}el.hidden=false;
 el.innerHTML=state==='loading'?`<span class="db-spin" aria-hidden="true"></span><p><strong>Loading Fall ${range} reports…</strong> ${n} more reports are on the way.</p>`
 :state==='error'?`<p><strong>Older years couldn’t load.</strong> Check your connection and try again.</p><div class="db-actions"><button class="db-primary" data-archive="load">Try again</button></div>`
 :state==='collapsed'?`<p>Showing <strong>Fall ${archiveInfo.currentYear} only</strong>. </p><div class="db-actions"><button class="db-link" data-archive="load">Load all years (${range}) →</button></div>`
 :`<p><strong>Showing Fall ${archiveInfo.currentYear} first</strong> so the site opens fast. Also load every earlier year (${range})? That adds ${n} reports, about ${mb} MB.</p><div class="db-actions"><button class="db-primary" data-archive="load">Load all years</button><button class="db-ghost" data-archive="skip">Just ${archiveInfo.currentYear} for now</button><label class="db-remember"><input type="checkbox" id="db-remember"> Always load all years on this device</label></div>`;}
async function requestArchive({setAllYears=false,quiet=false}={}){if(ALLY()){syncYearsToggle();return true;}const wasLoaded=loadState.archiveLoaded;if(!wasLoaded)banner('loading');syncYearsToggle('loading');const ok=await loadArchive();if(!ok){banner('error');syncYearsToggle();return false;}if(setAllYears)filters.year='All';all();banner('hidden');syncYearsToggle();if(!quiet)notify(`Showing all years · ${fmt(reports.length)} reports`);return true;}
function useCurrentOnly(){loadState.includeArchive=false;filters.year=String(archiveInfo.currentYear||2027);all();banner('hidden');syncYearsToggle();notify(`Showing Fall ${archiveInfo.currentYear||2027} only · ${fmt(reports.length)} reports`);}
function syncYearsToggle(state){const all=ALLY();for(const b of document.querySelectorAll('[data-years]')){const on=b.dataset.years==='all'?all:!all;b.setAttribute('aria-pressed',String(on));}const w=$('#years-toggle');if(w)w.classList.toggle('loading',state==='loading');}
document.addEventListener('click',e=>{const y=e.target.closest('[data-years]');if(y){if(y.dataset.years==='all'){prefSet('always');requestArchive({setAllYears:true});}else{prefSet('cur');useCurrentOnly();}return;}const b=e.target.closest('[data-archive]');if(!b)return;if(b.dataset.archive==='load'){if($('#db-remember')?.checked)prefSet('always');requestArchive({setAllYears:true});}else{prefSet('cur');banner('hidden');syncYearsToggle();}});
// Freshness strip and "New this week"
const subTime=r=>{const s=reportSources[r.source]||{};const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})/.exec(String(s.submissionTimestamp||''));return m?Date.UTC(+m[3],m[1]-1,+m[2],+m[4]+5,+m[5]):(s.reportDate?Date.parse(s.reportDate+'T12:00:00Z'):0);};
const torDay=ms=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms));return Date.parse(p+'T00:00:00Z');};
const ago=t=>{const d=Math.round((torDay(Date.now())-torDay(t))/864e5);return d<=0?'today':d===1?'yesterday':d+' days ago';};
function fresh(){const el=$('#fresh-list');if(!el)return;const cur=reports.filter(r=>r.year===(archiveInfo.currentYear||2027)).map(r=>[r,subTime(r)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);const week=cur.filter(x=>Date.now()-x[1]<7*864e5);
 const upd=runtimeStatus.lastUpdated?new Intl.DateTimeFormat('en-CA',{month:'short',day:'numeric',timeZone:'America/Toronto'}).format(new Date(runtimeStatus.lastUpdated)):null;
 lrWeek=week;$('#fresh-meta').innerHTML=`<span class="live-dot" aria-hidden="true"></span> <span>Updated hourly, 7 AM – midnight ET ·</span><span class="fm-count"><strong>${fmt(week.length)}</strong> new report${week.length===1?'':'s'} in the past 7 days</span>`+`<span class="lr-break" aria-hidden="true"></span><span class="last-run" id="last-run"${lastRunHtml()?'':' hidden'}>${lastRunHtml()}</span>`;loadLastRun();
 const items=cur.slice(0,20);if(!items.length){el.innerHTML='<p class="fine">No new reports yet this cycle.</p>';return;}
 const sym=o=>o==='Offer'?'▲':o==='Rejected'?'▼':'◆';
 const avgTxt=r=>r.average!==null&&r.average!==undefined?esc(r.averageLabel)+(String(r.averageLabel).includes('%')?'':'%'):esc(String(r.averageLabel||'—').slice(0,16));
 const item=([r,t],dup)=>`<button class="tk-item ${esc(r.outcome)}" data-record="${esc(r.id)}"${dup?' tabindex="-1" aria-hidden="true"':''}><span class="tk-sym" aria-hidden="true">${sym(r.outcome)}</span><span class="tk-prog">${esc(r.isSourceCollection?(r.submittedProgram||r.programName):r.programName)}</span><span class="tk-uni">${esc(r.university)}</span><span class="tk-avg">${avgTxt(r)}</span><span class="tk-out">${r.outcome==='Alternate'?'ALT OFFER':esc(r.outcome.toUpperCase())}</span><span class="tk-when">${ago(t)}</span></button>`;
 const run=items.map(x=>item(x,false)).join(''),dup=items.map(x=>item(x,true)).join('');
 el.innerHTML=`<div class="ticker" role="region" aria-label="Latest reports ticker"><div class="tk-track" style="--tk-dur:${Math.max(60,items.length*9)}s"><div class="tk-run">${run}</div><div class="tk-run" aria-hidden="true">${dup}</div></div></div><div class="tk-bar">${lrAllBtn(week.length)}<button class="tk-toggle" id="tk-toggle" aria-pressed="false">Pause ❚❚</button></div><div class="lr-inline" id="lr-inline" hidden></div>`;
 const box=el.querySelector('.ticker'),tg=$('#tk-toggle');tg.onclick=()=>{const p=box.classList.toggle('paused');tg.setAttribute('aria-pressed',String(p));tg.textContent=p?'Play ▶':'Pause ❚❚';};}
// ---- "See all" for the Latest reports ticker: every report from the past 7 days at once ----
function lrAllBtn(n){const c=fmt(n);return `<button type="button" class="lr-all" data-lr-all aria-expanded="false" aria-controls="lr-inline" aria-label="Browse all ${c} reports from the past 7 days"><span aria-hidden="true">☰</span> Browse all ${c}</button>`;}
let lrState={q:'',out:'all',shown:40},lrWeek=[];
const lrOutTag=o=>o==='Offer'?'offer':o==='Rejected'?'rejected':o==='Deferred'?'deferred':o==='Waitlisted'?'waitlisted':'other';
function lrRows(){const q=lrState.q;return lrWeek.filter(([r])=>(lrState.out==='all'||lrOutTag(r.outcome)===lrState.out)&&(!q||[wkName(r),r.university].join(' ').toLowerCase().includes(q)));}
function lrCard([r,t]){const avg=r.average!==null&&r.average!==undefined?esc(r.averageLabel)+(String(r.averageLabel).includes('%')?'':'%'):esc(String(r.averageLabel||'—').slice(0,16));
 return `<button type="button" class="lr-card o-${lrOutTag(r.outcome)}" data-record="${esc(r.id)}"><span class="lr-out">${r.outcome==='Alternate'?'Alt offer':esc(r.outcome)}</span><span class="lr-prog">${esc(wkName(r))}</span><span class="lr-uni">${esc(r.university)}</span><span class="lr-foot"><b>${avg}</b><span>${ago(t)}</span></span></button>`;}
function lrList(){const all=lrRows(),cnt=k=>lrWeek.filter(([r])=>k==='all'||lrOutTag(r.outcome)===k).length;
 const chips=[['all','All'],['offer','Offers'],['rejected','Rejections'],['deferred','Deferrals'],['waitlisted','Waitlists']].filter(([k])=>k==='all'||cnt(k)).map(([k,l])=>`<button type="button" class="lr-chip${lrState.out===k?' on':''}" data-lr-out="${k}">${l} <small>${fmt(cnt(k))}</small></button>`).join('');
 const more=all.length>lrState.shown?`<button type="button" class="lr-more" data-lr-more>Show ${fmt(Math.min(60,all.length-lrState.shown))} more · ${fmt(all.length-lrState.shown)} left</button>`:'';
 return `<div class="lr-tools"><input type="search" id="lr-q" class="lr-q" placeholder="Search program or school…" value="${esc(lrState.q)}" aria-label="Search the latest reports"><div class="lr-chips">${chips}</div></div>`+
  (all.length?`<div class="lr-grid">${all.slice(0,lrState.shown).map(lrCard).join('')}</div>${more}`:'<p class="fine">No reports match.</p>');}
function lrHead(){return `<div class="lr-head"><div><h3>All latest reports</h3><p class="hc-sub">${wkRange()}</p></div><button type="button" class="dialog-close" data-lr-close aria-label="Close">×</button></div>`;}
function lrOpen(){lrState={q:'',out:'all',shown:40};const el=$('#lr-inline');if(!el)return;el.hidden=false;el.innerHTML=lrHead()+lrList();$('[data-lr-all]')?.setAttribute('aria-expanded','true');}
function lrRefresh(){const host=$('#lr-inline');if(!host||host.hidden)return;const keep=document.activeElement?.id==='lr-q';host.innerHTML=lrHead()+lrList();if(keep){const q=$('#lr-q');q.focus();q.setSelectionRange(q.value.length,q.value.length);}}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 if(t.closest('[data-lr-all]')){const el=$('#lr-inline');if(el&&!el.hidden){el.hidden=true;t.closest('[data-lr-all]').setAttribute('aria-expanded','false');return;}lrOpen();return;}
 const o=t.closest('[data-lr-out]');if(o){lrState.out=o.dataset.lrOut;lrState.shown=40;lrRefresh();return;}
 if(t.closest('[data-lr-more]')){lrState.shown+=60;lrRefresh();return;}
 if(t.closest('[data-lr-close]')){const el=$('#lr-inline');if(el&&!el.hidden){el.hidden=true;$('[data-lr-all]')?.setAttribute('aria-expanded','false');$('#fresh-title')?.scrollIntoView({block:'start'});}}});
document.addEventListener('input',e=>{if(e.target.id==='lr-q'){lrState.q=e.target.value.trim().toLowerCase();lrState.shown=40;lrRefresh();}});
// Filter panel extras: average slider, presets, "More filters" count
const PRESETS=[['All',0,100],['95+',95,100],['90–95',90,95],['85–90',85,90],['80–85',80,85],['<80',0,80]];
function setRange(a,b){$('#minimum').value=a;$('#maximum').value=b;$('#minimum').dispatchEvent(new Event('input',{bubbles:true}));}
function syncExtras(){const lo=$('#avg-lo'),hi=$('#avg-hi');if(!lo)return;lo.value=filters.minimum;hi.value=filters.maximum;const a=(filters.minimum/100*100),b=(filters.maximum/100*100);$('#avg-track-fill').style.cssText=`left:${a}%;right:${100-b}%`;$('#avg-readout').textContent=filters.minimum===0&&filters.maximum===100?'Any average':`${filters.minimum}% – ${filters.maximum}%`;for(const btn of document.querySelectorAll('[data-avg]')){const [x,y]=btn.dataset.avg.split('-').map(Number);btn.setAttribute('aria-pressed',String(x===filters.minimum&&y===filters.maximum));}
 const d=defaultFilters(),n=['sourceType','studyMode','month','outcome','applicantGroup','province','citizenship','includeUnquantified'].filter(k=>String(filters[k])!==String(d[k])).length;const c=$('#more-count');c.textContent=n;c.hidden=!n;}
function filterSummary(){const el=$('#filter-summary');if(!el)return;const d=defaultFilters(),parts=[filters.year==='All'?'All years':'Fall '+filters.year,filters.university==='All'?'All schools':filters.university];if(filters.programs.length)parts.push(filters.programs.length+' program'+(filters.programs.length>1?'s':''));if(filters.minimum!==0||filters.maximum!==100)parts.push(filters.minimum+'–'+filters.maximum+'%');const more=['sourceType','studyMode','month','outcome','applicantGroup','province','citizenship','includeUnquantified'].filter(k=>String(filters[k])!==String(d[k])).length;if(more)parts.push('+'+more+' more');el.textContent=parts.join(' · ')+' · '+fmt(lastRows.length)+' reports';}
function afterRender(){document.dispatchEvent(new Event('oa:rendered'));syncExtras();writeUrl();filterSummary();const y=filters.year,cy=String(archiveInfo.currentYear||2027);if(loadState.coreLoaded&&!ALLY()&&y!==cy)requestArchive({quiet:false});}
// Credits
function credits(){const el=$('#credits-list');if(!el)return;const seen=new Map();for(const d of datasets){if(!seen.has(d.spreadsheetId))seen.set(d.spreadsheetId,{title:d.title,url:d.url.split('#')[0],years:[]});seen.get(d.spreadsheetId).years.push(d.year);}
 const reddit=(refreshAudit.reddit?.sources||['https://www.reddit.com/r/OntarioGrade12s/','https://www.reddit.com/r/uwaterloo/']);
 el.innerHTML=[...seen.values()].map(s=>`<li>${link(s.url,s.title)}<span class="credit-meta">Entry ${[...new Set(s.years)].sort().join(', ')} · public, applicant-submitted Google Sheet</span></li>`).join('')+reddit.map(u=>`<li>${link(u,'r/'+u.replace(/\/+$/,'').split('/').pop())}<span class="credit-meta">Public Reddit posts, summarized with links to each post</span></li>`).join('');}

// ---- Compare-my-average, offer tracker, share images, flagging, theme ----
const CUR=()=>archiveInfo.currentYear||2027;
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch{return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}};
const todayISO=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto'}).format(new Date());
const pname=p=>p?(p.displayName||p.name):'';
function byProgram(){const m=new Map();for(const r of reports){if(r.isSourceCollection)continue;if(!m.has(r.program))m.set(r.program,[]);m.get(r.program).push(r);}return m;}
let progIndex=null;const progReports=()=>progIndex||(progIndex=byProgram());
// Favourites ----------------------------------------------------------------
// ★ a program anywhere on the site. Saved in this browser (localStorage), so it stays after a refresh or in a new tab.
const FAV_KEY='offeratlas.favs';
let favs=(()=>{const v=store.get(FAV_KEY,[]);return Array.isArray(v)?v.filter(x=>typeof x==='string'):[];})();
const isFav=id=>favs.includes(id);
const favBtn=id=>id&&!String(id).startsWith('SOURCE_')?`<button type="button" class="star-btn" data-fav="${esc(id)}" aria-pressed="${isFav(id)}" title="${isFav(id)?'Remove from favourites':'Add to favourites'}" aria-label="${isFav(id)?'Remove from favourites':'Add to favourites'}">${isFav(id)?'★':'☆'}</button>`:'';
function toggleFav(id){favs=isFav(id)?favs.filter(x=>x!==id):[...favs,id];store.set(FAV_KEY,favs);try{if(isFav(id))favMeta(id);}catch{}
 for(const b of document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`)){const on=isFav(id);b.setAttribute('aria-pressed',String(on));b.textContent=on?'★':'☆';b.title=b.ariaLabel=on?'Remove from favourites':'Add to favourites';}
 try{seasonCard();}catch{}notify(isFav(id)?'Added to favourites ★':'Removed from favourites');}
// Another tab changed the favourites: pick them up here too.
addEventListener('storage',e=>{if(e.key!==FAV_KEY)return;const v=store.get(FAV_KEY,[]);favs=Array.isArray(v)?v:[];for(const b of document.querySelectorAll('[data-fav]')){const on=isFav(b.dataset.fav);b.setAttribute('aria-pressed',String(on));b.textContent=on?'★':'☆';}try{seasonCard();}catch{}});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-fav]');if(b){e.preventDefault();e.stopPropagation();toggleFav(b.dataset.fav);}},true);
try{localStorage.removeItem('offeratlas.watch');}catch{}   // old watchlist data (removed feature)
// Compare my average -------------------------------------------------------
let cmp=store.get('offeratlas.compare',{avg:null,programs:[],scope:'cur'});
const saveCmp=()=>store.set('offeratlas.compare',cmp);
function cmpLabel(p,n){if(n<5)return ['few','Too few reports to say much'];return p>=75?['above','Above most reported offers']:p>=40?['within','Within the typical range of reported offers']:p>=15?['lower','Toward the lower end of reported offers']:['below','Below most reported offers'];}
function compareRender(){const el=$('#cmp-results');if(!el)return;{const ai=$('#cmp-avg');if(document.activeElement!==ai)ai.value=cmp.avg??'';}$('#cmp-scope').value=cmp.scope;
 const cy=CUR(),idx=progReports(),avg=Number(cmp.avg),hasAvg=cmp.avg!==null&&cmp.avg!==''&&Number.isFinite(avg);
 $('#cmp-chips').innerHTML=cmp.programs.filter(id=>pmap.has(id)).map(id=>`<span class="cmp-chip">${esc(pname(pmap.get(id)))} <small>${esc(pmap.get(id).university)}</small><button data-cmp-remove="${esc(id)}" aria-label="Remove ${esc(pname(pmap.get(id)))}">×</button></span>`).join('');
 const needArchive=cmp.scope!=='cur'&&!ALLY();
 $('#cmp-note').innerHTML=needArchive?`Earlier years aren’t loaded yet. <button class="db-link" data-archive="load">Load all years</button> to compare with past cycles.`:'';
 if(!cmp.programs.length){el.innerHTML='<p class="cmp-empty">Add a program above to see where your average sits among reported offers.</p>';return;}
 el.innerHTML=cmp.programs.filter(id=>pmap.has(id)).map(id=>{const p=pmap.get(id),pool=(idx.get(id)||[]).filter(r=>Number.isFinite(r.average)&&(cmp.scope==='all'||(cmp.scope==='recent'?r.year>=cy-2:r.year===cy)));
  const offers=pool.filter(r=>r.outcome==='Offer').map(r=>r.average).sort((a,b)=>a-b),rej=pool.filter(r=>r.outcome==='Rejected').map(r=>r.average);
  const q=f=>{if(!offers.length)return null;const i=(offers.length-1)*f,lo=Math.floor(i),hi=Math.ceil(i);return offers[lo]+(offers[hi]-offers[lo])*(i-lo);};
  const scopeTxt=cmp.scope==='all'?'all loaded years':cmp.scope==='recent'?`Fall ${cy-2}–${cy}`:`Fall ${cy}`;
  let summary='',chip='';
  if(hasAvg&&offers.length){const below=offers.filter(v=>v<avg).length+offers.filter(v=>v===avg).length/2,pc=Math.round(below/offers.length*100),[cls,txt]=cmpLabel(pc,offers.length);chip=`<span class="cmp-verdict ${cls}">${txt}</span>`;
   const rejAbove=rej.filter(v=>v>=avg).length;summary=`Your <strong>${avg}%</strong> is higher than <strong>${pc}%</strong> of ${fmt(offers.length)} reported offer${offers.length===1?'':'s'} (${scopeTxt}).${rej.length?` ${rejAbove} of ${rej.length} reported rejection${rej.length===1?'':'s'} had an average at or above yours.`:''}`;}
  else if(!offers.length)summary=`No reported offers with a numeric average for ${scopeTxt} yet.`;else summary='Enter your average above to see where it sits.';
  const vals=pool.map(r=>r.average).concat(hasAvg?[avg]:[]),lo=Math.max(50,Math.floor(Math.min(...(vals.length?vals:[85]))-1)),hi=100,span=hi-lo||1,step=span>30?2:span>15?1:0.5,n=Math.ceil(span/step);
  const bins=Array.from({length:n},()=>({o:0,r:0,x:0}));for(const r of pool){const i=Math.min(n-1,Math.max(0,Math.floor((r.average-lo)/step)));bins[i][r.outcome==='Offer'?'o':r.outcome==='Rejected'?'r':'x']++;}
  const mx=Math.max(1,...bins.map(b=>b.o+b.r+b.x)),w=100/n,H=70;
  const bars=bins.map((b,i)=>b.o+b.r+b.x?`<div class="cmp-bar" style="left:${(i*w).toFixed(2)}%;width:${w.toFixed(2)}%"><span class="hb-other" style="height:${(b.x/mx*H).toFixed(1)}px"></span><span class="hb-rej" style="height:${(b.r/mx*H).toFixed(1)}px"></span><span class="hb-offer" style="height:${(b.o/mx*H).toFixed(1)}px"></span></div>`:'').join('');
  const youPct=hasAvg?(avg-lo)/span*100:0,you=hasAvg?`<div class="cmp-you${youPct>70?' flip':''}" style="left:${youPct.toFixed(2)}%"><span>You ${avg}%</span></div>`:'';
  const med=q(.5),p25=q(.25),p75=q(.75);
  return `<article class="cmp-card"><header><div><h3>${esc(pname(p))}</h3><p>${esc(p.university)}</p></div><div class="cmp-tools">${favBtn(id)}<button class="cmp-tool" data-share="${esc(id)}">Share</button><button class="cmp-tool" data-cmp-remove="${esc(id)}" aria-label="Remove">×</button></div></header>
  ${chip}<div class="cmp-strip" style="height:${H+28}px">${bars}${you}</div><div class="cmp-axis"><span>${lo}%</span><span>${Math.round((lo+hi)/2)}%</span><span>${hi}%</span></div>
  <p class="cmp-sum">${summary}</p>${offers.length>=3?`<p class="cmp-stats">Median reported offer <strong>${med.toFixed(1)}%</strong>${offers.length>=4?` · middle half ${p25.toFixed(1)}–${p75.toFixed(1)}%`:''} · ${fmt(pool.length)} numeric reports</p>`:''}
  <button class="db-link" data-only-program="${esc(id)}" data-explore="true">See these receipts →</button></article>`;}).join('')+`<p class="cmp-disclaimer">Self-reported, unverified data from a non-random group of applicants. This shows where your average sits among what people posted. It is not a prediction or a cutoff, and averages are only one part of admissions.</p>`;}
function cmpSuggest(){const q=$('#cmp-search').value.trim().toLowerCase(),el=$('#cmp-suggest');if(!q){el.innerHTML='';return;}const idx=progReports();
 const toks=q.split(/\s+/).filter(Boolean);const hits=catalogPrograms.filter(p=>{if(p.isSourceCollection||!idx.has(p.id)||cmp.programs.includes(p.id))return false;const t=[pname(p),p.university,...(p.aliases||[])].join(' ').toLowerCase();return nickMatch(t,toks);}).sort((a,b)=>(idx.get(b.id).length)-(idx.get(a.id).length)).slice(0,8);
 el.innerHTML=hits.map(p=>`<button data-cmp-add="${esc(p.id)}"><strong>${esc(pname(p))}</strong><span>${esc(p.university)} · ${fmt(idx.get(p.id).length)} reports</span></button>`).join('')+(ALLY()?(hits.length?'':'<p class="fine">No matching programs.</p>'):`<p class="fine">${hits.length?'Only programs with Fall '+CUR()+' reports are listed.':'No Fall '+CUR()+' reports match yet.'} <button class="db-link" data-archive="load">Load all years</button> to search every program.</p>`);}
// Offer tracker -----------------------------------------------------------
let trkLimit=60;
function trackerRows(){const cy=CUR(),idx=progReports(),today=todayISO(),cut=String(Number(today.slice(0,4))-1)+today.slice(4),weekAgo=new Date(Date.now()-7*864e5).toISOString().slice(0,10),rows=[];
 for(const [id,rs] of idx){const p=pmap.get(id);if(!p)continue;const curO=rs.filter(r=>r.year===cy&&r.outcome==='Offer'),prevO=rs.filter(r=>r.year===cy-1&&r.outcome==='Offer');if(!curO.length&&prevO.length<3)continue;
  const cd=curO.map(r=>r.decisionDate).filter(d=>d&&d<=today).sort(),pd=prevO.map(r=>r.decisionDate).filter(Boolean).sort();
  const first=cd[0]||null,last=cd[cd.length-1]||null,pFirst=pd[0]||null,pByNow=pd.filter(d=>d<=cut).length;
  let status,cls,sortKey;if(curO.length){status=last&&last>=weekAgo?'Offers out · new this week':'Offers out';cls='out';sortKey=first||'9';}
  else if(pFirst&&pFirst<=cut){status=`Not yet · last year started ${date(pFirst)}`;cls='late';sortKey='z';}
  else if(pFirst){const exp=String(Number(pFirst.slice(0,4))+1)+pFirst.slice(4);status=`Expected around ${date(exp)}`;cls='soon';sortKey='y'+exp;}
  else{status='No dated offers last year';cls='none';sortKey='zz';}
  rows.push({id,p,curN:curO.length,first,last,prevN:prevO.length,pFirst,pByNow,status,cls,sortKey});}
 return rows;}
function trackerRender(){const el=$('#trk-rows');if(!el)return;const q=$('#trk-search').value.trim().toLowerCase(),sort=$('#trk-sort').value,st=$('#trk-status').value,cy=CUR();
 let rows=trackerRows().filter(r=>(!q||nickMatch([pname(r.p),r.p.university].join(' '),q))&&(st==='all'||(st==='out'?r.cls==='out':r.cls!=='out')));
 const by={recent:(a,b)=>String(b.last||'').localeCompare(a.last||''),first:(a,b)=>String(a.first||'9').localeCompare(b.first||'9'),most:(a,b)=>b.curN-a.curN,soon:(a,b)=>a.sortKey.localeCompare(b.sortKey),az:(a,b)=>a.p.university.localeCompare(b.p.university)||pname(a.p).localeCompare(pname(b.p))};
 rows.sort(by[sort]||by.recent);const all=trackerRows(),out=all.filter(r=>r.cls==='out').length;
 $('#trk-summary').innerHTML=`<strong>${fmt(out)}</strong> programs have reported Fall ${cy} offers so far · ${fmt(all.length-out)} tracked programs haven’t yet. Dates are decision dates applicants reported.`;
 $('#trk-archive-note').innerHTML=ALLY()?'':`<p class="trk-note">Last-year comparisons need earlier data. <button class="db-link" data-archive="load">Load all years</button></p>`;
 $('#trk-head-prev').textContent=`Fall ${cy-1} (last cycle)`;$('#trk-head-cur').textContent=`Fall ${cy} (this cycle)`;
 el.innerHTML=rows.slice(0,trkLimit).map(r=>`<tr><td>${favBtn(r.id)}</td><td><button class="trk-prog" data-only-program="${esc(r.id)}" data-explore="true"><strong>${esc(pname(r.p))}</strong><span>${esc(r.p.university)}</span></button></td><td><span class="trk-status ${r.cls}">${esc(r.status)}</span></td><td>${r.curN?`<strong>${fmt(r.curN)}</strong> offer${r.curN===1?'':'s'}<small>first ${r.first?date(r.first):'date unstated'}${r.last&&r.last!==r.first?` · latest ${date(r.last)}`:''}</small>`:'<span class="muted">—</span>'}</td><td>${ALLY()?(r.prevN?`${fmt(r.prevN)} offers<small>first ${r.pFirst?date(r.pFirst):'—'} · ${fmt(r.pByNow)} by this date</small>`:'<span class="muted">—</span>'):'<span class="muted">load all years</span>'}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">No programs match.</td></tr>';
 $('#trk-more').hidden=rows.length<=trkLimit;}
// Share as image ----------------------------------------------------------
function wrapText(ctx,text,maxW){const words=String(text).split(/\s+/),lines=[];let line='';for(const w of words){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){lines.push(line);line=w;}else line=t;}if(line)lines.push(line);return lines;}
// Story image (1080×1920) for one program. Pure drawing: takes plain data, returns a canvas.
function wrapLines(x,text,maxW){const parts=String(text).replace(/([\/–-])(?=\S)/g,'$1​').split(/(?<=\s)|​/);const lines=[];let line='';
 const push=t=>{if(x.measureText(t).width<=maxW){line=t;return;}let s='';for(const ch of t){if(x.measureText(s+ch).width>maxW&&s){lines.push(s);s=ch;}else s+=ch;}line=s;};
 for(const p of parts){const t=line+p;if(x.measureText(t.trimEnd()).width<=maxW)line=t;else{if(line.trim())lines.push(line.trimEnd());push(p.trimStart());}}if(line.trim())lines.push(line.trimEnd());return lines;}
function drawStory({name,uni,cy,pick,med,offersN,curOffers,firstCur,values,allOfferMed}){
 const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d'),F='Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif',M=96,W=1080-2*M;
 const g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#172b45');g.addColorStop(1,'#0b1626');x.fillStyle=g;x.fillRect(0,0,1080,1920);
 const text=(t,px,y,{w=850,color='#fff',align='left',size=30}={})=>{x.font=`${w} ${size}px ${F}`;x.fillStyle=color;x.textAlign=align;x.fillText(t,px,y);x.textAlign='left';};
 // header
 x.fillStyle='#d6f46a';x.beginPath();x.roundRect(M,92,88,88,24);x.fill();text('↗',M+44,155,{w:900,size:54,color:'#162840',align:'center'});
 text('OFFER ATLAS',M+112,132,{size:42});text('Self-reported admission results',M+112,172,{w:600,size:28,color:'#9fb0c6'});
 // title: shrink until it fits in 3 lines
 let size=92,lines;for(;size>=54;size-=4){x.font=`850 ${size}px ${F}`;lines=wrapLines(x,name,W);if(lines.length<=3)break;}
 if(lines.length>3){lines=lines.slice(0,3);let l=lines[2];while(x.measureText(l+'…').width>W&&l.length>1)l=l.slice(0,-1);lines[2]=l.trimEnd()+'…';}
 let y=270+size;for(const l of lines){text(l,M,y,{size});y+=Math.round(size*1.1);}
 y+=8;x.font=`600 40px ${F}`;for(const l of wrapLines(x,uni,W).slice(0,2)){text(l,M,y+6,{w:600,size:40,color:'#b8c4d6'});y+=50;}
 // headline number
 y+=58;text(pick?`MEDIAN REPORTED OFFER AVERAGE · FALL ${pick}`:'MEDIAN REPORTED OFFER AVERAGE',M,y,{w:750,size:26,color:'#9fb0c6'});
 y+=152;text(med!==null?med.toFixed(1)+'%':'—',M-6,y,{w:900,size:164,color:'#d6f46a'});
 y+=52;text(med!==null?`middle value of ${offersN} reported offers that year`:'Not enough reported offers yet',M,y,{w:600,size:30,color:'#b8c4d6'});
 // stat boxes
 y+=46;const bw=(W-24)/2,box=(lab,val,bx,small)=>{x.fillStyle='#21385a';x.beginPath();x.roundRect(bx,y,bw,156,26);x.fill();text(lab,bx+32,y+52,{w:750,size:24,color:'#9fb0c6'});let fs=small?44:60;x.font=`850 ${fs}px ${F}`;while(x.measureText(val).width>bw-64&&fs>26){fs-=2;x.font=`850 ${fs}px ${F}`;}text(val,bx+32,y+124,{w:850,size:fs});};
 box(`FALL ${cy} OFFERS SO FAR`,curOffers?fmt(curOffers):'None reported yet',M,!curOffers);box(`FIRST FALL ${cy} OFFER`,firstCur||'None reported yet',M+bw+24,!firstCur);
 // chart
 y+=156+70;const footTop=1736;
 text('Where reported averages landed',M,y,{size:38});y+=44;
 text('All years · each bar covers 1 percentage point',M,y,{w:600,size:28,color:'#b8c4d6'});y+=46;
 const leg=[['#3fbf8a','Offer'],['#ff7d92','Rejected'],['#8aa0ff','Other (deferred, waitlisted…)']];let lx=M;
 for(const [col,lab] of leg){x.fillStyle=col;x.beginPath();x.roundRect(lx,y-20,24,24,6);x.fill();text(lab,lx+34,y,{w:600,size:26,color:'#dfe6ef'});x.font=`600 26px ${F}`;lx+=34+x.measureText(lab).width+36;}
 y+=34;
 const vals=values.filter(v=>Number.isFinite(v.a)&&v.a<=100);
 if(vals.length<3){text('Not enough reported averages to chart yet.',M,y+80,{w:600,size:30,color:'#b8c4d6'});}
 else{const sorted=vals.map(v=>v.a).sort((a,b)=>a-b),p5=sorted[Math.floor(sorted.length*0.05)];let lo=Math.max(50,Math.floor((p5-1)/5)*5);if(100-lo<10)lo=90;const hi=100,n=hi-lo;
  const bins=Array.from({length:n},()=>({o:0,r:0,x:0}));let below=0;for(const v of vals){if(v.a<lo){below++;continue;}const i=Math.min(n-1,Math.floor(v.a-lo));v.o==='Offer'?bins[i].o++:v.o==='Rejected'?bins[i].r++:bins[i].x++;}
  const mx=Math.max(1,...bins.map(b=>b.o+b.r+b.x)),step=mx<=4?1:mx<=10?2:mx<=25?5:mx<=60?10:mx<=150?25:50,top=Math.ceil(mx/step)*step;
  const yl=58,cx=M+yl,cw=W-yl,top0=y+(allOfferMed!==null&&allOfferMed>=lo?54:8),ch=footTop-(below?118:86)-top0,cy0=top0+ch;
  x.font=`600 24px ${F}`;for(let t=0;t<=top;t+=step){const yy=cy0-t/top*ch;x.fillStyle='#2b4263';x.fillRect(cx,yy,cw,t?1:3);text(String(t),cx-14,yy+8,{w:600,size:24,color:'#9fb0c6',align:'right'});}
  const bwid=cw/n;for(let i=0;i<n;i++){const b=bins[i];let yy=cy0;for(const [k,col] of [['o','#3fbf8a'],['r','#ff7d92'],['x','#8aa0ff']]){const h=b[k]/top*ch;if(!h)continue;x.fillStyle=col;x.fillRect(cx+i*bwid+2,yy-h,Math.max(2,bwid-4),h);yy-=h;}}
  const tick=n<=12?2:5;for(let v=lo;v<=hi;v+=tick)text(v+'%',cx+(v-lo)*bwid,cy0+38,{w:650,size:26,color:'#dfe6ef',align:v===lo?'left':v===hi?'right':'center'});
  if(allOfferMed!==null&&allOfferMed>=lo){const mxp=cx+(allOfferMed-lo)*bwid;x.strokeStyle='#d6f46a';x.lineWidth=4;x.setLineDash([12,10]);x.beginPath();x.moveTo(mxp,top0-12);x.lineTo(mxp,cy0);x.stroke();x.setLineDash([]);
   const lab=`all-years median offer ${allOfferMed.toFixed(1)}%`;x.font=`750 26px ${F}`;const lw=x.measureText(lab).width+24;let bx=Math.min(Math.max(mxp-lw/2,cx),cx+cw-lw);x.fillStyle='#d6f46a';x.beginPath();x.roundRect(bx,y-4,lw,40,12);x.fill();text(lab,bx+12,y+25,{w:750,size:26,color:'#162840'});}
  if(below)text(`${below} report${below===1?'':'s'} below ${lo}% not shown.`,M,cy0+80,{w:600,size:24,color:'#9fb0c6'});}
 // footer
 x.fillStyle='#2b4263';x.fillRect(M,footTop,W,2);
 text('offeratlas.github.io',M,footTop+62,{size:44,color:'#d6f46a'});
 text('Self-reported & unverified · data: r/OntarioGrade12s spreadsheet',M,footTop+108,{w:500,size:26,color:'#9fb0c6'});
 text('Reports, not unique applicants · not a cutoff or prediction',M,footTop+144,{w:500,size:26,color:'#9fb0c6'});
 return c;}
function storyData(p,rs,cy){const yrs=[...new Set(rs.map(r=>r.year))].sort((a,b)=>b-a),pick=yrs.find(y=>rs.filter(r=>r.year===y&&r.outcome==='Offer'&&Number.isFinite(r.average)).length>=3);
 const offersY=pick?rs.filter(r=>r.year===pick&&r.outcome==='Offer'&&Number.isFinite(r.average)).map(r=>r.average):[],curOffers=rs.filter(r=>r.year===cy&&r.outcome==='Offer'),firstCur=curOffers.map(r=>r.decisionDate).filter(Boolean).sort()[0];
 const allOffers=rs.filter(r=>r.outcome==='Offer'&&Number.isFinite(r.average)).map(r=>r.average);
 return {name:pname(p),uni:p.university,cy,pick,med:offersY.length?median(offersY):null,offersN:offersY.length,curOffers:curOffers.length,firstCur:firstCur?date(firstCur).replace(/, \d{4}$/,''):null,values:rs.filter(r=>Number.isFinite(r.average)).map(r=>({a:r.average,o:r.outcome})),allOfferMed:allOffers.length>=3?median(allOffers):null};}
async function shareProgram(id){gc('share-image','Share image',true);if(!ALLY()){notify('Loading all years for the chart…');await requestArchive({quiet:true});}const p=pmap.get(id);if(!p)return;const cy=CUR(),rs=(progReports().get(id)||[]);
 const c=drawStory(storyData(p,rs,cy));
 const blob=await new Promise(r=>c.toBlob(r,'image/png')),url=URL.createObjectURL(blob),file=new File([blob],`offer-atlas-${(pname(p)+'-'+p.university).toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60)}.png`,{type:'image/png'});
 const d=$('#share-dialog');$('#share-img').src=url;$('#share-title').textContent=pname(p)+' · '+p.university;$('#share-size').textContent='Sized for Instagram or TikTok stories (1080×1920). Includes the self-reported disclaimer and credit.';
 $('#share-download').onclick=()=>{const a=document.createElement('a');a.href=url;a.download=file.name;a.click();};
 const can=navigator.canShare&&navigator.canShare({files:[file]});$('#share-native').hidden=!can;$('#share-native').onclick=()=>navigator.share({files:[file],title:'Offer Atlas',text:`${pname(p)} · ${p.university} on Offer Atlas`}).catch(()=>{});
 if(!d.open)d.showModal();}
// Flag a report -----------------------------------------------------------
function flagUrl(r){const s=reportSources[r.source]||{},title=`Flag report: ${r.programName} · ${r.university} · ${r.averageLabel} · ${r.outcome}`;const body=`**Report:** ${r.id}\n**Program:** ${r.programName} (${r.university})\n**Entry:** Fall ${r.year}\n**Average:** ${r.averageLabel}\n**Outcome:** ${r.outcome}\n**Receipt:** ${urlFor(filters,r.id)}\n**Source row:** ${s.url||''}\n\n**What looks wrong?**\n<!-- e.g. impossible average, duplicate, joke entry, wrong program -->\n`;return `${ISSUES_URL}?title=${encodeURIComponent(title)}&labels=flag&body=${encodeURIComponent(body)}`;}
// Theme toggle ------------------------------------------------------------
const THEMES=['light','dark','auto'],THEME_ICON={auto:'◐',light:'☀',dark:'☾'},THEME_LABEL={auto:'Theme: match device',light:'Theme: light',dark:'Theme: dark'};
function applyTheme(){const t=store.get('offeratlas.theme','light');const dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';const b=$('#theme-toggle');if(b){b.textContent=THEME_ICON[t];b.title=b.ariaLabel=THEME_LABEL[t]+' (click to change)';}document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#0d1726':'#162840');}
// Events ------------------------------------------------------------------
document.addEventListener('click',e=>{const t=e.target;
 const sh=t.closest('[data-share]');if(sh){shareProgram(sh.dataset.share);return;}
 const ca=t.closest('[data-cmp-add]');if(ca){if(!cmp.programs.includes(ca.dataset.cmpAdd))cmp.programs.push(ca.dataset.cmpAdd);saveCmp();$('#cmp-search').value='';cmpSuggest();compareRender();return;}
 const cr=t.closest('[data-cmp-remove]');if(cr){cmp.programs=cmp.programs.filter(x=>x!==cr.dataset.cmpRemove);saveCmp();compareRender();return;}
},true);

// ---- When will I hear back? -----------------------------------------------
let wait=store.get('offeratlas.wait',{pid:null,date:''});
const mdyD=t=>{const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(t||''));return m?Date.UTC(+m[3],m[1]-1,+m[2]):null;};
const isoD=t=>t?Date.parse(t+'T00:00:00Z'):null;
const cycleStart=ms=>{const d=new Date(ms),y=d.getUTCMonth()>=8?d.getUTCFullYear():d.getUTCFullYear()-1;return Date.UTC(y,8,1);};
const dShort=ms=>new Intl.DateTimeFormat('en-CA',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(ms));
function waitRender(){const el=$('#wait-result');if(!el)return;$('#wait-date').value=wait.date||'';const p=wait.pid&&pmap.get(wait.pid);
 $('#wait-chosen').innerHTML=p?`<span class="cmp-chip">${esc(pname(p))} <small>${esc(p.university)}</small><button data-wait-clear aria-label="Clear program">×</button></span>`:'';
 if(!p){el.innerHTML=`<p class="wait-empty">Pick a program and the date you applied to see how long people waited for a decision.</p>`;return;}
 const rows=(progReports().get(wait.pid)||[]).map(r=>{const a=mdyD(r.applicationDate),d=isoD(r.decisionDate);if(!a||!d)return null;const days=Math.round((d-a)/864e5);return days>=0&&days<=300?{r,a,d,days,doc:(a-cycleStart(a))/864e5}:null;}).filter(Boolean);
 const more=ALLY()?'':` <button class="db-link" data-archive="load">Load all years</button> for more data.`;
 if(rows.length<3){el.innerHTML=`<p class="wait-empty">Only ${rows.length} report${rows.length===1?'':'s'} for this program include both an application date and a decision date, which isn’t enough to estimate.${more}</p>`;return;}
 const user=wait.date?Date.parse(wait.date+'T00:00:00Z'):null,udoc=user!==null?(user-cycleStart(user))/864e5:null;
 let pool=rows,scope='all reports with both dates';if(udoc!==null){const near=rows.filter(x=>Math.abs(x.doc-udoc)<=14);if(near.length>=5){pool=near;scope=`people who applied within 2 weeks of ${dShort(user)} (any year)`;}else scope='all reports with both dates (too few applied near your date)';}
 const ds=pool.map(x=>x.days).sort((a,b)=>a-b),q=f=>{const i=(ds.length-1)*f,lo=Math.floor(i),hi=Math.ceil(i);return Math.round(ds[lo]+(ds[hi]-ds[lo])*(i-lo));},med=q(.5),p25=q(.25),p75=q(.75);
 const elapsed=user!==null?Math.max(0,Math.round((Date.now()-user)/864e5)):null,heardBy=elapsed!==null?pool.filter(x=>x.days<=elapsed).length:null;
 const W=7,maxD=Math.min(300,Math.max(...ds)+W),nb=Math.ceil(maxD/W),bins=Array.from({length:nb},()=>({o:0,x:0}));for(const x of pool){const i=Math.min(nb-1,Math.floor(x.days/W));x.r.outcome==='Offer'?bins[i].o++:bins[i].x++;}const mx=Math.max(1,...bins.map(b=>b.o+b.x)),H=70,bw=100/nb;
 const bars=bins.map((b,i)=>b.o+b.x?`<div class="cmp-bar" style="left:${(i*bw).toFixed(2)}%;width:${bw.toFixed(2)}%" title="${i*W}–${i*W+W-1} days: ${b.o+b.x} reports"><span class="hb-other" style="height:${(b.x/mx*H).toFixed(1)}px"></span><span class="hb-offer" style="height:${(b.o/mx*H).toFixed(1)}px"></span></div>`:'').join('');
 const nowPct=elapsed!==null?elapsed/maxD*100:0,now=elapsed!==null&&elapsed<=maxD?`<div class="cmp-you${nowPct>70?' flip':''}" style="left:${nowPct.toFixed(2)}%"><span>Today · day ${elapsed}</span></div>`:'';
 el.innerHTML=`<div class="wait-stats"><div><span>Typical wait</span><strong>${med} days</strong><small>median</small></div><div><span>Most heard between</span><strong>${p25}–${p75} days</strong><small>middle half</small></div>${user!==null?`<div><span>Likely window for you</span><strong>${dShort(user+p25*864e5)} – ${dShort(user+p75*864e5)}</strong><small>if your wait is typical</small></div>`:''}</div>
 <div class="cmp-strip" style="height:${H+28}px">${bars}${now}</div><div class="cmp-axis"><span>0 days</span><span>${Math.round(maxD/2)}</span><span>${maxD} days</span></div>
 <p class="cmp-sum">Based on ${fmt(pool.length)} ${scope}. ${heardBy!==null?`By day ${elapsed}, <strong>${heardBy} of ${pool.length}</strong> (${Math.round(heardBy/pool.length*100)}%) had heard back. `:''}<span class="muted">Green = offers, blue = other decisions.</span>${more}</p>
 <p class="cmp-disclaimer">Self-reported dates, often from people who heard early. Programs release decisions in batches, so your wait can be very different. Not a prediction.</p>`;}
function waitSuggest(){const q=$('#wait-search').value.trim().toLowerCase(),el=$('#wait-suggest');if(!q){el.innerHTML='';return;}const idx=progReports();
 const toks=q.split(/\s+/).filter(Boolean);const hits=catalogPrograms.filter(p=>{if(p.isSourceCollection||!idx.has(p.id))return false;const t=[pname(p),p.university,...(p.aliases||[])].join(' ').toLowerCase();return nickMatch(t,toks);}).sort((a,b)=>idx.get(b.id).length-idx.get(a.id).length).slice(0,6);
 el.innerHTML=hits.map(p=>`<button data-wait-pick="${esc(p.id)}"><strong>${esc(pname(p))}</strong><span>${esc(p.university)} · ${fmt(idx.get(p.id).length)} reports</span></button>`).join('')||`<p class="fine">No matching programs${ALLY()?'':` with Fall ${CUR()} reports. <button class="db-link" data-archive="load">Load all years</button>`}.</p>`;}
// ---- Global search (Ctrl+K) ------------------------------------------------
let pageMap=null;const loadMap=()=>pageMap?Promise.resolve(pageMap):fetch('programs/map.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{programs:{},schools:{}}).catch(()=>({programs:{},schools:{}})).then(m=>pageMap=m);
const VIEWS=[['Explore reports','view:explorer','Charts, filters and every receipt'],['Compare my average','view:compare','Where your average sits among reported offers'],['Offer tracker','view:tracker','Which programs have sent offers this cycle'],['When will I hear back?','view:tracker#wait','Typical wait from application to decision'],['Programs','view:catalog','Browse every program'],['Sources & credits','view:sources','Where the data comes from'],['Guides','view:guides','Top 6, OUAC, AIF, Kira, Casper explained'],['Changelog','view:changelog','What’s new on Offer Atlas'],['Weekly recap image','recap','Make a shareable image of this week']];
let gsItems=[],gsSel=0;
function gsSearch(){const q=$('#gs-input').value.trim().toLowerCase(),toks=q.split(/\s+/).filter(Boolean),idx=progReports(),out=[];
 const match=t=>nickMatch(t,toks);
 for(const [label,act,sub] of VIEWS)if(!q||match((label+' '+sub).toLowerCase()))out.push({type:'Page',label,sub,act,score:q?(label.toLowerCase().startsWith(q)?3:1):0});
 if(q){for(const p of catalogPrograms){if(p.isSourceCollection||!idx.has(p.id))continue;const n=pname(p),t=[n,p.university,...(p.aliases||[])].join(' ').toLowerCase();if(!match(t))continue;out.push({type:'Program',label:n,sub:`${p.university} · ${fmt(idx.get(p.id).length)} reports`,act:'prog:'+p.id,score:(n.toLowerCase().startsWith(toks[0])?2:1)+Math.min(1,idx.get(p.id).length/200)});}
  const seen=new Set(out.filter(x=>x.type==='Program').map(x=>x.act.slice(5)));for(const [id,slug,n,uni,cnt] of (pageMap?.list||[])){if(seen.has(id))continue;if(!match([n,uni].join(' ').toLowerCase()))continue;out.push({type:'Program',label:n,sub:`${uni} · ${fmt(cnt)} reports (all years)`,act:'prog:'+id,score:(n.toLowerCase().startsWith(toks[0])?2:1)+Math.min(1,cnt/200)});}
  const unis=new Set([...reports.map(r=>r.university),...(pageMap?.list||[]).map(x=>x[3])]);for(const u of unis)if(match(u.toLowerCase()))out.push({type:'School',label:u,sub:'All programs at this school',act:'uni:'+u,score:u.toLowerCase().startsWith(toks[0])?2.5:1.5});}
 gsItems=out.sort((a,b)=>b.score-a.score).slice(0,q?14:9);gsSel=0;gsDraw();}
function gsDraw(){$('#gs-results').innerHTML=gsItems.map((x,i)=>`<li><button class="gs-item${i===gsSel?' sel':''}" data-gs="${i}"><span class="gs-type ${x.type}">${x.type}</span><span class="gs-text"><strong>${esc(x.label)}</strong><small>${esc(x.sub)}</small></span>${x.type==='Program'?`<span class="gs-hint">${pageMap?.programs?.[x.act.slice(5)]?'Program page →':'Explore →'}</span>`:''}</button></li>`).join('')||`<li class="gs-none">No matches${ALLY()?'':` in Fall ${CUR()} data. <button class="db-link" data-archive="load">Load all years</button>`}</li>`;$('#gs-results .sel')?.scrollIntoView({block:'nearest'});}
function gsGo(i){const x=gsItems[i];if(!x)return;$('#search-dialog').close();const [k,v]=[x.act.split(':')[0],x.act.slice(x.act.indexOf(':')+1)];
 if(k==='view'){const [view,anchor]=v.split('#');setView(view,true);if(anchor)setTimeout(()=>$('#'+anchor+'-panel')?.scrollIntoView({behavior:'smooth'}),50);else document.querySelector('.view:not([hidden])')?.scrollIntoView({behavior:'auto'});}
 else if(k==='href')location.href=v;else if(k==='recap')weeklyRecap();
 else if(k==='prog'){const slug=pageMap?.programs?.[v];if(slug)location.href='programs/'+slug+'/';else{filters.programs=[v];filters.university='All';sync();picker();render();setView('explorer');$('#workspace').scrollIntoView({behavior:'auto'});}}
 else if(k==='uni'){filters.university=v;filters.programs=[];sync();picker();render();setView('explorer');$('#workspace').scrollIntoView({behavior:'auto'});}}
async function gsOpen(){gc('search-open','Open search',true);const d=$('#search-dialog');if(!d.open)d.showModal();$('#gs-input').value='';gsSearch();$('#gs-input').focus();await loadMap();gsSearch();}
// ---- Weekly recap image ----------------------------------------------------
async function weeklyRecap(){gc('weekly-recap','Weekly recap image',true);try{await document.fonts?.ready;}catch{}const cy=CUR(),today=torDay(Date.now()),start=today-6*864e5,inWeek=t=>{const d=torDay(t);return d>=start&&d<=today;};
 const cur=reports.filter(r=>r.year===cy).map(r=>[r,subTime(r)]).filter(x=>x[1]),wk=cur.filter(x=>inWeek(x[1]));
 const offers=wk.filter(([r])=>r.outcome==='Offer'),rej=wk.filter(([r])=>r.outcome==='Rejected').length;
 const byProg=new Map();for(const [r] of offers){const k=r.isSourceCollection?(r.submittedProgram||r.programName)+'|'+r.university:r.program;const e=byProg.get(k)||{n:0,id:r.isSourceCollection?null:r.program,name:r.isSourceCollection?(r.submittedProgram||r.programName):r.programName,uni:r.university};e.n++;byProg.set(k,e);}
 const top=[...byProg.values()].sort((a,b)=>b.n-a.n);
 const shortU=u=>u.replace(/^University of /,'').replace(/ University$/,'').replace(/^Wilfrid /,'').replace('Toronto Metropolitan','TMU');
 const iso=new Date(today).toISOString().slice(0,10),days=[];for(let i=20;i>=0;i--)days.push(new Date(today-i*864e5).toISOString().slice(0,10));
 const per=new Map();for(const [r] of cur){if(r.outcome!=='Offer'||!r.decisionDate||!days.includes(r.decisionDate))continue;const m=per.get(r.decisionDate)||new Map();m.set(r.university,(m.get(r.university)||0)+1);per.set(r.decisionDate,m);}
 const dayInfo=days.map(d=>{const m=per.get(d)||new Map(),tot=[...m.values()].reduce((a,b)=>a+b,0),best=[...m].sort((a,b)=>b[1]-a[1])[0]||['',0];return {d,tot,top:best[0],k:best[1]};});
 const {rounds}=roundsData(),latest=rounds.length?rounds.filter(r=>Date.parse(rounds[0].to)-Date.parse(r.to)<=864e5).slice(0,3):[];
 const range=`${dShort(start)}–${dShort(today)}`,F='"Reddit Sans",Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif';
 const C={bg:'#0f1f38',card:'#1a2d4c',lime:'#d6f26b',green:'#47d98f',red:'#ff5d73',purple:'#8b6bff',muted:'#9fb0c6',white:'#f4f7fb'};
 const mk=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');x.fillStyle=C.bg;x.fillRect(0,0,1080,1350);return [c,x];};
 const fit=(x,t,w)=>{let s=String(t);while(x.measureText(s).width>w&&s.length>4)s=s.slice(0,-2);return s===String(t)?s:s.trimEnd()+'…';};
 const head=(x,lines)=>{x.fillStyle=C.lime;x.beginPath();x.roundRect(76,72,72,72,18);x.fill();x.fillStyle=C.bg;x.font=`900 42px ${F}`;x.textAlign='center';x.fillText('↗',112,123);x.textAlign='left';
  x.fillStyle=C.white;x.font=`800 32px ${F}`;x.fillText('OFFER ATLAS',170,104);x.fillStyle=C.muted;x.font=`600 24px ${F}`;x.fillText(`Weekly recap · ${range}`,170,138);
  let y=250;for(const ln of lines){let px=76;x.font=`900 70px ${F}`;for(const [t,col] of ln){x.fillStyle=col;x.fillText(t,px,y);px+=x.measureText(t).width;}y+=80;}return y-30;};
 const stats=(x,y)=>{[['NEW REPORTS',fmt(wk.length),C.white],['OFFERS',fmt(offers.length),C.green],['REJECTIONS',fmt(rej),C.red]].forEach(([l,v,col],i)=>{const bx=76+i*316;x.fillStyle=C.card;x.beginPath();x.roundRect(bx,y,296,150,22);x.fill();x.fillStyle=C.muted;x.font=`700 21px ${F}`;x.fillText(l,bx+26,y+44);x.fillStyle=col;x.font=`900 64px ${F}`;x.fillText(v,bx+26,y+118);});return y+150;};
 const foot=x=>{x.fillStyle=C.lime;x.font=`800 36px ${F}`;x.fillText('offeratlas.github.io',76,1262);x.fillStyle=C.muted;x.font=`500 20px ${F}`;x.fillText('Self-reported & unverified · data: r/OntarioGrade12s + r/BCGrade12s spreadsheets',76,1298);};
 const bars=(x,y,h,n)=>{const ds=dayInfo.slice(-n),mx=Math.max(1,...ds.map(d=>d.tot)),gap=8,w=(928-gap*(n-1))/n;ds.forEach((d,i)=>{const bh=Math.max(4,d.tot/mx*h),bx=76+i*(w+gap);x.fillStyle=d.k>=ROUND_MIN?C.purple:'#3a4f73';x.beginPath();x.roundRect(bx,y+h-bh,w,bh,[6,6,0,0]);x.fill();
   const prev=ds[i-1];if(d.k>=ROUND_MIN&&d.tot/mx>.45&&!(prev&&prev.top===d.top&&prev.k>=ROUND_MIN)){x.fillStyle=C.white;x.font=`800 19px ${F}`;x.textAlign='center';x.fillText(shortU(d.top),bx+w/2,y+h-bh-10);x.textAlign='left';}});
  x.fillStyle='#ffffff30';x.fillRect(76,y+h,928,3);x.fillStyle=C.muted;x.font=`600 20px ${F}`;x.fillText(dShort(Date.parse(ds[0].d+'T12:00:00Z')),76,y+h+32);x.textAlign='right';x.fillText(dShort(Date.parse(ds[ds.length-1].d+'T12:00:00Z')),1004,y+h+32);x.textAlign='center';x.fillText('offers reported per day · ',470,y+h+32);x.textAlign='left';x.fillStyle=C.purple;x.font=`800 20px ${F}`;x.fillText('purple = round',470+x.measureText('offers reported per day · ').width/2,y+h+32);return y+h+44;};
 const rowsOut=(x,y,items,color)=>{for(const [a,b,v] of items){x.fillStyle=C.white;x.font=`800 32px ${F}`;x.fillText(fit(x,a,720),76,y+34);x.fillStyle=C.muted;x.font=`500 22px ${F}`;x.fillText(fit(x,b,720),76,y+66);x.fillStyle=color;x.font=`900 36px ${F}`;x.textAlign='right';x.fillText(v,1004,y+44);x.textAlign='left';x.fillStyle='#ffffff12';x.fillRect(76,y+86,928,2);y+=96;}return y;};
 // 1 · Admission rounds
 const [c1,x1]=mk();let y=head(x1,[[['Admission rounds',C.white]],[['this week',C.purple]]]);y=stats(x1,y+10);y=bars(x1,y+60,250,21);
 if(latest.length)rowsOut(x1,y+20,latest.map(r=>[r.uni,r.from===r.to?dShort(Date.parse(r.to+'T12:00:00Z')):`${dShort(Date.parse(r.from+'T12:00:00Z'))} & ${dShort(Date.parse(r.to+'T12:00:00Z'))}`,`${fmt(r.rs.length)} offers`]),C.purple);
 else{x1.fillStyle=C.muted;x1.font=`600 32px ${F}`;x1.fillText('No big rounds (8+ offers from one school in a day) yet.',76,y+70);}foot(x1);
 // 2 · The full week
 const [c2,x2]=mk();y=head(x2,[[['This week in ',C.white],['Canadian',C.red]],[[`Fall ${cy} admissions`,C.lime]]]);y=stats(x2,y+10);y=bars(x2,y+50,170,14);
 x2.fillStyle=C.muted;x2.font=`800 22px ${F}`;x2.fillText('MOST NEW OFFERS',76,y+50);rowsOut(x2,y+62,top.slice(0,3).map(t=>[t.name,t.uni,`+${fmt(t.n)}`]),C.green);if(!top.length){x2.fillStyle=C.muted;x2.font=`600 32px ${F}`;x2.fillText('No offers reported yet this week.',76,y+120);}foot(x2);
 // 3 · Offer ranges
 const [c3,x3]=mk();y=head(x3,[[['What averages ',C.white],['got in',C.lime]]]);
 [['NEW REPORTS',fmt(wk.length),C.white],['OFFERS',fmt(offers.length),C.green],['REJECTIONS',fmt(rej),C.red]].reduce((px,[l,v,col])=>{x3.font=`900 40px ${F}`;const vw=x3.measureText(v).width;x3.font=`700 17px ${F}`;const lw=x3.measureText(l).width,w=vw+lw+52;x3.fillStyle=C.card;x3.beginPath();x3.roundRect(px,y+10,w,64,16);x3.fill();x3.fillStyle=col;x3.font=`900 40px ${F}`;x3.fillText(v,px+18,y+56);x3.fillStyle=C.muted;x3.font=`700 17px ${F}`;x3.fillText(l,px+30+vw,y+52);return px+w+14;},76);
 x3.fillStyle=C.muted;x3.font=`600 28px ${F}`;x3.fillText('Lowest to highest offer this cycle · ● = middle',76,y+126);
 const progs=top.filter(t=>t.id).slice(0,6).map(t=>({...t,a:reports.filter(r=>r.program===t.id&&r.year===cy&&r.outcome==='Offer'&&Number.isFinite(r.average)&&r.average>=60).map(r=>r.average).sort((p,q)=>p-q)})).filter(t=>t.a.length);
 const lo=Math.min(85,Math.floor(Math.min(...progs.map(t=>t.a[0]),90))),X=v=>76+(Math.max(lo,v)-lo)/(100-lo)*928;let yy=y+176;
 for(const t of progs){const m=median(t.a);x3.fillStyle=C.white;x3.font=`800 28px ${F}`;const nm=fit(x3,t.name,560);x3.fillText(nm,76,yy);x3.fillStyle=C.muted;x3.font=`600 21px ${F}`;x3.fillText(fit(x3,shortU(t.uni),300),86+(x3.font=`800 28px ${F}`,x3.measureText(nm).width),yy);x3.fillStyle=C.lime;x3.font=`900 28px ${F}`;x3.textAlign='right';x3.fillText(m.toFixed(1)+'%',1004,yy);x3.textAlign='left';
  x3.fillStyle=C.card;x3.beginPath();x3.roundRect(76,yy+16,928,34,17);x3.fill();x3.fillStyle='#47d98f99';x3.beginPath();x3.roundRect(X(t.a[0]),yy+23,Math.max(20,X(t.a[t.a.length-1])-X(t.a[0])),20,10);x3.fill();x3.fillStyle=C.lime;x3.beginPath();x3.arc(X(m),yy+33,17,0,7);x3.fill();yy+=104;}
 if(!progs.length){x3.fillStyle=C.muted;x3.font=`600 32px ${F}`;x3.fillText('No offers with averages this week yet.',76,yy);}
 else{x3.fillStyle=C.muted;x3.font=`600 20px ${F}`;[lo,(lo+100)/2,100].forEach((v,i)=>{x3.textAlign=i===0?'left':i===2?'right':'center';x3.fillText(Math.round(v)+'%',X(v),yy-20);});x3.textAlign='left';}foot(x3);
 // 3 · Offer season check-in
 const firstBySchool=new Map(),firstByProg=new Map(),cnt=new Map();for(const [r] of cur){if(r.outcome!=='Offer'||!r.decisionDate||r.decisionDate>iso)continue;const fu=firstBySchool.get(r.university);if(!fu||r.decisionDate<fu)firstBySchool.set(r.university,r.decisionDate);if(r.isSourceCollection)continue;const fp=firstByProg.get(r.program);if(!fp||r.decisionDate<fp.d)firstByProg.set(r.program,{d:r.decisionDate,name:r.programName,uni:r.university});cnt.set(r.program,(cnt.get(r.program)||0)+1);}
 const ds=d=>dShort(Date.parse(d+'T12:00:00Z')),wkStart=new Date(start).toISOString().slice(0,10);
 const [c4,x4]=mk();y=head(x4,[[['Offer season ',C.white],['check-in',C.lime]]]);y=stats(x4,y+10);
 x4.fillStyle=C.lime;x4.font=`900 150px ${F}`;x4.fillText(fmt(firstBySchool.size),76,y+180);const nw=x4.measureText(fmt(firstBySchool.size)).width;x4.fillStyle=C.white;x4.font=`800 38px ${F}`;x4.fillText('schools have started',76+nw+26,y+130);x4.fillText('sending offers',76+nw+26,y+176);
 x4.fillStyle=C.muted;x4.font=`800 22px ${F}`;x4.fillText('NEWEST TO START',76,y+262);
 [...firstBySchool].sort((p,q)=>q[1].localeCompare(p[1])).slice(0,5).forEach(([u,d],i)=>{const yy=y+290+i*92;x4.fillStyle=i?'#3a4f73':C.lime;x4.beginPath();x4.arc(90,yy+38,12,0,7);x4.fill();x4.fillStyle=C.white;x4.font=`800 32px ${F}`;x4.fillText(fit(x4,u,620),124,yy+50);x4.fillStyle=i?C.muted:C.lime;x4.font=`800 28px ${F}`;x4.textAlign='right';x4.fillText(`since ${ds(d)}`,1004,yy+50);x4.textAlign='left';x4.fillStyle='#ffffff12';x4.fillRect(76,yy+80,928,2);});foot(x4);
 // 4 · First offers this week
 const firsts=[...firstByProg].filter(([,f])=>f.d>=wkStart).map(([id,f])=>({...f,n:cnt.get(id)||0})).sort((p,q)=>q.n-p.n).slice(0,6);
 const [c5,x5]=mk();y=head(x5,[[['First offers are ',C.white],['out',C.lime]]]);y=stats(x5,y+10);
 x5.fillStyle=C.muted;x5.font=`800 22px ${F}`;x5.fillText('PROGRAMS THAT GOT THEIR FIRST OFFER THIS WEEK',76,y+70);
 if(firsts.length)rowsOut(x5,y+86,firsts.map(f=>[f.name,`${f.uni} · first offer ${ds(f.d)}`,fmt(f.n)]),C.green);else{x5.fillStyle=C.muted;x5.font=`600 32px ${F}`;x5.fillText('No programs got their first offer this week.',76,y+150);}foot(x5);
 // 6 · One big number
 const last7=dayInfo.slice(-7),mx7=Math.max(1,...last7.map(d=>d.tot)),busy=last7.reduce((p,q)=>q.tot>p.tot?q:p,last7[0]);
 const [c6,x6]=mk();head(x6,[]);x6.fillStyle=C.muted;x6.font=`800 22px ${F}`;x6.fillText('OFFERS REPORTED THIS WEEK',76,240);
 x6.fillStyle=C.lime;x6.font=`900 330px ${F}`;x6.fillText(fmt(offers.length),60,530);x6.fillStyle=C.muted;x6.font=`700 34px ${F}`;x6.fillText(`${fmt(wk.length)} new reports · `,76,600);{const w=x6.measureText(`${fmt(wk.length)} new reports · `).width;x6.fillStyle=C.red;x6.fillText(`${fmt(rej)} rejections`,76+w,600);}
 const px=i=>96+i/6*888,py=v=>940-v/mx7*230;x6.strokeStyle=C.purple;x6.lineWidth=10;x6.lineJoin='round';x6.lineCap='round';x6.beginPath();last7.forEach((d,i)=>i?x6.lineTo(px(i),py(d.tot)):x6.moveTo(px(i),py(d.tot)));x6.stroke();
 last7.forEach((d,i)=>{const hot=d===busy;x6.fillStyle=hot?C.lime:C.purple;x6.beginPath();x6.arc(px(i),py(d.tot),hot?17:10,0,7);x6.fill();x6.fillStyle=C.muted;x6.font=`600 20px ${F}`;x6.textAlign='center';x6.fillText(new Date(d.d+'T12:00:00Z').toLocaleDateString('en-CA',{weekday:'short',timeZone:'UTC'}),px(i),990);x6.textAlign='left';});
 x6.fillStyle=C.white;x6.font=`800 40px ${F}`;x6.fillText('Busiest day: ',76,1080);{const w=x6.measureText('Busiest day: ').width;x6.fillStyle=C.lime;x6.fillText(ds(busy.d),76+w,1080);const w2=x6.measureText(ds(busy.d)).width;x6.fillStyle=C.white;x6.fillText(`, ${fmt(busy.tot)} offers`,76+w+w2,1080);}
 if(busy.top){x6.fillStyle=C.muted;x6.font=`600 32px ${F}`;x6.fillText(`mostly ${shortU(busy.top)}`,76,1126);}foot(x6);
 // 7 · Offer heatmap
 const tot7=new Map();for(const d of last7){const m=per.get(d.d)||new Map();for(const [u,k] of m)tot7.set(u,(tot7.get(u)||0)+k);}const hs=[...tot7].sort((p,q)=>q[1]-p[1]).slice(0,6).map(([u])=>u);
 const hmx=Math.max(1,...hs.flatMap(u=>last7.map(d=>(per.get(d.d)||new Map()).get(u)||0)));
 const [c7,x7]=mk();y=head(x7,[[['When each school ',C.white],['sent offers',C.lime]]]);
 [['NEW REPORTS',fmt(wk.length),C.white],['OFFERS',fmt(offers.length),C.green],['REJECTIONS',fmt(rej),C.red]].reduce((pxx,[l,v,col])=>{x7.font=`900 40px ${F}`;const vw=x7.measureText(v).width;x7.font=`700 17px ${F}`;const lw=x7.measureText(l).width,w=vw+lw+52;x7.fillStyle=C.card;x7.beginPath();x7.roundRect(pxx,y+10,w,64,16);x7.fill();x7.fillStyle=col;x7.font=`900 40px ${F}`;x7.fillText(v,pxx+18,y+56);x7.fillStyle=C.muted;x7.font=`700 17px ${F}`;x7.fillText(l,pxx+30+vw,y+52);return pxx+w+14;},76);
 const gx=300,cw=(1004-gx-6*10)/7,gy=y+140;last7.forEach((d,i)=>{x7.fillStyle=C.muted;x7.font=`700 22px ${F}`;x7.textAlign='center';x7.fillText(new Date(d.d+'T12:00:00Z').toLocaleDateString('en-CA',{weekday:'short',timeZone:'UTC'}),gx+i*(cw+10)+cw/2,gy);x7.textAlign='left';});
 hs.forEach((u,j)=>{const ry=gy+24+j*(cw+12);x7.fillStyle=C.white;x7.font=`800 28px ${F}`;x7.fillText(fit(x7,shortU(u),210),76,ry+cw/2+10);last7.forEach((d,i)=>{const k=(per.get(d.d)||new Map()).get(u)||0,bx=gx+i*(cw+10);x7.fillStyle=k?`rgba(214,242,107,${.18+.82*k/hmx})`:C.card;x7.beginPath();x7.roundRect(bx,ry,cw,cw,14);x7.fill();if(k){x7.fillStyle=k/hmx>.5?C.bg:C.white;x7.font=`900 26px ${F}`;x7.textAlign='center';x7.fillText(fmt(k),bx+cw/2,ry+cw/2+9);x7.textAlign='left';}});});
 x7.fillStyle=C.muted;x7.font=`600 24px ${F}`;x7.fillText(hs.length?'Number = offers reported for that day':'No dated offers this week yet.',76,gy+40+Math.max(1,hs.length)*(cw+12));foot(x7);
 const slides=await Promise.all([[c1,'Admission rounds'],[c4,'Offer season'],[c5,'First offers'],[c2,'The full week'],[c6,'One big number'],[c7,'Offer heatmap'],[c3,'What averages got in']].map(async([c,t],i)=>{const blob=await new Promise(r=>c.toBlob(r,'image/png'));return {title:t,url:URL.createObjectURL(blob),file:new File([blob],`offer-atlas-${iso}-${i+1}-${t.toLowerCase().replace(/[^a-z]+/g,'-')}.png`,{type:'image/png'})};}));
 recapCarousel(slides,range);}
// ---- Weekly recap: rotating 3D carousel ----
let rc=null;const RC_MS=2000;
function recapCarousel(slides,range){let d=$('#rc-dialog');if(!d){d=document.createElement('dialog');d.id='rc-dialog';d.className='rc-dialog';d.setAttribute('aria-label','Weekly recap images');
  d.innerHTML=`<div class="rc-top"><div><b>Weekly recap</b><span class="rc-range"></span></div><button type="button" class="rc-pause" aria-label="Pause">❚❚</button><button type="button" class="rc-close" aria-label="Close">×</button></div>
  <div class="rc-stage"><div class="rc-ring"></div><button type="button" class="rc-arrow prev" aria-label="Previous image"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15.5 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="rc-arrow next" aria-label="Next image"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8.5 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
  <div class="rc-dots"></div><p class="rc-title"></p><div class="rc-actions"><button type="button" class="db-primary rc-copy">Copy image</button><button type="button" class="db-ghost rc-share">Share…</button></div><div class="rc-dl-row"><span>Download</span><button type="button" class="rc-dl">this image</button><button type="button" class="rc-dlall">all images</button></div><p class="rc-msg" role="status" aria-live="polite"></p><p class="fine rc-note">New images every week · Instagram size (1080×1350)</p>`;
  document.body.appendChild(d);
  d.addEventListener('click',e=>{const t=e.target;if(t===d||t.closest('.rc-close')){d.close();return;}if(t.closest('.rc-arrow.prev')){rcGo(rc.i-1,true);return;}if(t.closest('.rc-arrow.next')){rcGo(rc.i+1,true);return;}if(t.closest('.rc-pause')){rcPause(!rc.paused);return;}
   // Clicking anywhere left or right of the front image (a side image, its shadow, the space beside it) moves one step that way.
   if(t.closest('.rc-stage')){if(!rc.dragged){const on=d.querySelector('.rc-card.on')?.getBoundingClientRect();if(on&&e.clientX<on.left)rcGo(rc.i-1,true);else if(on&&e.clientX>on.right)rcGo(rc.i+1,true);}return;}const dot=t.closest('[data-rc-dot]');if(dot){rcGo(+dot.dataset.rcDot,true);return;}
   const s=rc.slides[rc.i];if(t.closest('.rc-dl')){const a=document.createElement('a');a.href=s.url;a.download=s.file.name;a.click();}
   if(t.closest('.rc-dlall'))rc.slides.forEach((x,k)=>setTimeout(()=>{const a=document.createElement('a');a.href=x.url;a.download=x.file.name;a.click();},k*400));
   if(t.closest('.rc-copy'))rcCopy(s);
   if(t.closest('.rc-share'))rcShare(s);});
  d.addEventListener('close',()=>clearInterval(rc?.timer));
  d.addEventListener('keydown',e=>{if(e.key==='ArrowRight')rcGo(rc.i+1,true);if(e.key==='ArrowLeft')rcGo(rc.i-1,true);});
  const stage=d.querySelector('.rc-stage');stage.addEventListener('mouseenter',()=>{rc.hover=true;});stage.addEventListener('mouseleave',()=>{rc.hover=false;});
  let drag=null;const step=()=>Math.max(70,(stage.querySelector('.rc-card')?.offsetWidth||300)*.45);
  stage.addEventListener('pointerdown',e=>{if(e.button>0)return;drag={x:e.clientX,pts:[[e.clientX,performance.now()]],touch:e.pointerType!=='mouse'};rc.dragged=false;rc.hold=true;});
  stage.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(!rc.dragged&&Math.abs(dx)<8)return;if(!rc.dragged){rc.dragged=true;stage.classList.add('dragging');}drag.pts.push([e.clientX,performance.now()]);if(drag.pts.length>6)drag.pts.shift();rcLayout(rc.i-dx/step());});
  // Finger swipes (phone) travel as far as you flick: a long fast swipe rotates through several images. A mouse drag moves one image.
  const endDrag=(e,cancel)=>{if(!drag)return;const dd=drag;drag=null;rc.hold=false;stage.classList.remove('dragging');if(!rc.dragged)return;if(cancel){rcLayout();return;}let pos=rc.i-(e.clientX-dd.x)/step();if(dd.touch){const a=dd.pts[0],b=dd.pts[dd.pts.length-1],v=(b[0]-a[0])/Math.max(1,b[1]-a[1]);pos-=v*160/step();const lim=rc.slides.length-1;rcGo(Math.max(rc.i-lim,Math.min(rc.i+lim,Math.round(pos))),true);}else rcGo(Math.max(rc.i-1,Math.min(rc.i+1,Math.round(pos))),true);};
  addEventListener('pointerup',e=>endDrag(e));addEventListener('pointercancel',e=>endDrag(e,true));}
 d.querySelector('.rc-range').textContent=range;
 d.querySelector('.rc-ring').innerHTML=slides.map((s,i)=>`<button type="button" class="rc-card" data-i="${i}" aria-label="${esc(s.title)}"><img src="${s.url}" alt="Weekly recap: ${esc(s.title)}" draggable="false"></button>`).join('');
 d.querySelector('.rc-dots').innerHTML=slides.map((s,i)=>`<button type="button" data-rc-dot="${i}" aria-label="Show ${esc(s.title)}"></button>`).join('');
 
 clearInterval(rc?.timer);rc={slides,i:0,paused:matchMedia('(prefers-reduced-motion: reduce)').matches,hover:false,hold:false,dragged:false};rcLayout();rcPause(rc.paused);
 rc.timer=setInterval(()=>{if(!rc.paused&&!rc.hover&&!rc.hold&&d.open)rcGo(rc.i+1);},RC_MS);if(!d.open)d.showModal();requestAnimationFrame(()=>rcLayout());}
function rcGo(i,user){const n=rc.slides.length;rc.i=(i%n+n)%n;rcLayout();if(user){clearInterval(rc.timer);const d=$('#rc-dialog');rc.timer=setInterval(()=>{if(!rc.paused&&!rc.hover&&!rc.hold&&d.open)rcGo(rc.i+1);},RC_MS);}}
function rcMsg(t){const m=$('#rc-dialog .rc-msg');m.textContent=t;clearTimeout(rcMsg.t);rcMsg.t=setTimeout(()=>{m.textContent='';},4000);}
function rcDownload(s){const a=document.createElement('a');a.href=s.url;a.download=s.file.name;a.click();}
async function rcCopy(s){try{await navigator.clipboard.write([new ClipboardItem({'image/png':s.file})]);rcMsg('Copied. Paste it into a post or message.');return true;}catch{rcDownload(s);rcMsg("This browser can't copy images, so it downloaded instead.");return false;}}
async function rcShare(s){const cancelled=e=>e&&e.name==='AbortError';
 try{if(navigator.share&&navigator.canShare?.({files:[s.file]})){await navigator.share({files:[s.file],title:'Offer Atlas weekly recap'});return;}}catch(e){if(cancelled(e))return;}
 try{if(navigator.share){await navigator.share({title:'Offer Atlas weekly recap',text:'Weekly admissions recap from Offer Atlas',url:location.origin+'/'});return;}}catch(e){if(cancelled(e))return;}
 if(await rcCopy(s))rcMsg("Sharing isn't available here, so the image was copied. Paste it where you want to share.");}
function rcPause(p){rc.paused=p;const b=$('#rc-dialog .rc-pause');b.textContent=p?'▶':'❚❚';b.setAttribute('aria-label',p?'Play':'Pause');}
function rcLayout(pos){if(pos===undefined)pos=rc.i;const d=$('#rc-dialog'),n=rc.slides.length;d.querySelectorAll('.rc-card').forEach((c,i)=>{let o=i-pos;if(o>n/2)o-=n;if(o<-n/2)o+=n;const a=Math.abs(o);
  const st=d.querySelector('.rc-stage'),W=st.clientWidth,cw=c.offsetWidth||360,want=cw*.7+2*cw*.42,k=W?Math.max(.45,Math.min(1,(W/2-cw*.18)/want)):1,dx=Math.sign(o)*(a>=1?cw*.7+(a-1)*cw*.42:a*cw*.7)*k;c.style.transform=`translateX(calc(-50% + ${dx}px)) translateZ(${-a*90}px) rotateY(${o*-28}deg) scale(${1-a*.13})`;c.style.zIndex=String(20-a);c.style.opacity=a>3?'0':String(1-a*.16);c.style.pointerEvents=a>3?'none':'';c.classList.toggle('on',a<.5);c.tabIndex=a<.5?0:-1;});
 d.querySelectorAll('[data-rc-dot]').forEach((b,i)=>b.setAttribute('aria-current',String(i===rc.i)));d.querySelector('.rc-title').textContent=`${rc.i+1} of ${n} · ${rc.slides[rc.i].title}`;}
function var_sp(){const st=$('#rc-dialog .rc-stage'),w=st?.clientWidth||800,cw=st?.querySelector('.rc-card')?.offsetWidth||360;return Math.max(cw*.42,Math.min(cw*.72,w*.2));}
addEventListener('resize',()=>{if($('#rc-dialog')?.open)rcLayout();});
// ---- Events ----------------------------------------------------------------
document.addEventListener('click',e=>{const t=e.target;
 const wp=t.closest('[data-wait-pick]');if(wp){wait.pid=wp.dataset.waitPick;store.set('offeratlas.wait',wait);$('#wait-search').value='';waitSuggest();waitRender();return;}
 if(t.closest('[data-wait-clear]')){wait.pid=null;store.set('offeratlas.wait',wait);waitRender();return;}
 const gi=t.closest('[data-gs]');if(gi){gsGo(+gi.dataset.gs);return;}
 if(t.closest('#search-open')){gsOpen();return;}
 if(t.closest('[data-recap]')){weeklyRecap();return;}
},true);
document.addEventListener('keydown',e=>{const typing=!!e.target?.matches?.('input,textarea,select,[contenteditable]');
 if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();gsOpen();return;}
 if(e.key==='/'&&!typing){e.preventDefault();gsOpen();return;}
 if($('#search-dialog').open&&e.target.id==='gs-input'){if(e.key==='ArrowDown'){e.preventDefault();gsSel=Math.min(gsItems.length-1,gsSel+1);gsDraw();}else if(e.key==='ArrowUp'){e.preventDefault();gsSel=Math.max(0,gsSel-1);gsDraw();}else if(e.key==='Enter'){e.preventDefault();gsGo(gsSel);}}});

// ---- Guides & Changelog tabs (content shared with the standalone pages) ----
const fragLoaded={};
async function loadFragment(view){const el=$('#'+view+'-body');if(!el||fragLoaded[view])return;fragLoaded[view]=true;
 try{const r=await fetch(`${view}/fragment.html`,{cache:'no-cache'});if(!r.ok)throw 0;el.innerHTML=(await r.text()).replace(/<h1>[\s\S]*?<\/h1>/,'').replace(/<p class="pg-sub">[\s\S]*?<\/p>/,'').replace(/<script[\s\S]*?<\/script>/g,'');}
 catch{fragLoaded[view]=false;el.innerHTML=`<p class="fine">Couldn’t load this page. <a href="${view}/">Open it here</a>.</p>`;}}
document.addEventListener('click',e=>{const a=e.target.closest('#guides-view a, #changelog-view a');if(!a)return;const h=a.getAttribute('href')||'';
 if(h.startsWith('#')&&!['#explorer','#compare','#tracker','#catalog','#entering','#sources','#guides','#changelog','#search'].includes(h)){e.preventDefault();document.getElementById(h.slice(1))?.scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(h.startsWith('/#')){e.preventDefault();setView(h.slice(2),true);document.querySelector('.view:not([hidden])')?.scrollIntoView({behavior:'auto',block:'start'});}},true);

// ---- Guides dropdown in the top menu (Admissions guide, Waterloo official data) ----
{const drop=document.querySelector('.nav-drop'),btn=drop?.querySelector('[data-drop]');
 const set=o=>{drop.classList.toggle('open',o);btn.setAttribute('aria-expanded',String(o));};
 btn?.addEventListener('click',e=>{e.stopPropagation();set(!drop.classList.contains('open'));});
 document.addEventListener('click',e=>{if(drop&&!drop.contains(e.target))set(false);});
 drop?.addEventListener('keydown',e=>{if(e.key==='Escape'){set(false);btn.focus();}});}
// ---- Phone menu (☰): the tab list folds into a dropdown on narrow screens ----
{const hb=document.querySelector('header.topbar'),mb=document.getElementById('menu-toggle');
 const setMenu=open=>{hb.classList.toggle('menu-open',open);mb.setAttribute('aria-expanded',String(open));};
 mb?.addEventListener('click',e=>{e.stopPropagation();setMenu(!hb.classList.contains('menu-open'));});
 hb?.querySelector('nav')?.addEventListener('click',e=>{if(e.target.closest('[data-view]'))setMenu(false);});
 document.addEventListener('click',e=>{if(hb.classList.contains('menu-open')&&!e.target.closest('header.topbar nav'))setMenu(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hb.classList.contains('menu-open')){setMenu(false);mb.focus();}});}
// ---- Front page cards: quick compare, this week, offer season, key dates ----
let qcPid=null,qcInit=false,qcUser=false;
const qcDefault=()=>{if(pmap.has('OFFICIAL_Waterloo__computer_science')&&(progReports().get('OFFICIAL_Waterloo__computer_science')||[]).some(r=>r.outcome==='Offer'))return 'OFFICIAL_Waterloo__computer_science';let best=null,n=0;for(const [id,rs] of progReports()){const k=rs.filter(r=>r.outcome==='Offer'&&Number.isFinite(r.average)).length;if(k>n&&pmap.has(id)){n=k;best=id;}}return best;};
const KEY_DATES=[{d:'2027-01-15',t:'OUAC equal-consideration date',s:'Ontario university applications (101)'},
 {d:'2027-01-15',t:'UBC application deadline',s:'Most UBC programs'},
 {d:'2027-06-01',t:'Reply to Ontario offers by',s:'Ontario universities’ usual response date'}];
function qcSuggest(){const q=$('#qc-prog').value.trim().toLowerCase(),el=$('#qc-suggest');if(!q||(qcPid&&$('#qc-prog').value===qcLabel(pmap.get(qcPid)))){el.innerHTML='';return;}
 const idx=progReports(),toks=q.split(/\s+/).filter(Boolean);
 const hits=catalogPrograms.filter(p=>!p.isSourceCollection&&idx.has(p.id)&&nickMatch([pname(p),p.university,...(p.aliases||[])].join(' '),toks)).sort((x,y)=>idx.get(y.id).length-idx.get(x.id).length).slice(0,5);
 el.innerHTML=hits.length?hits.map(p=>`<button type="button" data-qc-pick="${esc(p.id)}"><strong>${esc(pname(p))}</strong><span>${esc(p.university)}</span></button>`).join(''):`<p class="fine">No match${ALLY()?'':'. Older programs appear after you load all years.'}</p>`;}
const qcLabel=p=>p?`${pname(p)} · ${p.university.replace(/^University of /,'').split(' · ')[0]}`:'';
function qcRender(){const el=$('#qc-result');if(!el)return;if(!qcUser&&!(qcPid&&pmap.has(qcPid))){qcPid=qcDefault();if(qcPid)$('#qc-prog').value=qcLabel(pmap.get(qcPid));}const p=qcPid&&pmap.get(qcPid);
 if(!p){el.innerHTML='<p class="qc-hint">Pick a program to see where your average lands among reported offers.</p>';return;}
 const t=$('#qc-avg').value.replace(',','.').trim(),avg=parseFloat(t),has=t!==''&&Number.isFinite(avg)&&avg>=50&&avg<=100;
 const offers=(progReports().get(p.id)||[]).filter(r=>r.outcome==='Offer'&&Number.isFinite(r.average)&&r.average<=100).map(r=>r.average).sort((x,y)=>x-y);
 const scope=ALLY()?'all years':`Fall ${CUR()}`;
 if(offers.length<3){el.innerHTML=`<p class="qc-hint">Only ${offers.length} reported offer${offers.length===1?'':'s'} with an average for ${esc(pname(p))} (${scope}).${ALLY()?'':' <button class="db-link" data-archive="load">Load all years</button> for more.'}</p>`;return;}
 const med=median(offers),lo=Math.max(50,Math.floor(Math.min(offers[Math.floor(offers.length*0.1)],has?avg:100))-1),n=100-lo,bins=Array(n).fill(0);
 for(const v of offers)if(v>=lo)bins[Math.min(n-1,Math.floor(v-lo))]++;const mx=Math.max(...bins,1);
 const pct=v=>((v-lo)/n*100).toFixed(1);
 let line=`Median reported offer <strong>${med.toFixed(1)}%</strong> · ${fmt(offers.length)} offers (${scope})`,tag='';
 if(has){const below=offers.filter(v=>v<avg).length+offers.filter(v=>v===avg).length/2,pc=Math.round(below/offers.length*100),[cls,txt]=cmpLabel(pc,offers.length);
  tag=`<span class="cmp-tag ${cls}">${txt}</span>`;line=`Your <strong>${avg}%</strong> is higher than <strong>${pc}%</strong> of ${fmt(offers.length)} reported offers (${scope}). Median <strong>${med.toFixed(1)}%</strong>.`;}
 el.innerHTML=`<div class="qc-head"><strong>${esc(pname(p))}</strong><span>${esc(p.university)}</span></div>${tag}
  <div class="qc-chart" aria-hidden="true">${bins.map(b=>`<i style="height:${Math.max(b?6:0,Math.round(b/mx*100))}%"></i>`).join('')}
  <b class="qc-med" style="left:${pct(med)}%"></b>${has&&avg>=lo?`<b class="qc-you${pct(avg)>70?' flip':''}" style="left:${pct(avg)}%"><span>You</span></b>`:''}</div>
  <div class="qc-axis"><span>${lo}%</span><span>100%</span></div><p class="qc-line">${line}</p>
  <button type="button" class="qc-open" data-qc-open="${esc(p.id)}">Open in Compare →</button>`;}
function qcSetup(){if(qcInit)return;qcInit=true;const avgEl=$('#qc-avg'),progEl=$('#qc-prog');if(!avgEl)return;
 if(cmp.avg!=null)avgEl.value=cmp.avg;
 qcPid=(cmp.programs||[]).find(id=>pmap.has(id))||null;if(qcPid){qcUser=true;progEl.value=qcLabel(pmap.get(qcPid));}
 avgEl.addEventListener('input',()=>{avgEl.value=avgEl.value.replace(/[^0-9.,]/g,'');qcRender();});
 progEl.addEventListener('input',qcSuggest);progEl.addEventListener('focus',()=>{if(qcPid&&progEl.value===qcLabel(pmap.get(qcPid)))progEl.select();});
 document.addEventListener('click',e=>{const b=e.target.closest?.('[data-qc-pick]');if(b){qcPid=b.dataset.qcPick;qcUser=true;progEl.value=qcLabel(pmap.get(qcPid));$('#qc-suggest').innerHTML='';qcRender();return;}
  const o=e.target.closest?.('[data-qc-open]');if(o){const t=avgEl.value.replace(',','.'),v=parseFloat(t);if(Number.isFinite(v))cmp.avg=Math.min(100,Math.round(v*100)/100);
   if(!cmp.programs.includes(o.dataset.qcOpen))cmp.programs.unshift(o.dataset.qcOpen);if(cmp.scope==='cur'&&ALLY())cmp.scope='all';saveCmp();setView('compare',true);document.getElementById('compare-view')?.scrollIntoView({block:'start'});}});}
function weekCard(){const el=$('#hc-week');if(!el)return;const cy=CUR(),today=torDay(Date.now()),start=today-6*864e5,isoStart=new Date(start).toISOString().slice(0,10);
 const wk=reports.filter(r=>r.year===cy).filter(r=>{const t=subTime(r);if(!t)return false;const d=torDay(t);return d>=start&&d<=today;});
 const offers=wk.filter(r=>r.outcome==='Offer'),rej=wk.filter(r=>r.outcome==='Rejected').length;
 const by=new Map();for(const r of offers){const k=r.isSourceCollection?(r.submittedProgram||r.programName)+'|'+r.university:r.program;const e=by.get(k)||{n:0,name:r.isSourceCollection?(r.submittedProgram||r.programName):r.programName,uni:r.university};e.n++;by.set(k,e);}
 const top=[...by.values()].sort((x,y)=>y.n-x.n).slice(0,3);
 const bySchool=new Map();for(const r of offers)bySchool.set(r.university,(bySchool.get(r.university)||0)+1);const schools=[...bySchool].sort((a,b)=>b[1]-a[1]).slice(0,5),smx=Math.max(1,...schools.map(x=>x[1]));
 const firsts=trackerRows().filter(r=>r.cls==='out'&&r.first&&r.first>=isoStart).sort((a,b)=>b.curN-a.curN).slice(0,3);
 el.innerHTML=`<h3>This week</h3><p class="hc-sub">New results in the last 7 days</p>
  <div class="hc-stats"><button type="button" data-wk-open="all"><b>${fmt(wk.length)}</b><span>new results</span></button><button type="button" data-wk-open="offer"><b class="ok">${fmt(offers.length)}</b><span>offers</span></button><button type="button" data-wk-open="rejected"><b class="bad">${fmt(rej)}</b><span>rejections</span></button></div>
  <button type="button" class="recap-stack" data-recap><span class="rs-fan" aria-hidden="true"><span class="rs-post"><i></i><b></b><s><u style="height:40%"></u><u style="height:90%"></u><u style="height:60%"></u></s></span><span class="rs-post"><i></i><b></b><b></b><s><u style="height:70%"></u><u style="height:30%"></u><u style="height:100%"></u></s></span><span class="rs-post"><i></i><b></b><s><u style="height:50%"></u><u style="height:80%"></u><u style="height:20%"></u></s></span></span><span class="rs-text"><strong>This week’s recap</strong><small>7 images · ${dShort(start)}–${dShort(today)}</small></span><em>View →</em></button>
  ${top.length?`<p class="hc-label">Most new offers</p><ol class="hc-list">${top.map(e=>`<li><span class="hc-nm"><b title="${esc(e.name)}">${esc(e.name)}</b><small>${esc(e.uni)}</small></span><em class="hc-plus">+${fmt(e.n)}</em></li>`).join('')}</ol>`:'<p class="fine">Quiet week so far.</p>'}
  ${schools.length?`<p class="hc-label">Who’s sending offers</p><ul class="sender-bars">${schools.map(([u,n])=>`<li><button type="button" data-round-uni="${esc(u)}"><span>${esc(u.replace(/ University$/,'').replace(/^University of /,''))}</span><i style="width:${n/smx*100}%"></i><b>${fmt(n)}</b></button></li>`).join('')}</ul>`:''}
  ${firsts.length?`<p class="hc-label">First offers this week</p><ol class="hc-list">${firsts.map(r=>`<li><span class="hc-nm"><b title="${esc(pname(r.p))}">${esc(pname(r.p))}</b><small>${esc(r.p.university)} · first on ${shortDay(r.first)}</small></span><em class="hc-plus">${fmt(r.curN)}</em></li>`).join('')}</ol>`:''}
  <div class="hc-links"><button type="button" class="hc-link" data-wk-open="all">See all ${fmt(wk.length)} results →</button></div>`;}
// Your favourites in the Offer season card: this year's offers so far, or when they came last year.
// Favourites in the Offer season card. Names, schools and first-offer dates come from data/program-index.json
// (every program, all years; built by tools/build-site.mjs each update), so they are right even when the site has only
// loaded this year's results. The last good details are also kept in this browser (offeratlas.favInfo) as a backup.
let PIDX=null;fetch('data/program-index.json?v=oa91',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j){PIDX=j;try{seasonCard();}catch{}}}).catch(()=>{});
const FAV_INFO_KEY='offeratlas.favInfo';let favInfo=store.get(FAV_INFO_KEY,{})||{};
const idLabel=s=>String(s||'').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
function favMeta(id){const cy=CUR(),x=PIDX?.[id],p=pmap.get(id),old=favInfo[id]||{};let m=null;
 if(x)m={n:x[0],u:x[1],last:x[2]?.[cy-1]||''};
 else if(p){const prev=(progReports().get(id)||[]).filter(r=>r.year===cy-1&&r.outcome==='Offer').map(r=>r.decisionDate).filter(Boolean).sort()[0];m={n:pname(p),u:p.university,last:prev||(ALLY()?'':old.last||'')};}
 if(m){if(m.n!==old.n||m.u!==old.u||m.last!==old.last){favInfo[id]=m;store.set(FAV_INFO_KEY,favInfo);}return m;}
 if(old.n)return old;const k=/^(?:OFFICIAL|REPORTED)_(.+?)__(.+)$/.exec(id),nm=k&&!/^[0-9a-f]{12,}$/.test(k[2])?idLabel(k[2]):'A program no longer listed';return {n:nm,u:k?idLabel(k[1]):'',last:''};}
function favRowsHtml(){if(!favs.length)return '<p class="season-empty">No favourites yet. Tap ☆ next to any program on the chart, a program card or a receipt, and it shows up here.</p>';const cy=CUR(),idx=progReports();
 return `<ul class="hc-season fav-season">${favs.map(id=>{const m=favMeta(id),cur=(idx.get(id)||[]).filter(r=>r.year===cy&&r.outcome==='Offer');
  return `<li><button type="button" class="starter-open fav-open" data-only-program="${esc(id)}" data-explore="true"><span class="hc-nm"><b title="${esc(m.n)}">${esc(m.n)}</b><small>${esc(m.u)}${!cur.length&&m.last?' · last year '+shortDay(m.last):''}</small></span>${cur.length?`<em class="go">✓ ${fmt(cur.length)} offer${cur.length===1?'':'s'}</em>`:'<em class="wait">Not yet</em>'}</button>${favBtn(id)}</li>`;}).join('')}</ul>${favs.length>1?`<button type="button" class="fav-chart-all" data-fav-chart>Show all ${favs.length} on the chart <span aria-hidden="true">→</span></button>`:''}`;}
// Toggle between the most-reported programs and your favourites. Your choice is remembered; until you choose, the card
// shows Favourites whenever you have any.
const SEASON_VIEW_KEY='offeratlas.seasonView';
const seasonView=()=>{const v=store.get(SEASON_VIEW_KEY,null);return v==='top'||v==='fav'?v:(favs.length?'fav':'top');};
function seasonToggle(view){return `<div class="season-toggle" role="tablist" aria-label="Which programs to show"><button type="button" role="tab" data-season-view="top" aria-selected="${view==='top'}">Most reported</button><button type="button" role="tab" data-season-view="fav" aria-selected="${view==='fav'}">★ Favourites${favs.length?`<b class="season-n" aria-label="${favs.length} favourites">${favs.length}</b>`:''}</button></div>`;}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-season-view]');if(!b)return;store.set(SEASON_VIEW_KEY,b.dataset.seasonView);seasonCard();document.querySelector(`[data-season-view="${b.dataset.seasonView}"]`)?.focus();});
// "Newest schools to start": tap a school to see every Fall offer reported for it so far (each opens its receipt).
function starterDialog(uni){const cy=CUR(),today=todayISO();const rs=reports.filter(r=>r.year===cy&&r.outcome==='Offer'&&r.university===uni&&r.decisionDate&&r.decisionDate<=today).sort((a,b)=>b.decisionDate.localeCompare(a.decisionDate)||(b.average||0)-(a.average||0));if(!rs.length)return;const d=roundEl();
 d.innerHTML=`<div class="rd-head"><div><p class="eyebrow">Fall ${cy} · first offer ${esc(shortDay(rs.at(-1).decisionDate))}</p><h2>${esc(uni)}</h2><p class="rd-sub"><b>${fmt(rs.length)}</b> offer${rs.length===1?'':'s'} reported so far. Tap one to see its receipt.</p></div><button type="button" class="pill-button" data-rd-close>Close</button></div>
 <ul class="rd-list st-list">${rs.map(r=>`<li><button type="button" data-record="${esc(r.id)}"><span><strong>${esc(r.programName)}</strong><small>${esc(shortDay(r.decisionDate))}${r.sourceType?' · '+esc(r.sourceType):''}</small></span><b>${Number.isFinite(r.average)?esc(r.averageLabel)+'%':'—'}</b></button></li>`).join('')}</ul>
 <button type="button" class="pill-button rd-go" data-round-uni="${esc(uni)}">Show ${esc(uni.replace(/ University$/,'').replace(/^University of /,''))} on the chart →</button>`;
 d.showModal();}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-starter-uni]');if(b)starterDialog(b.dataset.starterUni);});
function seasonCard(){const el=$('#hc-season');if(!el)return;const view=seasonView();const rows=trackerRows(),out=rows.filter(r=>r.cls==='out');
 const pop=[...rows].sort((x,y)=>(y.curN+y.prevN)-(x.curN+x.prevN)).slice(0,5);
 const big=[...rows].sort((x,y)=>(y.curN+y.prevN)-(x.curN+x.prevN)).slice(0,20),bigOut=big.filter(r=>r.cls==='out').length;
 const st=new Map();for(const r of reports){if(r.year!==CUR()||r.outcome!=='Offer'||!r.decisionDate||r.decisionDate>todayISO())continue;const e=st.get(r.university)||[r.decisionDate,0];e[0]=r.decisionDate<e[0]?r.decisionDate:e[0];e[1]++;st.set(r.university,e);}
 const starters=[...st].map(([u,[d,n]])=>[u,d,n]).sort((a,b)=>b[1].localeCompare(a[1])).slice(0,4);
 el.innerHTML=`<h3>Offer season</h3><p class="hc-sub"><strong>${fmt(out.length)}</strong> programs have reported Fall ${CUR()} offers so far</p>
  ${ALLY()?`<div class="season-meter" aria-label="${bigOut} of ${big.length} of the most-reported programs have started"><i style="width:${big.length?bigOut/big.length*100:0}%"></i></div><p class="season-cap"><b>${bigOut} of ${big.length}</b> of the most-reported programs (this year and last) have started</p>`:''}
  ${seasonToggle(view)}
  ${view==='fav'?favRowsHtml():`<ul class="hc-season">${pop.map(r=>`<li><span class="hc-nm"><b title="${esc(pname(r.p))}">${esc(pname(r.p))}</b><small>${esc(r.p.university)}${r.cls!=='out'&&r.pFirst?' · last year '+shortDay(r.pFirst):''}</small></span>${r.cls==='out'?`<em class="go">✓ ${fmt(r.curN)} offer${r.curN===1?'':'s'}</em>`:`<em class="wait">${r.pFirst?'Not yet':'—'}</em>`}</li>`).join('')}</ul>`}
  <p class="hc-label">Newest schools to start</p><ul class="hc-season">${starters.map(([u,d,n])=>`<li><button type="button" class="starter-open" data-starter-uni="${esc(u)}" aria-label="See the ${fmt(n)} offer${n===1?'':'s'} reported for ${esc(u)}"><span class="hc-nm"><b>${esc(u)}</b><small>${fmt(n)} offer${n===1?'':'s'} reported so far ›</small></span><em class="go">since ${shortDay(d)}</em></button></li>`).join('')}</ul>
  ${ALLY()?'':'<p class="fine">Load all years to see which big programs haven’t started yet. <button class="db-link" data-archive="load">Load all years</button></p>'}
  <button type="button" class="hc-link" data-view="tracker">Open the offer tracker →</button>`;}
// ---- Deadlines (deadlines.json, copied from official university pages) ----
let DL=null;fetch('deadlines.json?v=oa91',{cache:'no-cache'}).then(r=>r.json()).then(j=>{DL=j;datesCard();}).catch(()=>{});
const kdVersion=()=>{try{return new URLSearchParams(location.search).get('kd')||localStorage.getItem('offeratlas.kd')||'a';}catch{return 'a';}};
const dlDays=d=>Math.round((Date.parse(d+'T12:00:00Z')-Date.parse(todayISO()+'T12:00:00Z'))/864e5);
const dlDate=(d,y)=>new Intl.DateTimeFormat('en-CA',{weekday:'short',month:'short',day:'numeric',...(y?{year:'numeric'}:{}),timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const dlSorted=()=>{const it=DL?.items||[],up=it.filter(x=>x.date&&dlDays(x.date)>=0).sort((p,q)=>p.date.localeCompare(q.date));return {up,tbd:it.filter(x=>!x.date),past:it.filter(x=>x.date&&dlDays(x.date)<0).sort((p,q)=>q.date.localeCompare(p.date))};};
const dlCount=x=>{if(!x.date)return '<div class="hc-count tbd"><b>?</b><span>TBA</span></div>';const n=dlDays(x.date);return `<div class="hc-count${n<0?' past':n<=7?' soon':''}"><b>${n<0?'✓':n===0?'!':fmt(n)}</b><span>${n<0?'passed':n===0?'today':n===1?'day':'days'}</span></div>`;};
const dlRow=(x,link)=>`<li>${dlCount(x)}<div class="hc-dt"><strong>${esc(x.school)} · ${esc(x.program)}</strong><span class="hc-when">${x.date?dlDate(x.date,link):'Date not posted yet'}</span><small>${esc(x.task)}${x.note?' · '+esc(x.note):''}${link&&x.url?` · <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Official page ↗</a>`:''}</small></div></li>`;
let kdTab='dl',otPid=null,otUser=false;
function datesCard(){const el=$('#hc-dates');if(!el)return;const v=kdVersion();if(kdTab==='ot')return otCard(el);
 if(!DL){el.innerHTML='<h3>Key dates</h3><p class="hc-sub">Loading deadlines…</p>';return;}
 const {up,tbd}=dlSorted(),list=[...up,...tbd],head=kdTabs()+`<p class="hc-sub">Upcoming ${esc(DL.cycle)} deadlines</p>`,
  foot=`<button type="button" class="hc-link" data-dl-all>See all ${DL.items.length} deadlines →</button>`;
 if(v==='b'&&list.length>3){const rows=list.map(x=>dlRow(x)).join('');
  el.innerHTML=head+`<div class="dl-scroll" style="--dur:${Math.max(18,list.length*4)}s"><ul class="hc-dates dl-run">${rows}</ul><ul class="hc-dates dl-run" aria-hidden="true">${rows}</ul></div>`+foot;}
 else el.innerHTML=head+`<ul class="hc-dates">${list.slice(0,3).map(x=>dlRow(x)).join('')}</ul>`+foot;
 const bar=$('#dl-bar');if(bar){bar.hidden=v!=='c';if(v==='c'){const items=list.map(x=>`<button type="button" class="dl-item" data-dl-all><b>${x.date?(dlDays(x.date)===0?'Today':fmt(dlDays(x.date))+(dlDays(x.date)===1?' day':' days')):'TBA'}</b>${esc(x.school)} · ${esc(x.program)}: ${esc(x.task)}<span>${x.date?dlDate(x.date):'not posted yet'}</span></button>`).join('');
  bar.innerHTML=`<span class="dl-tag">⏰ Deadlines</span><div class="dl-viewport"><div class="dl-track" style="--dur:${Math.max(40,list.length*7)}s">${items}${items.replace(/<button /g,'<button tabindex="-1" aria-hidden="true" ')}</div></div>`;}}}

const kdTabs=()=>`<div class="kd-tabs" role="tablist"><button type="button" role="tab" data-kd-tab="dl" aria-selected="${kdTab==='dl'}">Deadlines</button><button type="button" role="tab" data-kd-tab="ot" aria-selected="${kdTab==='ot'}">Offer timing</button></div>`;
const otWindow=p=>(DL?.offerWindows||[]).find(w=>w.match&&w.match.inst.includes(p.institutionId)&&(!w.match.name||w.match.name.some(n=>pname(p).toLowerCase().includes(n))));
const MONTHS_FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
function otFacts(p){const rs=progReports().get(p.id)||[],cy=CUR(),today=todayISO();
 const prev=rs.filter(r=>r.year===cy-1&&r.outcome==='Offer'&&r.decisionDate).map(r=>r.decisionDate).sort();
 const cur=rs.filter(r=>r.year===cy&&r.outcome==='Offer'&&r.decisionDate&&r.decisionDate<=today).map(r=>r.decisionDate).sort();
 const byM={};for(const d of prev){const m=Number(d.slice(5,7))-1;byM[m]=(byM[m]||0)+1;}const peak=Object.entries(byM).sort((x,y)=>y[1]-x[1])[0];
 return {prevFirst:prev[0]||null,prevN:prev.length,peak:peak?MONTHS_FULL[peak[0]]:null,peakN:peak?peak[1]:0,curFirst:cur[0]||null,curN:cur.length};}
function otCard(el){if(!otUser&&!(otPid&&pmap.has(otPid)))otPid=qcDefault();const p=otPid&&pmap.get(otPid);
 el.innerHTML=kdTabs()+`<p class="hc-sub">When offers usually come out</p><div class="ot-pick"><input id="ot-prog" type="search" autocomplete="off" placeholder="Program, e.g. uw cs" value="${p?esc(qcLabel(p)):''}" aria-label="Program for offer timing"><div id="ot-suggest" class="qc-suggest"></div></div><div id="ot-result">${p?otResult(p):'<p class="qc-hint">Pick a program.</p>'}</div><button type="button" class="hc-link" data-ot-all>All official offer windows →</button>`;}
function otResult(p){const w=otWindow(p),f=otFacts(p),cy=CUR();
 const off=w?`<li><span class="ot-k">Official</span><span><b>${esc(w.window)}</b><small>${esc(w.detail)} <a href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">Source ↗</a></small></span></li>`:`<li><span class="ot-k">Official</span><span><b>No dates published</b><small>${esc(p.university)} doesn’t publish an offer window. Ontario applicants hear back by May 28.</small></span></li>`;
 const last=ALLY()?(f.prevN?`<li><span class="ot-k">Fall ${cy-1}</span><span><b>First offer ${date(f.prevFirst).replace(/, \d{4}$/,'')}</b><small>Most offers came in ${f.peak} (${f.peakN} of ${f.prevN} reported)</small></span></li>`:`<li><span class="ot-k">Fall ${cy-1}</span><span><b>No dated offers reported</b></span></li>`)
  :`<li><span class="ot-k">Fall ${cy-1}</span><span><small>Load all years to see when offers came last year. <button class="db-link" data-archive="load">Load all years</button></small></span></li>`;
 const now=f.curN?`<li><span class="ot-k">Fall ${cy}</span><span><b class="ot-go">✓ ${fmt(f.curN)} offer${f.curN===1?'':'s'} reported</b><small>First on ${date(f.curFirst).replace(/, \d{4}$/,'')}</small></span></li>`:`<li><span class="ot-k">Fall ${cy}</span><span><b>None reported yet</b></span></li>`;
 return `<div class="qc-head"><strong>${esc(pname(p))}</strong><span>${esc(p.university)}</span></div><ul class="ot-list">${off}${last}${now}</ul><p class="ot-note">Past years are self-reported dates, not official.</p>`;}
function otSuggest(){const inp=$('#ot-prog'),el=$('#ot-suggest');if(!inp||!el)return;const q=inp.value.trim().toLowerCase();if(!q||(otPid&&inp.value===qcLabel(pmap.get(otPid)))){el.innerHTML='';return;}
 const idx=progReports(),toks=q.split(/\s+/).filter(Boolean);const hits=catalogPrograms.filter(p=>!p.isSourceCollection&&idx.has(p.id)&&nickMatch([pname(p),p.university,...(p.aliases||[])].join(' '),toks)).sort((x,y)=>idx.get(y.id).length-idx.get(x.id).length).slice(0,5);
 el.innerHTML=hits.length?hits.map(p=>`<button type="button" data-ot-pick="${esc(p.id)}"><strong>${esc(pname(p))}</strong><span>${esc(p.university)}</span></button>`).join(''):'<p class="fine">No match.</p>';}
function otRenderAll(){const d=$('#ot-dialog');if(!d||!DL)return;$('#ot-list').innerHTML=(DL.offerWindows||[]).map(w=>`<li><div><strong>${esc(w.school)}</strong> · <span>${esc(w.scope)}</span></div><b>${esc(w.window)}</b><small>${esc(w.detail)} <a href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">Source ↗</a></small></li>`).join('');}
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-kd-tab]');if(t){kdTab=t.dataset.kdTab;datesCard();$(`[data-kd-tab="${kdTab}"]`)?.focus();return;}
 const pk=e.target.closest?.('[data-ot-pick]');if(pk){otPid=pk.dataset.otPick;otUser=true;datesCard();return;}
 if(e.target.closest?.('[data-ot-all]')){const d=$('#ot-dialog');if(d){otRenderAll();d.showModal();}}if(e.target.closest?.('[data-ot-close]'))$('#ot-dialog')?.close();});
document.addEventListener('input',e=>{if(e.target.id==='ot-prog')otSuggest();});
function dlRenderAll(){const d=$('#dl-dialog');if(!d||!DL)return;const q=$('#dl-search').value.trim().toLowerCase(),m=x=>!q||nickMatch([x.school,x.program,x.task].join(' '),q);
 const {up,tbd,past}=dlSorted(),sec=(t,arr)=>arr.filter(m).length?`<h3>${t}</h3><ul class="hc-dates dl-all">${arr.filter(m).map(x=>dlRow(x,true)).join('')}</ul>`:'';
 $('#dl-list').innerHTML=(sec('Coming up',up)+sec('Not posted yet',tbd)+sec('Passed',past))||'<p class="fine">No deadlines match. Try a school name like “waterloo” or “ubc”.</p>';
 $('#dl-checked').textContent=`Copied from official university pages, last checked ${dlDate(DL.checked,true)}. Dates can change, so always confirm on the linked page.`;}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-dl-all]')){const d=$('#dl-dialog');if(d&&DL){$('#dl-search').value='';dlRenderAll();d.showModal();}}if(e.target.closest?.('[data-dl-close]'))$('#dl-dialog')?.close();});
document.addEventListener('input',e=>{if(e.target.id==='dl-search')dlRenderAll();});

// ---- "This week" drill-down: summary first, then every result with its source ----
const wkVersion=()=>'a';  // pop-up version chosen
let wkFilter={outcome:'all',q:'',prog:null},wkShown=30;
function wkReports(){const cy=CUR(),today=torDay(Date.now()),start=today-6*864e5;
 return reports.filter(r=>r.year===cy).map(r=>[r,subTime(r)]).filter(([,t])=>{if(!t)return false;const d=torDay(t);return d>=start&&d<=today;}).sort((x,y)=>y[1]-x[1]);}
const wkKey=r=>r.isSourceCollection?(r.submittedProgram||r.programName)+'|'+r.university:r.program;
const wkName=r=>r.isSourceCollection?(r.submittedProgram||r.programName):r.programName;
const wkOutcome=o=>o==='Offer'?'offer':o==='Rejected'?'rejected':'other';
// Short labels so big counts always fit above a bar: 1,234 -> 1.2k
const wkShort=n=>n>=10000?Math.round(n/1000)+'k':n>=1000?(n/1000).toFixed(1).replace(/\.0$/,'')+'k':String(n);
function wkSummary(all){const today=torDay(Date.now()),days=[...Array(7)].map((_,i)=>today-(6-i)*864e5);
 const per=days.map(d=>{const rs=all.filter(([,t])=>torDay(t)===d);return {d,o:rs.filter(([r])=>r.outcome==='Offer').length,x:rs.filter(([r])=>r.outcome!=='Offer').length};});
 const mx=Math.max(1,...per.map(p=>p.o+p.x)),dayName=d=>new Intl.DateTimeFormat('en-CA',{weekday:'short',timeZone:'UTC'}).format(new Date(d+12*36e5));
 const offers=all.filter(([r])=>r.outcome==='Offer').length,rej=all.filter(([r])=>r.outcome==='Rejected').length,other=all.length-offers-rej;
 const by=new Map();for(const [r] of all)if(r.outcome==='Offer'){const k=wkKey(r),e=by.get(k)||{k,n:0,name:wkName(r),uni:r.university};e.n++;by.set(k,e);}
 const top=[...by.values()].sort((x,y)=>y.n-x.n).slice(0,6);
 const sch=new Map();for(const [r] of all)sch.set(r.university,(sch.get(r.university)||0)+1);const topS=[...sch.entries()].sort((x,y)=>y[1]-x[1]).slice(0,5);
 const avgs=all.map(([r])=>r.average).filter(v=>Number.isFinite(v)&&v<=100);
 return `<div class="wk-sum">
  <div class="wk-chips">${[['all','All',all.length],['offer','Offers',offers],['rejected','Rejections',rej],['other','Other',other]].map(([k,l,n])=>`<button type="button" class="wk-chip${wkFilter.outcome===k?' on':''} ${k}" data-wk-out="${k}"><b>${fmt(n)}</b>${l}</button>`).join('')}</div>
  <div class="wk-grid">
   <div><h4>Results per day</h4><div class="wk-bars">${per.map(p=>{const n=p.o+p.x;return `<div class="wk-bar" title="${fmt(n)} results (${fmt(p.o)} offers)"><em>${wkShort(n)}</em><div class="wk-stack" style="--h:${(n/mx).toFixed(3)}">${p.o?`<i class="o" style="flex:${p.o}"></i>`:''}${p.x?`<i class="x" style="flex:${p.x}"></i>`:''}</div><span>${dayName(p.d)}</span></div>`;}).join('')}</div>
    ${avgs.length?`<p class="wk-fine">Median reported average this week: <b>${median(avgs).toFixed(1)}%</b> (${fmt(avgs.length)} with a number)</p>`:''}</div>
   <div><h4>Most new offers</h4><ol class="wk-top">${top.map(e=>`<li><button type="button" data-wk-prog="${esc(e.k)}" class="${wkFilter.prog===e.k?'on':''}"><span><b>${esc(e.name)}</b><small>${esc(e.uni)}</small></span><em>+${e.n}</em></button></li>`).join('')}</ol></div>
   <div><h4>Busiest schools</h4><ol class="wk-top">${topS.map(([u,n])=>`<li><span><b>${esc(u)}</b></span><em>${n}</em></li>`).join('')}</ol></div>
  </div></div>`;}
function wkTable(all){let rows=all;if(wkFilter.outcome!=='all')rows=rows.filter(([r])=>wkOutcome(r.outcome)===wkFilter.outcome);if(wkFilter.prog)rows=rows.filter(([r])=>wkKey(r)===wkFilter.prog);
 if(wkFilter.q)rows=rows.filter(([r])=>nickMatch([wkName(r),r.university].join(' '),wkFilter.q));
 const when=t=>{const d=Math.round((torDay(Date.now())-torDay(t))/864e5);return d===0?'Today':d===1?'Yesterday':new Intl.DateTimeFormat('en-CA',{weekday:'short',month:'short',day:'numeric',timeZone:'America/Toronto'}).format(new Date(t));};
 const show=rows.slice(0,wkShown);
 return `<div class="wk-tools"><input type="search" id="wk-q" placeholder="Filter by program or school, e.g. “uw cs”" value="${esc(wkFilter.q)}" aria-label="Filter this week's results">${wkFilter.prog||wkFilter.outcome!=='all'||wkFilter.q?'<button type="button" class="wk-clear" data-wk-clear>Clear filters</button>':''}<span class="wk-count">${fmt(rows.length)} result${rows.length===1?'':'s'}</span></div>
  <div class="wk-table" role="table">${show.map(([r,t])=>`<button type="button" class="wk-row" data-record="${r.id}" role="row"><span class="wk-when">${when(t)}</span><span class="wk-prog"><b>${esc(wkName(r))}</b><small>${esc(r.university)}</small></span><span class="wk-avg">${esc(r.averageLabel||'—')}${/^[\d.]+$/.test(String(r.averageLabel||''))?'%':''}</span><span class="wk-out ${wkOutcome(r.outcome)}">${esc(r.outcome)}</span><span class="wk-go">Details →</span></button>`).join('')||'<p class="fine">No results match.</p>'}</div>
  ${rows.length>wkShown?`<button type="button" class="pill-button wk-more" data-wk-more>Show ${fmt(Math.min(50,rows.length-wkShown))} more</button>`:''}
  <p class="wk-src">Each result opens its details card with a link to the exact spreadsheet row. Sources: ${datasets.filter(d=>d.year===CUR()||String(d.id).startsWith('BC')).filter((d,i,arr)=>arr.findIndex(x=>x.spreadsheetId===d.spreadsheetId)===i).map(d=>`<a href="${esc(String(d.url).split('#')[0])}" target="_blank" rel="noopener noreferrer">${esc(String(d.title).replace(/ \(Responses\)/,'').slice(0,60))} ↗</a>`).join(' · ')}. Self-reported and unverified.</p>`;}
function wkBody(){const all=wkReports();return wkSummary(all)+`<h4 class="wk-h">All results this week</h4>`+wkTable(all);}
function wkOpen(){const v=wkVersion();wkShown=30;
 if(v==='b'){const p=$('#wk-panel');if(!p)return;p.hidden=false;p.innerHTML=`<div class="wk-head"><div><h3>This week in detail</h3><p class="hc-sub">${wkRange()}</p></div><button type="button" class="dialog-close" data-wk-close aria-label="Close">×</button></div>`+wkBody();p.scrollIntoView({behavior:'smooth',block:'start'});}
 else{const d=$('#wk-dialog');if(!d)return;$('#wk-dbody').innerHTML=wkBody();$('#wk-range').textContent=wkRange();if(!d.open)d.showModal();}}
const wkRange=()=>{const t=torDay(Date.now()),f=x=>new Intl.DateTimeFormat('en-CA',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(x+12*36e5));return `New results ${f(t-6*864e5)} – ${f(t)} · self-reported`;};
function wkRefresh(){const v=wkVersion(),host=v==='b'?$('#wk-panel'):$('#wk-dbody');if(!host||(v==='b'&&host.hidden))return;const keepQ=document.activeElement?.id==='wk-q';
 if(v==='b'){const head=host.querySelector('.wk-head').outerHTML;host.innerHTML=head+wkBody();}else host.innerHTML=wkBody();
 if(keepQ){const q=$('#wk-q');q.focus();q.setSelectionRange(q.value.length,q.value.length);}}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
 if(t.closest('[data-wk-open]')){wkFilter={outcome:t.closest('[data-wk-open]').dataset.wkOpen||'all',q:'',prog:null};wkOpen();return;}
 const o=t.closest('[data-wk-out]');if(o){wkFilter.outcome=o.dataset.wkOut;wkShown=30;wkRefresh();return;}
 const p=t.closest('[data-wk-prog]');if(p){wkFilter.prog=wkFilter.prog===p.dataset.wkProg?null:p.dataset.wkProg;wkShown=30;wkRefresh();return;}
 if(t.closest('[data-wk-clear]')){wkFilter={outcome:'all',q:'',prog:null};wkRefresh();return;}
 if(t.closest('[data-wk-more]')){wkShown+=50;wkRefresh();return;}
 if(t.closest('[data-wk-close]')){const d=$('#wk-dialog');if(d?.open)d.close();const pn=$('#wk-panel');if(pn&&!pn.hidden){pn.hidden=true;$('#hc-week')?.scrollIntoView({block:'center'});}}});
document.addEventListener('input',e=>{if(e.target.id==='wk-q'){wkFilter.q=e.target.value.trim().toLowerCase();wkShown=30;wkRefresh();}});

function heroCards(){try{youSetup();roundsCard();weekCard();seasonCard();datesCard();}catch(err){console.warn('front page cards',err);}}

// ---- Keyboard navigation for every program picker: ↑/↓ to move, Enter to pick, Esc to close ----
const KB_PICKERS={'qc-prog':'qc-suggest','cmp-search':'cmp-suggest','wait-search':'wait-suggest','ot-prog':'ot-suggest'};
function kbItems(box){return [...box.querySelectorAll('button')].filter(b=>b.offsetParent!==null);}
document.addEventListener('keydown',e=>{const box=KB_PICKERS[e.target?.id]&&document.getElementById(KB_PICKERS[e.target.id]);if(!box)return;
 const items=kbItems(box);if(!items.length){if(e.key==='Escape')box.innerHTML='';return;}
 let i=items.findIndex(b=>b.classList.contains('kb-active'));
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();i=e.key==='ArrowDown'?(i+1)%items.length:(i<=0?items.length-1:i-1);
  items.forEach((b,k)=>{b.classList.toggle('kb-active',k===i);b.setAttribute('aria-selected',String(k===i));});items[i].scrollIntoView({block:'nearest'});}
 else if(e.key==='Enter'){e.preventDefault();(items[i>=0?i:0]).click();}
 else if(e.key==='Escape'){box.innerHTML='';}});
// the first suggestion is highlighted as soon as the list appears, so Enter picks it straight away
new MutationObserver(ms=>{for(const m of ms){const box=m.target;if(!Object.values(KB_PICKERS).includes(box.id))continue;const items=kbItems(box);if(items.length&&!box.querySelector('.kb-active')){items[0].classList.add('kb-active');items[0].setAttribute('aria-selected','true');}}})
 .observe(document.body,{childList:true,subtree:true});

function all(){syncYearsToggle();progIndex=null;indexData();controls();picker();render();catalog();sources();credits();freshness();fresh();heroCards();if(!$('#compare-view').hidden){compareRender();cmpSuggest();}if(!$('#tracker-view').hidden){trackerRender();waitRender();}}
$('#reload').addEventListener('click',async()=>{const ok=await loadSnapshot();all();notify(ok?'Loaded the latest saved data.':'Saved data unavailable. Please try again.');});
$('#evidence-dialog').addEventListener('close',()=>writeUrl());
const filtersBox=$('.filters');if(PHONE.matches)filtersBox.classList.add('collapsed');
$('#filters-toggle').addEventListener('click',()=>{const c=filtersBox.classList.toggle('collapsed');$('#filters-toggle').setAttribute('aria-expanded',String(!c));$('#filters-toggle').textContent=c?'Show filters':'Hide filters';});
let phoneMode=PHONE.matches,resizeTimer;const modeCheck=()=>{if(PHONE.matches!==phoneMode){phoneMode=PHONE.matches;averages(lastRows);}};PHONE.addEventListener('change',modeCheck);addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(modeCheck,200);});
applyTheme();matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);$('#theme-toggle').addEventListener('click',()=>{const t=store.get('offeratlas.theme','light');store.set('offeratlas.theme',THEMES[(THEMES.indexOf(t)+1)%3]);applyTheme();});
$('#cmp-avg').addEventListener('input',e=>{gcOnce('compare-average');const t=e.target.value.replace(',','.').replace(/[^0-9.]/g,'');if(t!==e.target.value.replace(',','.'))e.target.value=t;const n=parseFloat(t);cmp.avg=t===''||!Number.isFinite(n)?null:Math.min(100,Math.round(n*100)/100);e.target.classList.toggle('bad',Number.isFinite(n)&&(n>100||n<0));saveCmp();compareRender();});$('#cmp-avg').addEventListener('blur',e=>{e.target.value=cmp.avg??'';e.target.classList.remove('bad');});$('#cmp-scope').addEventListener('change',e=>{cmp.scope=e.target.value;saveCmp();if(cmp.scope!=='cur'&&!ALLY())requestArchive({quiet:true});compareRender();});$('#cmp-search').addEventListener('input',cmpSuggest);
for(const id of ['trk-search','trk-sort','trk-status'])$('#'+id).addEventListener(id==='trk-search'?'input':'change',()=>{trkLimit=60;trackerRender();});$('#trk-more').addEventListener('click',()=>{trkLimit+=60;trackerRender();});$('#close-share').addEventListener('click',()=>$('#share-dialog').close());
$('#wait-search').addEventListener('input',waitSuggest);$('#wait-date').addEventListener('change',e=>{wait.date=e.target.value;store.set('offeratlas.wait',wait);waitRender();});$('#gs-input').addEventListener('input',gsSearch);$('#close-search').addEventListener('click',()=>$('#search-dialog').close());
$('#copy-view')?.addEventListener('click',()=>copyText(urlFor(filters,null),'Link to this view copied'));
for(const id of ['avg-lo','avg-hi'])$('#'+id).addEventListener('input',()=>{let a=+$('#avg-lo').value,b=+$('#avg-hi').value;if(a>b){if(id==='avg-lo')a=b;else b=a;}setRange(a,b);});
$('#avg-presets').addEventListener('click',e=>{const b=e.target.closest('[data-avg]');if(!b)return;const [x,y]=b.dataset.avg.split('-').map(Number);setRange(x,y);});
window.addEventListener('hashchange',()=>setView(location.hash.slice(1)));window.addEventListener('popstate',()=>{setView(location.hash.slice(1)||'explorer');document.querySelector('.view:not([hidden])')?.scrollIntoView({behavior:'auto',block:'start'});});initEntering();all();setView(location.hash.slice(1)||'explorer');
(async()=>{const url=readUrl(),sp=new URLSearchParams(location.search);banner('hidden');const ok=await loadSnapshot();if(url.filters)filters={...baseFilters(),...url.filters};else{const sp0=savedPicks();if(sp0.length)filters.programs=sp0;}all();if(!ok)return;
 const cy=String(archiveInfo.currentYear||2027),needPicks=!url.filters&&rawPicks().some(id=>!pmap.has(id)),needAll=prefGet()==='always'||needPicks||(url.filters&&url.filters.year!==cy)||(url.receipt&&!rmap.has(url.receipt));
 if(needAll){const was=filters.year;await requestArchive({quiet:true});if(!url.filters&&(prefGet()==='always'||needPicks)){filters.year='All';const sp1=savedPicks();if(sp1.length)filters.programs=sp1;sync();picker();render();}else if(url.filters){filters={...baseFilters(),...url.filters};sync();picker();render();}}else if(prefGet()!=='cur')banner('prompt');syncYearsToggle();picksReady=true;
 if(url.receipt&&rmap.has(url.receipt)){setView('explorer');evidence(url.receipt);}
 if(sp.get('cp')){const id=sp.get('cp');if(!pmap.has(id)||!(progReports().get(id)||[]).some(r=>r.year===CUR())){if(!ALLY())await requestArchive({quiet:true});if(cmp.scope==='cur')cmp.scope='recent';}if(!cmp.programs.includes(id))cmp.programs.unshift(id);saveCmp();setView('compare');}
 if(sp.get('share')){const id=sp.get('share');if(!ALLY())await requestArchive({quiet:true});setView('explorer');shareProgram(id);}})();

/* Phone only: search bar pinned to the bottom while the "Averages by program" chart is on screen.
   It fades to see-through while you scroll and comes back when you touch it. */
(()=>{const panel=$('#average-panel');if(!panel)return;
 const bar=document.createElement('div');bar.className='bsearch idle';bar.hidden=true;
 bar.innerHTML=`<div class="bsearch-list" hidden></div><div class="bsearch-box"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="bsearch-tag" hidden></span><input type="search" enterkeyhint="search" autocomplete="off" aria-label="Find a school or program in the chart"><button type="button" class="bsearch-x" aria-label="Clear" hidden>✕</button></div>`;
 document.body.appendChild(bar);
 const inp=bar.querySelector('input'),list=bar.querySelector('.bsearch-list'),tag=bar.querySelector('.bsearch-tag'),clr=bar.querySelector('.bsearch-x');
 const phone=matchMedia('(max-width:760px)');let onScreen=false,idleT=0;
 const short=u=>u.replace(/^University of /,'').replace(/ University$/,'');
 const words=t=>t.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
 function pool(){return filterReports({...filters,university:'All',query:'',programs:[]}).filter(r=>!r.isSourceCollection);}
 function hits(q){const ws=words(q),rows=pool(),u=new Map(),p=new Map();
  for(const r of rows){u.set(r.university,(u.get(r.university)||0)+1);const k=r.university+'\u0001'+r.programName;p.set(k,(p.get(k)||0)+1);}
  const ok=(text)=>!ws.length||ws.every(w=>nickMatch(text,[w])||(NICK[w]===undefined&&words(text).some(x=>x.startsWith(w))));
  const S=[...u].filter(([n])=>ok(n)).sort((a,b)=>b[1]-a[1]),P=[...p].map(([k,c])=>{const [n,pr]=k.split('\u0001');return [n,pr,c];}).filter(([n,pr])=>ok(pr+' '+n)).sort((a,b)=>b[2]-a[2]);
  return {S:q?S.slice(0,4):S.slice(0,6),P:q?P.slice(0,6):[]};}
 const badge=n=>`<i>${esc(short(n).replace(/[^A-Z]/g,'').slice(0,3)||short(n).slice(0,2))}</i>`;
 function show(){const q=inp.value.trim(),{S,P}=hits(q);
  list.innerHTML=(S.length?`<p>${q?'Schools':'Schools with the most results'}</p>`+S.map(([n,c])=>`<button type="button" data-u="${esc(n)}">${badge(n)}<span>${esc(n)}<small>${fmt(c)} result${c===1?'':'s'}</small></span></button>`).join(''):'')
   +(P.length?`<p>Programs</p>`+P.map(([n,pr,c])=>`<button type="button" data-u="${esc(n)}" data-p="${esc(pr)}">${badge(n)}<span>${esc(pr)}<small>${esc(short(n))} · ${fmt(c)} result${c===1?'':'s'}</small></span></button>`).join(''):'')
   +(!S.length&&!P.length?`<p class="none">No results yet for “${esc(q)}”${ALLY()?'':' in Fall '+esc(filters.year)}. Try a nickname like “mac”, “uoft” or “laurier bba”.</p>`:'');
  list.hidden=false;}
 function hide(){list.hidden=true;}
 function state(){const u=filters.university,q=filters.query;tag.hidden=u==='All'&&!q;tag.innerHTML=tag.hidden?'':`${esc(q?q+' · '+short(u):short(u))}<button type="button" aria-label="Show all schools">✕</button>`;
  inp.placeholder=u==='All'?'Find a school or program':'Search '+short(u)+' programs';clr.hidden=!inp.value;}
 function pick(u,p){filters.university=u;filters.query=p||'';inp.value='';hide();inp.blur();sync();render();state();panel.scrollIntoView({block:'start',behavior:'smooth'});}
 function wake(){bar.classList.remove('idle');clearTimeout(idleT);idleT=0;}
 function rest(){clearTimeout(idleT);idleT=setTimeout(()=>{idleT=0;if(document.activeElement!==inp&&list.hidden)bar.classList.add('idle');},1800);}
 function place(){bar.hidden=!(phone.matches&&onScreen);if(bar.hidden)hide();}
 new IntersectionObserver(es=>{const was=onScreen;onScreen=es.some(e=>e.isIntersecting);place();if(onScreen&&!was){wake();rest();}},{threshold:0.05}).observe(panel);
 phone.addEventListener?.('change',place);
 addEventListener('scroll',()=>{if(document.activeElement!==inp&&list.hidden&&!idleT){bar.classList.add('idle');}},{passive:true});
 bar.addEventListener('pointerdown',wake);
 inp.addEventListener('focus',()=>{wake();show();});inp.addEventListener('input',()=>{clr.hidden=!inp.value;show();});
 inp.addEventListener('keydown',e=>{if(e.key==='Escape'){inp.value='';hide();inp.blur();rest();}if(e.key==='Enter'){const b=list.querySelector('button');if(b)b.click();}});
 inp.addEventListener('blur',()=>setTimeout(()=>{if(!bar.contains(document.activeElement)){hide();rest();}},150));
 clr.addEventListener('click',()=>{inp.value='';clr.hidden=true;inp.focus();show();});
 list.addEventListener('click',e=>{const b=e.target.closest('button[data-u]');if(b)pick(b.dataset.u,b.dataset.p);});
 tag.addEventListener('click',e=>{if(e.target.closest('button'))pick('All','');});
 document.addEventListener('pointerdown',e=>{if(!bar.contains(e.target)){hide();rest();}});
 const old=window.__oaAfter;document.addEventListener('oa:rendered',state);state();
 setInterval(()=>{if(!bar.hidden)state();},1500);
})();
(()=>{const ex=$('#explorer-view'),hc=document.querySelector('.hero-cards'),ap=$('#average-panel'),fr=document.querySelector('section.fresh');if(ex&&hc)hc.before(ex);if(ex&&fr){ex.before(fr);const d=document.querySelector('aside.disclaimer');if(d)fr.after(d);}if(ap&&hc){ap.after(hc);hc.classList.add('in-results');}})();
(()=>{const hc=document.querySelector('.hero-cards');if(!hc||hc.querySelector('.hc-tabs'))return;const tabs=[['week','This week','#hc-week'],['season','Season','#hc-season'],['dates','Deadlines','#hc-dates']];
 const bar=document.createElement('div');bar.className='hc-tabs';bar.setAttribute('role','tablist');bar.innerHTML=tabs.map(([k,l],i)=>`<button type="button" role="tab" data-hc-tab="${k}" aria-selected="${i===0}">${l}</button>`).join('');hc.prepend(bar);hc.dataset.tab='week';
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-hc-tab]');if(!b)return;hc.dataset.tab=b.dataset.hcTab;bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));});})();
