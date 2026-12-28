
"use strict";
const COURSES=["MTH 101","GST 101","GST 103","ENT 101","CHM 101","PHY 101","CSC 101","BIO 101"];
const SCHEDULE=[
["MTH 101 — Set theory","CHM 101 — Physical quantities and errors"],
["BIO 101 — Introduction and classification","PHY 101 — Dimensions, units and conversions"],
["MTH 101 — Real numbers","GST 101 — Morphemes and speech sounds"],
["CHM 101 — Atomic structure","BIO 101 — Diversity and classification"],
["PHY 101 — Kinematics","CSC 101 — Introduction and computer components"],
["MTH 101 — Mathematical induction","CHM 101 — States of matter"],
["BIO 101 — Cytology","ENT 101 — Introduction and basic concepts"],
["CHM 101 — Mole concept","PHY 101 — Motion in one dimension"],
["MTH 101 — Sequences and series","GST 103 — Library use"],
["BIO 101 — Reproduction","CSC 101 — Application areas"],
["PHY 101 — Vectors","CHM 101 — Atomic masses and stoichiometry"],
["MTH 101 — Polynomials","GST 101 — Suprasegmental features and phrases"],
["BIO 101 — Interrelationships of organisms","PHY 101 — Vectors and fundamental laws"],
["CHM 101 — Acids, bases and salts","GST 103 — Serials, references, services and intellectual property"],
["MTH 101 — Binomial theorem","CHM 101 — Bonding and intermolecular forces"],
["BIO 101 — Heredity","PHY 101 — Newton's laws, statics, dynamics and friction"],
["MTH 101 — Matrices and determinants","GST 101 — Listening, brainstorming and essay writing"],
["CHM 101 — Equilibrium and thermodynamics","BIO 101 — Evolution"],
["PHY 101 — Conservation laws","CSC 101 — Networking and data communication"],
["MTH 101 — Complex numbers and circle measure","GST 103 — Book anatomy, citation and referencing"],
["BIO 101 — Ecology and biological life cycle","CHM 101 — Chemical kinetics and nuclear chemistry"],
["PHY 101 — Space, time and Galilean invariance","CHM 101 — Colligative properties"],
["CHM 101 — Redox","BIO 101 — Revision"],
["PHY 101 — Relativity","MTH 101 — Revision"],
["GST 101 — Concord, question tags and vocabulary","CSC 101 — Operating systems"],
["GST 103 — Software, databases and information sources","ENT 101 — Lecture-note revision"],
["CSC 101 — Word, spreadsheets, PowerPoint and graphics","PHY 101 — Gravitation, work and energy"],
["GST 101 — Reading, comprehension, note-taking and word formation","GST 103 — Online searching, conservation and ICT"],
["MTH 101 — Past questions","CHM 101 — Past questions"],
["BIO 101 — Past questions","PHY 101 — Past questions"],
["MTH 101 — Difficult calculations","CHM 101 — Difficult calculations"],
["BIO 101 — Difficult topics","PHY 101 — Difficult calculations"],
["GST 101 + GST 103 — Past questions","CSC 101 — Past questions"],
["ENT 101 — Past questions and notes","MTH 101 — Mock practice"],
["CHM 101 + BIO 101 — Final recall","PHY 101 — Final recall and formula review"]
];
const KEY="medStudyV5";
const OLD_KEYS=["studyCommandCentreV1"];
const $=id=>document.getElementById(id);
const blankState=()=>({version:6,startDate:Date.now(),days:{},seconds:0,notesByCourse:{},flashcards:[],questions:[],reminders:{morning:"06:00",night:"21:30"},activeCourse:"ALL"});
let state;
try{state=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){state=null}
if(!state){
 state=blankState();
 for(const k of OLD_KEYS){try{const old=JSON.parse(localStorage.getItem(k)||"null");if(old){state.startDate=old.startDate||state.startDate;state.days=old.days||{};state.seconds=old.seconds||0;state.reminders=old.reminders||state.reminders;if(old.notes)state.notesByCourse["ALL"]=old.notes;break;}}catch(e){}}
}
state={...blankState(),...state};
state.days=state.days||{};state.notesByCourse=state.notesByCourse||{};state.flashcards=state.flashcards||[];state.questions=state.questions||[];state.reminders=state.reminders||{morning:"06:00",night:"21:30"};
let selectedDay=calcDay();let timerLeft=1500,timerId=null,timerRunning=false,audioCtx=null,alarmInterval=null,activePdfUrl=null,timerEndsAt=0,timerLastTick=0;
let flashQueue=[],flashIndex=0,quizQueue=[],quizIndex=0,quizCorrect=0;
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));$("saveStatus").textContent="Saved on this device";}catch(e){$("saveStatus").textContent="Storage is full — export a backup and remove large notes.";}}
function calcDay(){return Math.min(34,Math.max(0,Math.floor((Date.now()-(state.startDate||Date.now()))/86400000)));}
function dayData(d){if(!state.days[d])state.days[d]={checks:[false,false],complete:false};if(!Array.isArray(state.days[d].checks))state.days[d].checks=[false,false];return state.days[d];}
function completedDays(){return Object.values(state.days).filter(x=>x.complete).length;}
function completedTasks(){return Object.values(state.days).reduce((n,x)=>n+(x.checks||[]).filter(Boolean).length,0);}
function currentStreak(){let n=0;const today=calcDay();let i=today;if(!state.days[i]?.complete)i--;for(;i>=0;i--){if(state.days[i]?.complete)n++;else break;}return n;}
function renderStats(){
 const d=completedDays(),t=completedTasks();$("daysDone").textContent=d+"/35";$("tasksDone").textContent=t+"/70";$("streak").textContent=currentStreak();$("hours").textContent=((state.seconds||0)/3600).toFixed(1)+"h";$("progressBar").style.width=(d/35*100)+"%";$("progressText").textContent=`${d} of 35 days complete • ${Math.round(d/35*100)}% mission progress • ${t} of 70 sessions checked`;
}
function setDay(d){selectedDay=Math.max(0,Math.min(34,d));renderDay();}
function renderDay(){
 $("daySelect").value=String(selectedDay);
 const item=dayData(selectedDay);
 $("dayTasks").innerHTML=SCHEDULE[selectedDay].map((x,i)=>`<div class="task"><input type="checkbox" id="session${i}" ${item.checks[i]?"checked":""}><label for="session${i}"><span class="note">${i===0?"MORNING • 6:00–7:30 AM":"NIGHT • 9:30–11:00 PM"}</span><strong>${escapeHTML(x)}</strong></label><span class="tag">90 min</span></div>`).join("");
 SCHEDULE[selectedDay].forEach((_,i)=>$("session"+i).addEventListener("change",e=>{const x=dayData(selectedDay);x.checks[i]=e.target.checked;x.complete=x.checks.every(Boolean);save();renderStats();renderDayGrid();$("dayStatus").textContent=x.complete?"Both sessions checked — day completed.":"Session progress saved."; }));
 $("dayStatus").textContent=item.complete?"Both sessions checked — day completed.":`${item.checks.filter(Boolean).length}/2 sessions checked.`;
 $("completeDay").textContent=item.complete?"Mark day incomplete":"Complete this day";
}
function renderDayGrid(){
 $("allDays").innerHTML=SCHEDULE.map((_,i)=>`<button class="day-chip ${state.days[i]?.complete?"done":""} ${i===selectedDay?"current":""}" data-day="${i}">Day ${i+1}${state.days[i]?.complete?" ✓":""}</button>`).join("");
 document.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{setDay(+b.dataset.day);$("daySelect").scrollIntoView({block:"nearest",behavior:"smooth"});});
}
function fillCourseSelects(){
 const opts=COURSES.map(c=>`<option>${c}</option>`).join("");
 ["notesCourse","flashCourse","bankCourse","quizCourse"].forEach(id=>$(id).innerHTML=opts);
 $("notesCourse").insertAdjacentHTML("afterbegin",'<option value="ALL">General notes</option>');
 $("notesCourse").value=state.notesCourse||"ALL";
}
function renderCourses(){
 $("courseGrid").innerHTML=COURSES.map(c=>`<button class="course" data-course="${c}"><b>${c}</b><small>${state.questions.filter(q=>q.course===c).length} questions • ${state.flashcards.filter(f=>f.course===c).length} cards</small></button>`).join("");
 document.querySelectorAll("[data-course]").forEach(b=>b.onclick=()=>{state.activeCourse=b.dataset.course;$("docSelect").value="";renderPdfList();$("bankCourse").value=b.dataset.course;$("quizCourse").value=b.dataset.course;$("flashCourse").value=b.dataset.course;});
}
function renderNotes(){const key=$("notesCourse").value||"ALL";$("notes").value=state.notesByCourse[key]||"";}
$("notesCourse").onchange=()=>{state.notesCourse=$("notesCourse").value;renderNotes();save();};
$("notes").oninput=()=>{const key=$("notesCourse").value||"ALL";state.notesByCourse[key]=$("notes").value;save();$("notesStatus").textContent="Saved just now.";};
$("clearNotes").onclick=()=>{const key=$("notesCourse").value||"ALL";if(confirm("Clear notes for "+key+"?")){state.notesByCourse[key]="";save();renderNotes();}};

$("daySelect").innerHTML=SCHEDULE.map((_,i)=>`<option value="${i}">Day ${i+1}</option>`).join("");
$("daySelect").onchange=()=>setDay(+$("daySelect").value);
$("prevDay").onclick=()=>setDay(selectedDay-1);$("nextDay").onclick=()=>setDay(selectedDay+1);$("todayDay").onclick=()=>setDay(calcDay());
$("completeDay").onclick=()=>{const x=dayData(selectedDay);x.complete=!x.complete;if(x.complete)x.checks=[true,true];else x.checks=[false,false];save();renderStats();renderDay();renderDayGrid();};
$("clearDay").onclick=()=>{if(confirm("Clear both session checks for Day "+(selectedDay+1)+"?")){state.days[selectedDay]={checks:[false,false],complete:false};save();renderStats();renderDay();renderDayGrid();}};

$("minutes").onchange=()=>{timerLeft=Math.max(1,Math.min(180,+$("minutes").value||25))*60;showClock();};
$("timerPreset").onchange=()=>{$("minutes").value=$("timerPreset").value;timerLeft=+$("minutes").value*60;showClock();};
function showClock(){$("clock").textContent=String(Math.floor(timerLeft/60)).padStart(2,"0")+":"+String(timerLeft%60).padStart(2,"0");}
function playTone(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!audioCtx)audioCtx=new AC();if(audioCtx.state==="suspended")audioCtx.resume();const now=audioCtx.currentTime;[0,.32,.64].forEach((o,i)=>{const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type="sine";osc.frequency.value=i===1?1046:880;gain.gain.setValueAtTime(.0001,now+o);gain.gain.exponentialRampToValueAtTime(.2,now+o+.02);gain.gain.exponentialRampToValueAtTime(.0001,now+o+.23);osc.connect(gain);gain.connect(audioCtx.destination);osc.start(now+o);osc.stop(now+o+.25);});}catch(e){}}
function stopAlarm(){if(alarmInterval)clearInterval(alarmInterval);alarmInterval=null;if(navigator.vibrate)navigator.vibrate(0);$("stopAlarm").classList.add("hidden");}
function startAlarm(){stopAlarm();$("stopAlarm").classList.remove("hidden");$("timerStatus").textContent="Time is up — alarm ringing. Stop it when ready.";playTone();alarmInterval=setInterval(playTone,1300);if(navigator.vibrate)navigator.vibrate([300,150,300,150,600]);}
$("startTimer").onclick=()=>{if(timerRunning)return;timerRunning=true;timerLastTick=Date.now();timerEndsAt=timerLastTick+timerLeft*1000;$("timerStatus").textContent="Focus session running.";timerId=setInterval(()=>{const now=Date.now();const remaining=Math.max(0,Math.ceil((timerEndsAt-now)/1000));const elapsed=Math.max(0,Math.floor((now-timerLastTick)/1000));timerLastTick=now;timerLeft=remaining;state.seconds=(state.seconds||0)+elapsed;showClock();if(state.seconds%15===0){save();renderStats();}if(timerLeft<=0){clearInterval(timerId);timerRunning=false;timerLeft=0;showClock();save();renderStats();startAlarm();if("Notification"in window&&Notification.permission==="granted")new Notification("Focus session complete",{body:"Your study timer has finished."});}},1000);};
$("pauseTimer").onclick=()=>{if(timerRunning){const now=Date.now();timerLeft=Math.max(0,Math.ceil((timerEndsAt-now)/1000));state.seconds=(state.seconds||0)+Math.max(0,Math.floor((now-timerLastTick)/1000));timerLastTick=now;}clearInterval(timerId);timerRunning=false;$("timerStatus").textContent="Paused.";showClock();save();};
$("resetTimer").onclick=()=>{clearInterval(timerId);timerRunning=false;timerEndsAt=0;stopAlarm();timerLeft=Math.max(1,Math.min(180,+$("minutes").value||25))*60;showClock();$("timerStatus").textContent="Timer reset.";};
$("stopAlarm").onclick=()=>{stopAlarm();$("timerStatus").textContent="Alarm stopped.";};

function connection(){ $("connection").textContent=navigator.onLine?"Online • device-local data":"Offline • device-local mode"; }
addEventListener("online",connection);addEventListener("offline",connection);connection();
if("serviceWorker"in navigator&&/^https?:$/.test(location.protocol)){addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));}

let dbPromise;
function openDB(){if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open("MedStudyPDFStore",1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("pdfs"))db.createObjectStore("pdfs",{keyPath:"id"});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return dbPromise;}
async function dbPut(rec){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction("pdfs","readwrite");tx.objectStore("pdfs").put(rec);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
async function dbGetAll(){const db=await openDB();return new Promise((res,rej)=>{const req=db.transaction("pdfs","readonly").objectStore("pdfs").getAll();req.onsuccess=()=>res(req.result||[]);req.onerror=()=>rej(req.error);});}
async function dbGet(id){const db=await openDB();return new Promise((res,rej)=>{const req=db.transaction("pdfs","readonly").objectStore("pdfs").get(id);req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error);});}
async function dbDelete(id){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction("pdfs","readwrite");tx.objectStore("pdfs").delete(id);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
function fmtSize(bytes){return bytes<1048576?(bytes/1024).toFixed(0)+" KB":(bytes/1048576).toFixed(1)+" MB";}
let builtInDocs=[];
async function loadBuiltInCatalogue(){
 try{const r=await fetch('./study-library.json');if(!r.ok)throw new Error('Catalogue unavailable');builtInDocs=await r.json();}
 catch(e){builtInDocs=[];$('builtInCount').textContent='Catalogue unavailable';$('builtInList').innerHTML='<p class="note">Built-in catalogue could not load. You can still upload PDFs manually.</p>';}
}
async function addBuiltInPdf(id){
 const d=builtInDocs.find(x=>x.id===id);if(!d)return;
 const btn=document.querySelector(`[data-addbuiltin="${id}"]`);if(btn){btn.disabled=true;btn.textContent='Downloading…';}
 try{const response=await fetch(d.path);if(!response.ok)throw new Error('Download failed ('+response.status+')');const blob=await response.blob();if(blob.type&&blob.type!=='application/pdf'&&!d.name.toLowerCase().endsWith('.pdf'))throw new Error('File is not a PDF');
 await dbPut({id:'builtin-'+d.id,name:d.title+'.pdf',size:blob.size,blob,course:d.course,text:'',added:Date.now(),builtIn:true});
 $('pdfStatus').textContent=d.title+' added to this device. Extract its text to use it with the AI study tools.';
 await renderPdfList();
 }catch(e){$('pdfStatus').textContent='Could not add '+d.title+': '+e.message;if(btn){btn.disabled=false;btn.textContent='Add to this device';}}
}
async function renderPdfList(){
 try{const files=await dbGetAll();$('pdfCount').textContent=files.length+' documents on this device';const filtered=state.activeCourse&&state.activeCourse!=='ALL'?files.filter(f=>!f.course||f.course===state.activeCourse):files;
 $('pdfList').innerHTML=filtered.length?filtered.map(f=>`<div class="file-row"><div style="min-width:0"><b>${escapeHTML(f.name)}</b><div class="note">${fmtSize(f.size)} • ${escapeHTML(f.course||'Uncategorised')} • ${f.text?'Text extracted':'Text not extracted'}${f.builtIn?' • Built-in material':''}</div></div><div class="file-actions"><button data-openpdf="${f.id}">Open</button><button data-extractpdf="${f.id}">${f.text?'Re-extract':'Extract text'}</button><button data-downloadpdf="${f.id}">Save</button><button class="danger" data-deletepdf="${f.id}">Remove</button></div></div>`).join(''):'<p class="note">No PDFs added to this device yet. Choose from the built-in catalogue below or upload your own.</p>';
 $('docSelect').innerHTML='<option value="">Choose extracted PDF</option>'+files.filter(f=>f.text).map(f=>`<option value="${f.id}">${escapeHTML(f.name)}</option>`).join('');
 document.querySelectorAll('[data-openpdf]').forEach(b=>b.onclick=()=>openPdf(b.dataset.openpdf));document.querySelectorAll('[data-extractpdf]').forEach(b=>b.onclick=()=>extractPdf(b.dataset.extractpdf));document.querySelectorAll('[data-downloadpdf]').forEach(b=>b.onclick=()=>downloadPdf(b.dataset.downloadpdf));document.querySelectorAll('[data-deletepdf]').forEach(b=>b.onclick=()=>removePdf(b.dataset.deletepdf));
 const installed=new Set(files.map(f=>f.id));const cat=state.activeCourse&&state.activeCourse!=='ALL'?builtInDocs.filter(d=>d.course===state.activeCourse):builtInDocs;
 $('builtInCount').textContent=builtInDocs.length+' included';$('builtInList').innerHTML=cat.map(d=>{const id='builtin-'+d.id;const done=installed.has(id);return `<div class="file-row"><div style="min-width:0"><b>${escapeHTML(d.title)}</b><div class="note">${escapeHTML(d.course)} • ${fmtSize(d.size)} • ${done?'Added to this device':'Available to add'}</div></div><div class="file-actions"><button data-addbuiltin="${d.id}" ${done?'disabled':''}>${done?'Added':'Add to this device'}</button></div></div>`;}).join('')||'<p class="note">No built-in PDFs for this course.</p>';
 document.querySelectorAll('[data-addbuiltin]').forEach(b=>b.onclick=()=>addBuiltInPdf(b.dataset.addbuiltin));
 }catch(e){$('pdfStatus').textContent='PDF storage could not be opened in this browser: '+e.message;}
}
$("pdfInput").onchange=async e=>{const files=[...e.target.files||[]];if(!files.length)return;$("pdfStatus").textContent="Saving PDF files…";for(const file of files){if(file.type!=="application/pdf"&&!file.name.toLowerCase().endsWith(".pdf"))continue;try{await dbPut({id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random(),name:file.name,size:file.size,blob:file,course:state.activeCourse&&state.activeCourse!=="ALL"?state.activeCourse:"",text:"",added:Date.now()});}catch(err){$("pdfStatus").textContent="Could not save "+file.name+". Browser storage may be full.";break;}}e.target.value="";$("pdfStatus").textContent="PDF upload complete. Files stay in this browser on this device.";await renderPdfList();};
async function openPdf(id){try{const f=await dbGet(id);if(!f)return;if(activePdfUrl)URL.revokeObjectURL(activePdfUrl);activePdfUrl=URL.createObjectURL(f.blob);$("pdfDialogTitle").textContent=f.name;$("pdfFrame").src=activePdfUrl;$("pdfDialog").showModal();}catch(e){alert("Could not open PDF: "+e.message);}}
function closePdf(){ $("pdfDialog").close();$("pdfFrame").src="about:blank";if(activePdfUrl)URL.revokeObjectURL(activePdfUrl);activePdfUrl=null;}
$("closePdf").onclick=closePdf;$("pdfDialog").addEventListener("close",()=>{if(activePdfUrl){URL.revokeObjectURL(activePdfUrl);activePdfUrl=null;}});
async function downloadPdf(id){const f=await dbGet(id);if(!f)return;const u=URL.createObjectURL(f.blob),a=document.createElement("a");a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}
async function removePdf(id){if(!confirm("Remove this PDF from this browser?"))return;await dbDelete(id);await renderPdfList();$("pdfStatus").textContent="PDF removed from this device.";}
async function loadPdfJs(){if(window.pdfjsLib)return window.pdfjsLib;return new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";script.onload=()=>{if(!window.pdfjsLib){reject(new Error("PDF reader did not initialise."));return;}window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";resolve(window.pdfjsLib);};script.onerror=()=>reject(new Error("Could not load the PDF text reader. Connect to the internet and try again."));document.head.appendChild(script);});}
async function extractPdf(id){$("pdfStatus").textContent="Preparing PDF text extraction…";try{const f=await dbGet(id);if(!f)return;const pdfjs=await loadPdfJs();const buffer=await f.blob.arrayBuffer();const pdf=await pdfjs.getDocument({data:buffer}).promise;let full="";for(let p=1;p<=Math.min(pdf.numPages,120);p++){const page=await pdf.getPage(p);const content=await page.getTextContent();const line=content.items.map(x=>x.str).join(" ");full+=`\n\n[Page ${p}]\n${line}`;if(full.length>1800000)break;}f.text=full.slice(0,1800000);f.pages=pdf.numPages;await dbPut(f);$("pdfStatus").textContent=`Text extracted from ${Math.min(pdf.numPages,120)} page(s). ${full.length>1800000?"Text was capped to keep storage manageable.":""}`;await renderPdfList();}catch(e){$("pdfStatus").textContent="Text extraction could not finish: "+e.message;}}
async function getSelectedDocument(){const id=$("docSelect").value;if(!id)return null;return await dbGet(id);}
function words(s){return (s.toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!["the","and","for","with","that","this","from","what","when","where","which","into","does","your","about","have","will","are","was","were","use","using","how"].includes(w));}
let lastPrompt="";
$("findPassages").onclick=async()=>{const q=$("docQuestion").value.trim();if(!q){$("helperStatus").textContent="Enter a question first.";return;}try{const doc=await getSelectedDocument();if(!doc||!doc.text){$("helperStatus").textContent="Choose a PDF with extracted text.";return;}const terms=[...new Set(words(q))];const chunks=doc.text.split(/\n(?=\[Page \d+\])/).map(s=>s.trim()).filter(Boolean);const ranked=chunks.map((chunk,i)=>({chunk,i,score:terms.reduce((n,w)=>n+(chunk.toLowerCase().split(w).length-1),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5);if(!ranked.length){$("helperStatus").textContent="No close text match found. Try different words from the topic.";return;}lastPrompt=`Please explain the following question clearly at first-year university level. Use only the supplied passages where possible, identify anything not answered by the passages, and give a simple worked example if relevant.\n\nQuestion: ${q}\n\nSource: ${doc.name}\n\nRelevant PDF passages:\n${ranked.map((x,i)=>`Passage ${i+1}:\n${x.chunk.slice(0,2300)}`).join("\n\n")}`;$("passageResults").classList.remove("hidden");$("passageResults").textContent=ranked.map((x,i)=>`MATCH ${i+1} • ${x.score} keyword hits\n${x.chunk.slice(0,1700)}`).join("\n\n────────────────────────\n\n");$("helperStatus").textContent=`Found ${ranked.length} relevant passage(s) in ${doc.name}. Review them, then copy the prepared question to ChatGPT for a full explanation.`;}catch(e){$("helperStatus").textContent="Could not search this PDF: "+e.message;}};
$("copyStudyPrompt").onclick=async()=>{if(!lastPrompt){$("helperStatus").textContent="Find relevant passages first.";return;}try{await navigator.clipboard.writeText(lastPrompt);$("helperStatus").textContent="Question and matched passages copied. Paste them into ChatGPT for explanation.";}catch(e){$("helperStatus").textContent="Clipboard access was blocked. Select the results and copy manually."; }};

async function selectedAiDocument(){const id=$("docSelect").value;if(!id)return null;const doc=await dbGet(id);return doc&&doc.text?doc:null;}
function makeChatPrompt(action,question,doc){
 const course=state.activeCourse&&state.activeCourse!=="ALL"?state.activeCourse:"Nursing Science";
 const source=doc?("\\n\\nSOURCE PDF: "+doc.name+"\\n\\nSOURCE TEXT (use as primary reference):\\n"+doc.text.slice(0,14000)):"";
 const base="You are a patient first-year university Nursing Science study tutor. Explain concepts in simple steps, define unfamiliar terms, use accurate examples relevant to Nursing and basic medical sciences, and clearly flag anything not supported by the supplied notes. Do not invent facts. Course: "+course+".";
 if(action==="tutor")return base+"\\n\\nHelp me understand this question. Start with the foundation, explain step by step, then give a short recap and one practice question.\\n\\nQUESTION: "+(question||"Explain the selected study material.")+source;
 if(action==="flashcards")return base+"\\n\\nCreate "+(+$("aiCount").value||10)+" useful revision flashcards from the supplied topic/source. Return ONLY valid JSON, no Markdown fences, in this exact shape: {\\"cards\\":[{\\"front\\":\\"question or term\\",\\"back\\":\\"clear answer and explanation\\",\\"topic\\":\\"topic\\"}]}. Make the cards accurate and non-duplicative.\\n\\nTOPIC/REQUEST: "+(question||"Create cards covering the selected PDF.")+source;
 return base+"\\n\\nCreate "+(+$("aiCount").value||10)+" university-level multiple-choice practice questions. Each must have exactly four options and one correct answer. Return ONLY valid JSON, no Markdown fences, in this exact shape: {\\"questions\\":[{\\"question\\":\\"...\\",\\"options\\":[\\"A\\",\\"B\\",\\"C\\",\\"D\\"],\\"correctIndex\\":0,\\"explanation\\":\\"...\\",\\"topic\\":\\"...\\"}]}. correctIndex must be 0, 1, 2 or 3.\\n\\nTOPIC/REQUEST: "+(question||"Create questions covering the selected PDF.")+source;
}
async function prepareForChatGPT(action){
 const question=$("docQuestion").value.trim();let doc=null;
 try{doc=await selectedAiDocument();}catch(e){}
 if(!question&&!doc){$("helperStatus").textContent="Enter a topic/question or select a PDF with extracted text first.";return;}
 const prompt=makeChatPrompt(action,question,doc);
 const chatTab=window.open("https://chatgpt.com/","_blank");
 lastPrompt=prompt;
 $("aiResults").classList.remove("hidden");
 $("aiResults").textContent=action==="tutor"?"Your study prompt is ready. Paste it into the ChatGPT tab to receive your explanation.": "Your generation prompt is ready. Paste it into ChatGPT, then copy its JSON response back into the import box below.";
 $("helperStatus").textContent="Opening ChatGPT and copying your prepared prompt…";
 try{
  await navigator.clipboard.writeText(prompt);
  $("helperStatus").textContent="Prompt copied. In the ChatGPT tab, paste it and send. No API credits are used.";
 }catch(e){
  $("helperStatus").textContent="ChatGPT opened. Clipboard access was blocked; use the Copy prepared prompt button and paste it into ChatGPT.";
 }
 if(!chatTab)$("helperStatus").textContent+=" If the tab did not open, allow pop-ups for this site.";
}
$("askTutor").onclick=()=>prepareForChatGPT("tutor");
$("makeFlashcards").onclick=()=>prepareForChatGPT("flashcards");
$("makeCBT").onclick=()=>prepareForChatGPT("cbt");
$("copyStudyPrompt").onclick=async()=>{
 if(!lastPrompt){$("helperStatus").textContent="Prepare a ChatGPT request first.";return;}
 try{await navigator.clipboard.writeText(lastPrompt);$("helperStatus").textContent="Prepared prompt copied. Paste it into ChatGPT.";}
 catch(e){$("helperStatus").textContent="Clipboard blocked. Use the browser's copy permission or manually select the prompt if shown.";}
};
$("importChatResponse").onclick=()=>{
 const raw=$("chatResponse").value.trim();if(!raw){$("chatImportStatus").textContent="Paste ChatGPT's JSON response first.";return;}
 try{
  const cleaned=raw.replace(/^\u0060{3}(?:json)?\\s*/i,"").replace(/\u0060{3}$/,"").trim();
  const first=cleaned.indexOf("{"),last=cleaned.lastIndexOf("}");
  const parsed=JSON.parse(first>=0?cleaned.slice(first,last+1):cleaned);
  const kind=$("chatImportType").value;
  if(kind==="flashcards"){
   const cards=Array.isArray(parsed.cards)?parsed.cards:[];
   const course=state.activeCourse&&state.activeCourse!=="ALL"?state.activeCourse:"Nursing Science";
   let added=0;cards.forEach(c=>{if(c.front&&c.back){state.flashcards.push({id:Date.now()+Math.random(),course,front:String(c.front).slice(0,500),back:String(c.back).slice(0,1800),topic:String(c.topic||"ChatGPT generated"),source:"ChatGPT Free",due:0,interval:0});added++;}});
   if(!added)throw new Error("No valid cards found. Use the requested JSON format.");
   save();renderFlashList();renderCourses();$("chatImportStatus").textContent=added+" flashcards imported and saved on this device.";
  }else{
   const qs=Array.isArray(parsed.questions)?parsed.questions:[];
   const course=state.activeCourse&&state.activeCourse!=="ALL"?state.activeCourse:"Nursing Science";
   let added=0;qs.forEach(q=>{if(q.question&&Array.isArray(q.options)&&q.options.length===4&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4){state.questions.push({id:Date.now()+Math.random(),course,question:String(q.question),options:q.options.map(String),correctIndex:q.correctIndex,explanation:String(q.explanation||""),answer:"Correct answer: "+q.options[q.correctIndex]+"\\nExplanation: "+(q.explanation||""),topic:q.topic||"ChatGPT generated"});added++;}});
   if(!added)throw new Error("No valid questions found. Ensure each question has four options and correctIndex 0–3.");
   save();renderBank();renderCourses();$("chatImportStatus").textContent=added+" CBT questions imported and saved on this device.";
  }
 }catch(e){$("chatImportStatus").textContent="Could not import response: "+e.message;}
};
function fillReminderFields(){$("morningTime").value=state.reminders.morning||"06:00";$("nightTime").value=state.reminders.night||"21:30";}
$("notifyBtn").onclick=async()=>{if(!("Notification"in window)){alert("Notifications are not supported in this browser.");return;}const p=await Notification.requestPermission();$("reminderStatus").textContent=p==="granted"?"Notifications allowed. Keep the app open for reminder checks.":"Notification permission was not granted.";};
$("saveReminders").onclick=()=>{state.reminders={morning:$("morningTime").value,night:$("nightTime").value};save();$("reminderStatus").textContent="Reminder times saved on this device.";};
$("testReminder").onclick=()=>{if("Notification"in window&&Notification.permission==="granted")new Notification("MedStudy reminder",{body:"This is a test notification."});else $("reminderStatus").textContent="Enable notifications first, then test again.";};
function checkReminders(){if(!("Notification"in window)||Notification.permission!=="granted")return;const now=new Date(),hm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"),k=now.toDateString()+hm;if([state.reminders.morning,state.reminders.night].includes(hm)&&state.lastReminder!==k){state.lastReminder=k;save();new Notification("Time to study",{body:"Your scheduled study session is starting."});}}
setInterval(checkReminders,20000);

document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));["flashTab","questionTab","quizTab","clinicalTab"].forEach(id=>$(id).classList.toggle("hidden",id!==b.dataset.tab));});
function renderFlashList(){const list=state.flashcards;$("flashList").innerHTML=list.length?list.map((f,i)=>`<div class="list-row"><div><b>${escapeHTML(f.front)}</b><div class="note">${escapeHTML(f.course)} • ${f.due&&f.due>Date.now()?"Scheduled for review":"Due now"}</div></div><button class="danger" data-delflash="${i}">Delete</button></div>`).join(""):'<p class="note">No flashcards yet. Add a question and answer above.</p>';document.querySelectorAll("[data-delflash]").forEach(b=>b.onclick=()=>{state.flashcards.splice(+b.dataset.delflash,1);save();renderFlashList();renderCourses();});}
$("addFlash").onclick=()=>{const front=$("flashFront").value.trim(),back=$("flashBack").value.trim();if(!front||!back){alert("Add both the front and answer.");return;}state.flashcards.push({id:Date.now()+Math.random(),course:$("flashCourse").value,front,back,due:0,interval:0});$("flashFront").value="";$("flashBack").value="";save();renderFlashList();renderCourses();};
$("reviewFlash").onclick=()=>{flashQueue=state.flashcards.filter(f=>!f.due||f.due<=Date.now());flashIndex=0;if(!flashQueue.length){alert("No flashcards are due. Add cards or review again later.");return;}$("flashReview").classList.remove("hidden");showFlash();};
function showFlash(){const f=flashQueue[flashIndex];if(!f)return;$("flashPosition").textContent=`Card ${flashIndex+1} of ${flashQueue.length} • ${f.course}`;$("flashPrompt").textContent=f.front;$("flashAnswer").textContent=f.back;$("flashAnswer").classList.add("hidden");$("revealFlash").classList.remove("hidden");}
$("revealFlash").onclick=()=>{$("flashAnswer").classList.remove("hidden");$("revealFlash").classList.add("hidden");};
function gradeFlash(known){const f=flashQueue[flashIndex];if(!f)return;const live=state.flashcards.find(x=>x.id===f.id);if(live){if(known){live.interval=Math.max(1,(live.interval||0)*2||1);live.due=Date.now()+live.interval*86400000;}else{live.interval=0;live.due=Date.now();}}save();flashIndex++;if(flashIndex>=flashQueue.length){$("flashReview").classList.add("hidden");alert("Review session complete.");}else showFlash();renderFlashList();}
$("flashAgain").onclick=()=>gradeFlash(false);$("flashKnown").onclick=()=>gradeFlash(true);$("closeFlash").onclick=()=>$("flashReview").classList.add("hidden");

function renderBank(){const list=state.questions;$("bankCount").textContent=list.length+" questions saved";$("bankList").innerHTML=list.length?list.map((q,i)=>`<details><summary>${escapeHTML(q.course)} • ${escapeHTML(q.question)}</summary><p class="small">${escapeHTML(q.answer)}</p><button class="danger" data-delq="${i}">Delete question</button></details>`).join(""):'<p class="note">No questions saved yet.</p>';document.querySelectorAll("[data-delq]").forEach(b=>b.onclick=()=>{state.questions.splice(+b.dataset.delq,1);save();renderBank();renderCourses();});}
$("addQuestion").onclick=()=>{const question=$("bankQuestion").value.trim(),answer=$("bankAnswer").value.trim();if(!question||!answer){alert("Add both a question and its expected answer.");return;}state.questions.push({id:Date.now()+Math.random(),course:$("bankCourse").value,question,answer});$("bankQuestion").value="";$("bankAnswer").value="";save();renderBank();renderCourses();};
$("startQuiz").onclick=()=>{const course=$("quizCourse").value;quizQueue=state.questions.filter(q=>q.course===course);if(!quizQueue.length){$("quizStatus").textContent="No questions for this course yet. Add some in the Question bank tab.";return;}if($("quizMode").value==="random")quizQueue.sort(()=>Math.random()-.5);quizIndex=0;quizCorrect=0;$("quizBox").classList.remove("hidden");$("quizStatus").textContent=`${quizQueue.length} questions loaded.`;showQuiz();};
function showQuiz(){const q=quizQueue[quizIndex];if(!q)return;$("quizPosition").textContent=`Question ${quizIndex+1} of ${quizQueue.length} • ${quizCorrect} correct`;$("quizPrompt").textContent=q.question;$("quizAnswer").textContent=q.answer;$("quizAnswer").classList.add("hidden");$("quizFeedback").classList.add("hidden");$("quizOptions").innerHTML="";const isMCQ=Array.isArray(q.options)&&q.options.length===4;$("quizOptions").classList.toggle("hidden",!isMCQ);$("showQuizAnswer").classList.toggle("hidden",isMCQ);$("markCorrect").classList.toggle("hidden",isMCQ);$("markWrong").classList.toggle("hidden",isMCQ);if(isMCQ){$("quizOptions").innerHTML=q.options.map((o,i)=>`<button class="secondary" data-answer-index="${i}">${String.fromCharCode(65+i)}. ${escapeHTML(o)}</button>`).join("");document.querySelectorAll("[data-answer-index]").forEach(b=>b.onclick=()=>{if($("quizFeedback").dataset.answered)return;$("quizFeedback").dataset.answered="yes";const chosen=+b.dataset.answerIndex,correct=chosen===q.correctIndex;if(correct)quizCorrect++;document.querySelectorAll("[data-answer-index]").forEach(x=>x.disabled=true);$("quizFeedback").classList.remove("hidden");$("quizFeedback").textContent=(correct?"Correct. ":"Not quite. ")+`Correct answer: ${String.fromCharCode(65+q.correctIndex)}. ${q.options[q.correctIndex]}\n${q.explanation||""}`;$("quizPosition").textContent=`Question ${quizIndex+1} of ${quizQueue.length} • ${quizCorrect} correct`;});}else{$("quizOptions").classList.add("hidden");$("showQuizAnswer").classList.remove("hidden");$("markCorrect").classList.remove("hidden");$("markWrong").classList.remove("hidden");}}
$("showQuizAnswer").onclick=()=>$("quizAnswer").classList.remove("hidden");
function nextQuiz(){quizIndex++;if(quizIndex>=quizQueue.length){$("quizPrompt").textContent=`Test finished. You answered ${quizCorrect} of ${quizQueue.length} MCQ items correctly (manual recall items are self-marked).`;$("quizPosition").textContent="Session complete";$("quizAnswer").classList.add("hidden");$("quizOptions").classList.add("hidden");$("quizFeedback").classList.add("hidden");$("showQuizAnswer").classList.add("hidden");$("markCorrect").classList.add("hidden");$("markWrong").classList.add("hidden");return;}showQuiz();}
$("markCorrect").onclick=()=>{quizCorrect++;nextQuiz();};$("markWrong").onclick=()=>nextQuiz();$("nextQuiz").onclick=()=>nextQuiz();

function backupData(){return {app:"MedStudy Command Centre",version:6,exportedAt:new Date().toISOString(),state};}
function exportBackup(){const blob=new Blob([JSON.stringify(backupData(),null,2)],{type:"application/json"});const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="medstudy-v6-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);$("backupStatus").textContent="Backup downloaded. Keep it somewhere safe.";}
$("exportBtn").onclick=exportBackup;$("backupNow").onclick=exportBackup;
$("restoreInput").onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{const parsed=JSON.parse(await f.text());const incoming=parsed.state||parsed;if(!incoming||typeof incoming!=="object"||!incoming.days)throw new Error("This file is not a MedStudy backup.");if(!confirm("Restore this backup? Current study data will be replaced."))return;const restored={...blankState(),...incoming};restored.flashcards=Array.isArray(incoming.flashcards)?incoming.flashcards:[];restored.questions=Array.isArray(incoming.questions)?incoming.questions:[];restored.notesByCourse=incoming.notesByCourse&&typeof incoming.notesByCourse==="object"?incoming.notesByCourse:{};if(typeof incoming.notes==="string"&&!restored.notesByCourse.ALL)restored.notesByCourse.ALL=incoming.notes;restored.days=incoming.days||{};state=restored;save();location.reload();}catch(err){alert("Restore failed: "+err.message);}finally{e.target.value="";}};
$("exportPDFList").onclick=async()=>{const docs=await dbGetAll();const data=docs.map(f=>({name:f.name,size:f.size,course:f.course||"",textExtracted:!!f.text,pages:f.pages||null}));const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="medstudy-pdf-library-list.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);};

async function init(){
 try{if(navigator.storage?.persist)await navigator.storage.persist();}catch(e){}
 fillCourseSelects();fillReminderFields();renderStats();renderDay();renderDayGrid();renderCourses();renderNotes();renderFlashList();renderBank();await loadBuiltInCatalogue();await renderPdfList();showClock();
}
init().catch(e=>console.error(e));
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(err=>console.warn("Service worker unavailable",err)));}
