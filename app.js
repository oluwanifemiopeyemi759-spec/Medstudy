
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
 document.querySelectorAll("[data-course]").forEach(b=>b.onclick=()=>{state.activeCourse=b.dataset.course;$("docSelect").value="";renderPdfList();$("bankCourse").value=b.dataset.course;$("quizCourse").value=b.dataset.course;$("flashCourse").value=b.dataset.course;syncBioDiagram();renderFlashList();});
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
function playTone(){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!audioCtx)audioCtx=new AC();if(audioCtx.state==="suspended")audioCtx.resume();
  const ctx=audioCtx,t=ctx.currentTime;
  // Original storybook-style fanfare: bright chimes, warm harmony and a lively drum flourish.
  const melody=[{n:784,d:0},{n:988,d:.22},{n:1175,d:.44},{n:1568,d:.72},{n:1319,d:1.02},{n:1175,d:1.25},{n:988,d:1.48},{n:1175,d:1.78},{n:1568,d:2.02}];
  melody.forEach(({n,d})=>{
   const at=t+d;
   [1,2].forEach((harm,k)=>{const o=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter();o.type=k?"sine":"triangle";o.frequency.setValueAtTime(n*harm,at);filter.type="lowpass";filter.frequency.value=k?4200:2600;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(k?.026:.075,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+(k?.65:.42));o.connect(filter);filter.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+(k?.68:.45));});
  });
  // Gentle orchestral chord bed under the fanfare.
  [[392,493.88,587.33],[329.63,392,493.88],[349.23,440,523.25]].forEach((chord,i)=>chord.forEach((hz,k)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=t+i*.72;o.type="sawtooth";o.frequency.value=hz;g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(.012,at+.12);g.gain.exponentialRampToValueAtTime(.0001,at+.78);o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.8);}));
  // Original snare/tom rhythm, synthesized without sampled or copyrighted music.
  const drum=(at,low,high,level)=>{const len=Math.floor(ctx.sampleRate*.24),buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);for(let i=0;i<len;i++){const x=i/len;data[i]=(Math.random()*2-1)*Math.pow(1-x,3);}const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;f.type="bandpass";f.frequency.value=(low+high)/2;f.Q.value=.7;g.gain.setValueAtTime(level,at);g.gain.exponentialRampToValueAtTime(.0001,at+.19);src.connect(f);f.connect(g);g.connect(ctx.destination);src.start(at);src.stop(at+.2);};
  [0,.36,.72,1.08,1.44,1.8,2.16].forEach((d,i)=>drum(t+d, i%2?900:1200,i%2?1800:2400,i%2?.045:.065));
  [0,.72,1.44,2.16].forEach(d=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=t+d;o.type="sine";o.frequency.setValueAtTime(135,at);o.frequency.exponentialRampToValueAtTime(48,at+.2);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.16,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+.24);o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.25);});
 }catch(e){}
}
function stopAlarm(){if(alarmInterval)clearInterval(alarmInterval);alarmInterval=null;if(navigator.vibrate)navigator.vibrate(0);$("stopAlarm").classList.add("hidden");}
function startAlarm(){stopAlarm();$("stopAlarm").classList.remove("hidden");$("timerStatus").textContent="Time is up — alarm ringing. Stop it when ready.";playTone();alarmInterval=setInterval(playTone,2600);if(navigator.vibrate)navigator.vibrate([300,150,300,150,600]);}
$("startTimer").onclick=()=>{if(timerRunning)return;try{if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)audioCtx=new AC();}if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume();}catch(e){}timerRunning=true;timerLastTick=Date.now();timerEndsAt=timerLastTick+timerLeft*1000;$("timerStatus").textContent="Focus session running.";timerId=setInterval(()=>{const now=Date.now();const remaining=Math.max(0,Math.ceil((timerEndsAt-now)/1000));const elapsed=Math.max(0,Math.floor((now-timerLastTick)/1000));timerLastTick=now;timerLeft=remaining;state.seconds=(state.seconds||0)+elapsed;showClock();if(state.seconds%15===0){save();renderStats();}if(timerLeft<=0){clearInterval(timerId);timerRunning=false;timerLeft=0;showClock();save();renderStats();startAlarm();if("Notification"in window&&Notification.permission==="granted")new Notification("Focus session complete",{body:"Your study timer has finished."});}},1000);};
$("pauseTimer").onclick=()=>{if(timerRunning){const now=Date.now();timerLeft=Math.max(0,Math.ceil((timerEndsAt-now)/1000));state.seconds=(state.seconds||0)+Math.max(0,Math.floor((now-timerLastTick)/1000));timerLastTick=now;}clearInterval(timerId);timerRunning=false;$("timerStatus").textContent="Paused.";showClock();save();};
$("resetTimer").onclick=()=>{clearInterval(timerId);timerRunning=false;timerEndsAt=0;stopAlarm();timerLeft=Math.max(1,Math.min(180,+$("minutes").value||25))*60;showClock();$("timerStatus").textContent="Timer reset.";};
$("stopAlarm").onclick=()=>{stopAlarm();$("timerStatus").textContent="Alarm stopped.";};

let cbtBank=[],cbtQueue=[],cbtAnswers={},cbtIndex=0,cbtTimerId=null,cbtEndsAt=0,cbtDurationSeconds=0,cbtStartedAt=0,cbtSubmitting=false;
function formatCbtTime(seconds){const s=Math.max(0,Math.floor(seconds));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
async function loadCbtBank(){
 try{
  const paths=["./question-bank.json","./question-bank-expansion-a.json","./question-bank-expansion-b.json"];
  const responses=await Promise.all(paths.map(path=>fetch(path,{cache:"no-store"})));
  const failed=responses.findIndex(response=>!response.ok);
  if(failed>=0)throw new Error("A question-bank file could not load: "+paths[failed]);
  const payloads=await Promise.all(responses.map(response=>response.json()));
  const combined=payloads.flatMap(data=>Array.isArray(data.questions)?data.questions:[]);
  const seen=new Set();
  cbtBank=combined.filter(q=>{
   if(!q||!q.id||seen.has(q.id)||!q.course||!q.question||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>3||q.answer!==q.options[q.correctIndex]||!q.explanation)return false;
   seen.add(q.id);return true;
  });
  const expected=5000;
  if(cbtBank.length!==expected)throw new Error("Expected "+expected+" validated questions, but "+cbtBank.length+" loaded.");
  const counts={};cbtBank.forEach(q=>counts[q.course]=(counts[q.course]||0)+1);
  $("cbtPoolCount").textContent=cbtBank.length.toLocaleString()+" validated questions loaded across "+Object.keys(counts).length+" courses";
  $("cbtStart").disabled=false;
  $("cbtCourse").addEventListener("change",updateCbtPoolCount);$("cbtQuestionCount").addEventListener("input",updateCbtPoolCount);updateCbtPoolCount();
 }catch(e){cbtBank=[];$("cbtPoolCount").textContent="Question bank could not load: "+e.message;$("cbtStart").disabled=true;}
}
function updateCbtPoolCount(){
 const course=$("cbtCourse").value,available=cbtBank.filter(q=>course==="ALL"||q.course===course).length;
 const requested=Math.max(1,Math.min(6000,Number($("cbtQuestionCount").value)||1));
 $("cbtPoolCount").textContent=available.toLocaleString()+" available for this selection • "+Math.min(available,requested).toLocaleString()+" will be used";
}
function renderCbtNav(){
 const nav=$("cbtNavGrid");
 nav.innerHTML=cbtQueue.map((q,i)=>'<button type="button" class="'+(cbtAnswers[i]!==undefined?"answered ":"")+(i===cbtIndex?"current":"")+'" data-cbtnav="'+i+'" aria-label="Go to question '+(i+1)+'">'+(i+1)+'</button>').join("");
 nav.querySelectorAll("[data-cbtnav]").forEach(b=>b.onclick=()=>{cbtIndex=Number(b.dataset.cbtnav);renderCbtQuestion();});
 $("cbtAnswered").textContent=Object.keys(cbtAnswers).length+" of "+cbtQueue.length+" answered";
}
function renderCbtQuestion(){
 const q=cbtQueue[cbtIndex];if(!q)return;
 $("cbtCourseLabel").textContent=q.course;$("cbtPosition").textContent="Question "+(cbtIndex+1)+" of "+cbtQueue.length;
 $("cbtTopic").textContent=q.topic||q.sourceTitle||"Course question";$("cbtPrompt").textContent=q.question;
 $("cbtOptions").innerHTML=q.options.map((option,i)=>'<button type="button" class="cbt-option '+(cbtAnswers[cbtIndex]===i?"selected":"")+'" data-cbtopt="'+i+'">'+String.fromCharCode(65+i)+'. '+escapeHTML(option)+'</button>').join("");
 $("cbtOptions").querySelectorAll("[data-cbtopt]").forEach(b=>b.onclick=()=>{if(cbtSubmitting)return;cbtAnswers[cbtIndex]=Number(b.dataset.cbtopt);renderCbtQuestion();});
 $("cbtPrev").disabled=cbtIndex===0;$("cbtNext").disabled=false;$("cbtNext").textContent=cbtIndex===cbtQueue.length-1?"Submit & see result →":"Save answer & next →";
 $("cbtProgressBar").style.width=(Object.keys(cbtAnswers).length/cbtQueue.length*100)+"%";renderCbtNav();
}
function startCbtClock(){
 clearInterval(cbtTimerId);cbtEndsAt=Date.now()+cbtDurationSeconds*1000;
 const tick=()=>{const left=Math.max(0,Math.ceil((cbtEndsAt-Date.now())/1000));$("cbtTimer").textContent=formatCbtTime(left);if(left<=0){clearInterval(cbtTimerId);cbtTimerId=null;submitCbt(true);}};
 tick();cbtTimerId=setInterval(tick,1000);
}
function startCbtExam(){
 const course=$("cbtCourse").value,pool=cbtBank.filter(q=>course==="ALL"||q.course===course);
 if(!pool.length){$("cbtPoolCount").textContent="No questions are available for this course.";return;}
 const requested=Math.max(1,Math.min(6000,Math.floor(Number($("cbtQuestionCount").value)||40))),count=Math.min(pool.length,requested);
 $("cbtQuestionCount").value=String(requested);
 if(!count){$("cbtPoolCount").textContent="No valid questions found.";return;}
 cbtQueue=pool.slice();if($("cbtOrder").value==="random"){for(let i=cbtQueue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cbtQueue[i],cbtQueue[j]]=[cbtQueue[j],cbtQueue[i]];}}
 cbtQueue=cbtQueue.slice(0,count);cbtAnswers={};cbtIndex=0;cbtSubmitting=false;
 const durationMinutes=Math.max(1,Math.min(240,Math.floor(Number($("cbtDuration").value)||60)));$("cbtDuration").value=String(durationMinutes);cbtDurationSeconds=durationMinutes*60;cbtStartedAt=Date.now();
 $("cbtResult").classList.add("hidden");$("cbtExam").classList.remove("hidden");
 try{if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)audioCtx=new AC();}if(audioCtx&&audioCtx.state==="suspended")audioCtx.resume();}catch(e){}
 renderCbtQuestion();startCbtClock();$("cbtExam").scrollIntoView({behavior:"smooth",block:"start"});
}
function submitCbt(autoSubmit){
 if(cbtSubmitting||!cbtQueue.length)return;
 if(!autoSubmit&&Object.keys(cbtAnswers).length<cbtQueue.length&&!confirm("Some questions are unanswered. Submit now? Unanswered questions receive zero."))return;
 cbtSubmitting=true;clearInterval(cbtTimerId);cbtTimerId=null;
 const used=Math.min(cbtDurationSeconds,Math.max(0,Math.floor((Date.now()-cbtStartedAt)/1000)));
 let correct=0,unanswered=0;const missed=[];
 cbtQueue.forEach((q,i)=>{const chosen=cbtAnswers[i];if(chosen===undefined)unanswered++;else if(chosen===q.correctIndex)correct++;if(chosen!==q.correctIndex)missed.push({q,i,chosen});});
 const percent=Math.round(correct/cbtQueue.length*100);
 $("cbtScore").textContent=correct+"/"+cbtQueue.length;$("cbtPercent").textContent=percent+"%";$("cbtUnanswered").textContent=unanswered;$("cbtTimeUsed").textContent=formatCbtTime(used);
 $("cbtResultMessage").textContent=(autoSubmit?"Time expired. Your examination was submitted automatically. ":"Examination submitted. ")+(percent>=70?"Good work — review the explanations to strengthen retention.":percent>=50?"Keep practising. Review the missed concepts before your next attempt.":"Use the answer review to revisit the topics, then try another timed attempt.");
 $("cbtReview").innerHTML=missed.length?missed.map(({q,i,chosen})=>'<details class="cbt-review-item"><summary>Q'+(i+1)+' • '+escapeHTML(q.course)+' • '+escapeHTML(q.topic||q.sourceTitle||"Review")+' — '+(chosen===undefined?"Unanswered":"Incorrect")+'</summary><p><b>'+escapeHTML(q.question)+'</b></p><p>Your answer: '+(chosen===undefined?"No answer":escapeHTML(q.options[chosen]))+'</p><p>Correct answer: <b>'+escapeHTML(q.options[q.correctIndex])+'</b></p><p>'+escapeHTML(q.explanation)+'</p><p class="note">Source: '+escapeHTML(q.sourceTitle||q.sourceType||"MedStudy question bank")+(q.page?" • page "+escapeHTML(q.page):"")+'</p></details>').join(""):'<p class="note">Excellent — all answers were correct. No corrections are needed.</p>';
 if(!Array.isArray(state.cbtHistory))state.cbtHistory=[];state.cbtHistory.unshift({date:Date.now(),course:$("cbtCourse").value,count:cbtQueue.length,correct,percent,unanswered,timeUsed:used});state.cbtHistory=state.cbtHistory.slice(0,30);if(!Array.isArray(state.weaknessAttempts))state.weaknessAttempts=[];cbtQueue.forEach((q,i)=>state.weaknessAttempts.push({date:Date.now(),course:q.course||$("cbtCourse").value,topic:q.topic||q.sourceTitle||"General",questionId:q.id||"",correct:cbtAnswers[i]===q.correctIndex,answered:cbtAnswers[i]!==undefined}));state.weaknessAttempts=state.weaknessAttempts.slice(-3000);save();if(typeof renderWeakness==="function")renderWeakness();
 $("cbtExam").classList.add("hidden");$("cbtResult").classList.remove("hidden");if(autoSubmit)startAlarm();$("cbtResult").scrollIntoView({behavior:"smooth",block:"start"});
}
$("cbtStart").onclick=startCbtExam;
$("cbtPrev").onclick=()=>{if(cbtIndex>0){cbtIndex--;renderCbtQuestion();}};
$("cbtNext").onclick=()=>{if(cbtIndex<cbtQueue.length-1){cbtIndex++;renderCbtQuestion();}else submitCbt(false);};
$("cbtSubmit").onclick=()=>submitCbt(false);
$("cbtNewExam").onclick=()=>{$("cbtResult").classList.add("hidden");$("cbtExam").classList.add("hidden");cbtQueue=[];cbtAnswers={};cbtSubmitting=false;$("cbtCourse").focus();};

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
async function extractPdf(id){$("pdfStatus").textContent="Preparing PDF text extraction…";try{const f=await dbGet(id);if(!f)return;const pdfjs=await loadPdfJs();const buffer=await f.blob.arrayBuffer();const pdf=await pdfjs.getDocument({data:buffer}).promise;let full="";for(let p=1;p<=Math.min(pdf.numPages,120);p++){const page=await pdf.getPage(p);const content=await page.getTextContent();const line=content.items.map(x=>x.str).join(" ");full+=`\n\n[Page ${p}]\n${line}`;if(full.length>1800000)break;}const readable=full.replace(/\\[Page\\s+\\d+\\]/gi,"").trim();f.pages=pdf.numPages;if(readable.length<40){f.text="";await dbPut(f);$("pdfStatus").textContent="No selectable text was found. This may be a scanned/image-only PDF; use an OCR-searchable copy before asking the tutor to search it.";await renderPdfList();return;}f.text=full.slice(0,1800000);await dbPut(f);$("pdfStatus").textContent=`Text extracted from ${Math.min(pdf.numPages,120)} page(s). ${full.length>1800000?"Text was capped to keep storage manageable.":""}`;await renderPdfList();}catch(e){$("pdfStatus").textContent="Text extraction could not finish: "+e.message;}}
async function getSelectedDocument(){const id=$("docSelect").value;if(!id)return null;return await dbGet(id);}
function words(s){
 const stop=new Set(["the","and","for","with","that","this","from","what","when","where","which","into","does","your","about","have","will","are","was","were","use","using","how","can","could","would","should","explain","describe","define","give","find","answer","please","course","notes","pdf"]);
 return (String(s||"").toLowerCase().match(/[a-z0-9]{2,}/g)||[]).filter(w=>!stop.has(w));
}
function stemSearchTerm(w){return w.replace(/ies$/,"y").replace(/(ing|edly|ed|es|s)$/,"");}
const SEARCH_SYNONYMS={meaning:["definition","defined","refers"],define:["definition","meaning"],function:["role","purpose","work"],role:["function","purpose"],cause:["reason","factor"],effect:["result","outcome"],process:["mechanism","procedure","steps"],structure:["part","component","organ"],cell:["cytology","organelle","membrane","nucleus"],reproduction:["fertilisation","fertilization","gamete"],heredity:["genetics","gene","allele","inheritance"],classification:["taxonomy","classify","kingdom","species"],entrepreneur:["entrepreneurship","enterprise","business"],business:["enterprise","venture"],market:["customer","consumer","demand"],capital:["fund","finance"],profit:["revenue","income"],risk:["uncertainty","hazard"],innovation:["invention","creative"]};
function splitPdfChunks(text){
 const pages=String(text||"").split(/(?=\[Page\s+\d+\])/i).map(x=>x.trim()).filter(Boolean),out=[];
 pages.forEach((p,i)=>{const m=p.match(/^\[Page\s+(\d+)\]/i),page=m?m[1]:String(i+1),body=p.replace(/^\[Page\s+\d+\]\s*/i,"").replace(/\s+/g," ").trim();
 for(let n=0;n<body.length;n+=920){const t=body.slice(n,n+1100).trim();if(t.length>30)out.push({page,text:t});if(n+1100>=body.length)break;}});
 return out;
}
function rankPdfPassages(query,text){
 const terms=words(query),expanded=new Set(terms);terms.forEach(w=>(SEARCH_SYNONYMS[w]||[]).forEach(x=>expanded.add(x)));
 const chunks=splitPdfChunks(text);
 let ranked=chunks.map((c,i)=>{const body=c.text.toLowerCase(),tokens=new Set(words(body));let hits=0,score=0;
  terms.forEach(w=>{if(tokens.has(w)||tokens.has(stemSearchTerm(w))){hits++;score+=4;}else if(w.length>3&&body.includes(w)){hits++;score+=2;}});
  expanded.forEach(w=>{if(!terms.includes(w)&&(tokens.has(w)||tokens.has(stemSearchTerm(w))))score+=1;});
  if(query.trim().length>5&&body.includes(query.trim().toLowerCase()))score+=8;
  score+=terms.length?3*hits/terms.length:0;return {...c,index:i,hits,score};
 }).sort((x,y)=>y.score-x.score);
 let found=ranked.filter(x=>x.score>0).slice(0,5);
 if(!found.length&&terms.length){
  const grams=v=>{const z=new Set();v.replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim().split(" ").filter(Boolean).forEach(w=>{for(let i=0;i<w.length-2;i++)z.add(w.slice(i,i+3));});return z;};
  const qg=grams(terms.join(" "));
  ranked=ranked.map(x=>{const cg=grams(x.text),n=[...qg].filter(g=>cg.has(g)).length;return {...x,score:n/Math.max(1,qg.size)};}).sort((x,y)=>y.score-x.score);
  found=ranked.filter(x=>x.score>=0.04).slice(0,3);
 }
 return found;
}
let lastPrompt="";
$("findPassages").onclick=async()=>{
 const q=$("docQuestion").value.trim();if(!q){$("helperStatus").textContent="Enter a question first.";return;}
 try{
  const doc=await getSelectedDocument();if(!doc||!doc.text){$("helperStatus").textContent="Choose a PDF with extracted text. Scanned PDFs may need OCR.";return;}
  const ranked=rankPdfPassages(q,doc.text);
  if(!ranked.length){$("helperStatus").textContent="No readable passage matched. Try a shorter topic phrase or check that text extraction completed.";return;}
  lastPrompt="Explain this first-year university question using the lecture passages, even when wording differs. Separate PDF-supported facts from general explanation.\n\nQuestion: "+q+"\nSource: "+doc.name+"\n\n"+ranked.map((x,i)=>"Passage "+(i+1)+" (PDF page "+x.page+"):\n"+x.text.slice(0,1900)).join("\n\n");
  $("passageResults").classList.remove("hidden");
  $("passageResults").textContent=ranked.map((x,i)=>"MATCH "+(i+1)+" • PDF page "+x.page+" • "+x.score.toFixed(1)+" relevance points\n"+x.text.slice(0,1500)).join("\n\n────────────────────────\n\n");
  $("helperStatus").textContent="Found "+ranked.length+" relevant passage(s) in "+doc.name+". Related terms and overlapping text sections are included.";
 }catch(e){$("helperStatus").textContent="Could not search this PDF: "+e.message;}
};
async function selectedAiDocument(){const id=$("docSelect").value;if(!id)return null;const doc=await dbGet(id);return doc&&doc.text?doc:null;}
function makeChatPrompt(action,question,doc){
 const nl=String.fromCharCode(10);
 const course=state.activeCourse&&state.activeCourse!=="ALL"?state.activeCourse:"Nursing Science";
 const source=doc?(()=>{const ranked=question?rankPdfPassages(question,doc.text):[];const excerpts=ranked.slice(0,6).map((p,i)=>"RELEVANT PASSAGE "+(i+1)+" (PDF page "+p.page+"):\\n"+p.text.slice(0,1500)).join(nl+nl);return nl+nl+"SOURCE PDF: "+doc.name+nl+(excerpts?"MOST RELEVANT EXTRACTS FROM ACROSS THE DOCUMENT (use these as the primary reference):"+nl+excerpts:"No high-confidence matching passage was retrieved. The following is only an opening excerpt; do not claim it supports an answer unless it does:"+nl+doc.text.slice(0,14000));})():"";
 const base="You are a patient first-year university Nursing Science study tutor. Explain concepts in simple steps, define unfamiliar terms, use accurate examples relevant to Nursing and basic medical sciences, and clearly flag anything not supported by the supplied notes. Do not invent facts. Course: "+course+".";
 if(action==="tutor")return base+nl+nl+"Help me understand this question. Start with the foundation, explain step by step, then give a short recap and one practice question."+nl+nl+"QUESTION: "+(question||"Explain the selected study material.")+source;
 if(action==="flashcards")return base+nl+nl+"Create "+(+$("aiCount").value||10)+" useful revision flashcards from the supplied topic/source. Return ONLY valid JSON, no Markdown fences, in this exact shape: "+'{"cards":[{"front":"question or term","back":"clear answer and explanation","topic":"topic"}]}'+". Make the cards accurate and non-duplicative."+nl+nl+"TOPIC/REQUEST: "+(question||"Create cards covering the selected PDF.")+source;
 return base+nl+nl+"Create "+(+$("aiCount").value||10)+" university-level multiple-choice practice questions. Each must have exactly four options and one correct answer. Return ONLY valid JSON, no Markdown fences, in this exact shape: "+'{"questions":[{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"...","topic":"..."}]}'+". correctIndex must be 0, 1, 2 or 3."+nl+nl+"TOPIC/REQUEST: "+(question||"Create questions covering the selected PDF.")+source;
}
async function prepareForChatGPT(action){
 const chatTab=window.open("https://chatgpt.com/","_blank");
 const question=$("docQuestion").value.trim();let doc=null;
 try{doc=await selectedAiDocument();}catch(e){}
 if(!question&&!doc){if(chatTab)chatTab.close();$("helperStatus").textContent="Enter a topic/question or select a PDF with extracted text first.";return;}
 const prompt=makeChatPrompt(action,question,doc);lastPrompt=prompt;
 $("aiResults").classList.remove("hidden");
 $("aiResults").textContent=action==="tutor"?"Your study prompt is ready. Paste it into the ChatGPT tab to receive your explanation.":"Your generation prompt is ready. Paste it into ChatGPT, then copy its JSON response back into the import box below.";
 $("helperStatus").textContent="Opening ChatGPT and copying your prepared prompt…";
 try{await navigator.clipboard.writeText(prompt);$("helperStatus").textContent="Prompt copied. In the ChatGPT tab, paste it and send. No API credits are used.";}
 catch(e){$("helperStatus").textContent="ChatGPT opened. Clipboard access was blocked; use Copy prepared prompt and paste it into ChatGPT.";}
 if(!chatTab)$("helperStatus").textContent+=" If the tab did not open, allow pop-ups for this site.";
}
$("askTutor").onclick=()=>prepareForChatGPT("tutor");
$("makeFlashcards").onclick=()=>prepareForChatGPT("flashcards");
$("makeCBT").onclick=()=>prepareForChatGPT("cbt");
$("copyStudyPrompt").onclick=async()=>{
 if(!lastPrompt){$("helperStatus").textContent="Prepare a ChatGPT request first.";return;}
 try{await navigator.clipboard.writeText(lastPrompt);$("helperStatus").textContent="Prepared prompt copied. Paste it into ChatGPT.";}
 catch(e){$("helperStatus").textContent="Clipboard blocked. Use browser clipboard permission or manually select the prompt if shown.";}
};
$("importChatResponse").onclick=()=>{
 const raw=$("chatResponse").value.trim();if(!raw){$("chatImportStatus").textContent="Paste ChatGPT's JSON response first.";return;}
 try{
  const cleaned=raw.replace(/^`{3}(?:json)?/i,"").replace(/`{3}$/,"").trim();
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
   let added=0;qs.forEach(q=>{if(q.question&&Array.isArray(q.options)&&q.options.length===4&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4){state.questions.push({id:Date.now()+Math.random(),course,question:String(q.question),options:q.options.map(String),correctIndex:q.correctIndex,explanation:String(q.explanation||""),answer:"Correct answer: "+q.options[q.correctIndex]+String.fromCharCode(10)+"Explanation: "+(q.explanation||""),topic:q.topic||"ChatGPT generated"});added++;}});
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
function renderFlashList(){const selected=$("flashCourse").value||"ALL";const list=state.flashcards.filter(f=>selected==="ALL"||f.course===selected);$("flashList").innerHTML=list.length?list.map((f,i)=>`<div class="list-row"><div><b>${escapeHTML(f.front)}</b><div class="note">${escapeHTML(f.course)} • ${f.due&&f.due>Date.now()?"Scheduled for review":"Due now"}</div></div><button class="danger" data-delflash="${i}">Delete</button></div>`).join(""):'<p class="note">No flashcards yet. Add a question and answer above.</p>';document.querySelectorAll("[data-delflash]").forEach(b=>b.onclick=()=>{state.flashcards.splice(+b.dataset.delflash,1);save();renderFlashList();renderCourses();});}
$("addFlash").onclick=()=>{const front=$("flashFront").value.trim(),back=$("flashBack").value.trim();if(!front||!back){alert("Add both the front and answer.");return;}state.flashcards.push({id:Date.now()+Math.random(),course:$("flashCourse").value,front,back,due:0,interval:0});$("flashFront").value="";$("flashBack").value="";save();renderFlashList();renderCourses();};
$("reviewFlash").onclick=()=>{const selected=$("flashCourse").value;flashQueue=state.flashcards.filter(f=>(!selected||f.course===selected)&&(!f.due||f.due<=Date.now()));flashIndex=0;if(!flashQueue.length){alert("No flashcards are due. Add cards or review again later.");return;}$("flashReview").classList.remove("hidden");showFlash();};
function showFlash(){const f=flashQueue[flashIndex];if(!f)return;$("flashPosition").textContent=`Card ${flashIndex+1} of ${flashQueue.length} • ${f.course}`;$("flashPrompt").textContent=f.front;$("flashAnswer").textContent=f.back;$("flashAnswer").classList.add("hidden");$("revealFlash").classList.remove("hidden");}
$("revealFlash").onclick=()=>{$("flashAnswer").classList.remove("hidden");$("revealFlash").classList.add("hidden");};
function gradeFlash(known){const f=flashQueue[flashIndex];if(!f)return;const live=state.flashcards.find(x=>x.id===f.id);if(live){if(known){live.interval=Math.max(1,(live.interval||0)*2||1);live.due=Date.now()+live.interval*86400000;}else{live.interval=0;live.due=Date.now();}}save();flashIndex++;if(flashIndex>=flashQueue.length){$("flashReview").classList.add("hidden");alert("Review session complete.");}else showFlash();renderFlashList();}
$("flashAgain").onclick=()=>gradeFlash(false);$("flashKnown").onclick=()=>gradeFlash(true);$("closeFlash").onclick=()=>$("flashReview").classList.add("hidden");

const BIO_DIAGRAMS=[
 {title:"Animal cell",prompt:"Identify the major organelles from the numbered diagram. Consider how the nucleus, membranes and energy-producing structures work together.",credit:"Original vector teaching diagram • Numbered labels are revealed after your attempt.",svg:`<svg viewBox="0 0 960 560" role="img" aria-label="Premium animal cell diagram with six numbered organelles" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="cellBody" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1a4d70"/><stop offset=".55" stop-color="#123654"/><stop offset="1" stop-color="#0b2138"/></linearGradient>
 <radialGradient id="cellGlow"><stop stop-color="#1d5271" stop-opacity=".75"/><stop offset="1" stop-color="#0b2138" stop-opacity="0"/></radialGradient>
 <linearGradient id="nucleusFill" x2="1" y2="1"><stop stop-color="#8e7ce0"/><stop offset="1" stop-color="#4a4a9b"/></linearGradient>
 <filter id="cellShadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12"/></filter>
</defs>
<rect width="960" height="560" rx="28" fill="#061426"/>
<ellipse cx="480" cy="280" rx="365" ry="220" fill="#3cb9c9" opacity=".12" filter="url(#cellShadow)"/>
<path d="M118 280C118 145 260 70 465 72C680 58 844 145 844 278C844 421 690 490 480 486C270 490 118 415 118 280Z" fill="url(#cellBody)" stroke="#91e7ec" stroke-width="9"/>
<path d="M132 280C132 157 270 88 465 88C670 75 830 155 830 278C830 405 685 472 480 472C275 472 132 405 132 280Z" fill="url(#cellGlow)" stroke="#2e7894" stroke-width="3"/>
<!-- nucleus -->
<ellipse cx="435" cy="275" rx="102" ry="84" fill="url(#nucleusFill)" stroke="#c8c0ff" stroke-width="6"/>
<ellipse cx="435" cy="275" rx="82" ry="66" fill="#373f82" stroke="#9fa9ef" stroke-width="3"/>
<circle cx="455" cy="264" r="27" fill="#f0c2ff" stroke="#fff0ff" stroke-width="4"/>
<path d="M380 240q22-24 44 0t44 0M378 305q25 22 52 0t48 0" fill="none" stroke="#c7c7ff" stroke-width="5" stroke-linecap="round"/>
<!-- rough ER -->
<g fill="none" stroke="#65c7ee" stroke-width="9" stroke-linecap="round">
 <path d="M300 160c22-25 45-25 68 0s46 25 68 0"/>
 <path d="M290 182c22-25 45-25 68 0s46 25 68 0"/>
 <path d="M292 204c22-25 45-25 68 0s46 25 68 0"/>
</g>
<g fill="#e5f5ff"><circle cx="312" cy="154" r="4"/><circle cx="345" cy="177" r="4"/><circle cx="388" cy="154" r="4"/><circle cx="410" cy="199" r="4"/></g>
<!-- Golgi -->
<g fill="none" stroke="#71dfbd" stroke-width="11" stroke-linecap="round">
 <path d="M590 165q58-34 112 0"/><path d="M582 188q66-32 124 0"/><path d="M584 212q62-28 120 0"/><path d="M598 235q52-20 96 0"/>
</g>
<g fill="#a8f1d8"><circle cx="718" cy="162" r="9"/><circle cx="728" cy="197" r="7"/><circle cx="700" cy="239" r="6"/></g>
<!-- mitochondria -->
<g fill="#eaa56b" stroke="#ffd29c" stroke-width="5">
 <ellipse cx="650" cy="350" rx="75" ry="39" transform="rotate(22 650 350)"/>
 <ellipse cx="260" cy="355" rx="69" ry="35" transform="rotate(-18 260 355)"/>
</g>
<g fill="none" stroke="#9b512f" stroke-width="6" stroke-linecap="round">
 <path d="M596 350q18-28 36 0t36 0t36 0"/>
 <path d="M208 355q18-26 36 0t36 0t36 0"/>
</g>
<!-- free ribosomes -->
<g fill="#d4e9f6"><circle cx="530" cy="385" r="7"/><circle cx="552" cy="402" r="6"/><circle cx="575" cy="382" r="6"/><circle cx="350" cy="390" r="7"/><circle cx="375" cy="405" r="5"/></g>
<!-- numbered markers -->
<g font-family="Arial,sans-serif" font-size="23" font-weight="800" text-anchor="middle">
 <g><circle cx="435" cy="275" r="22" fill="#eee2ff" stroke="#fff" stroke-width="3"/><text x="435" y="283" fill="#26315d">1</text></g>
 <g><circle cx="650" cy="350" r="22" fill="#ffe0ae" stroke="#fff" stroke-width="3"/><text x="650" y="358" fill="#583216">2</text></g>
 <g><circle cx="645" cy="190" r="22" fill="#c2f5dc" stroke="#fff" stroke-width="3"/><text x="645" y="198" fill="#174938">3</text></g>
 <g><circle cx="350" cy="180" r="22" fill="#c9ecff" stroke="#fff" stroke-width="3"/><text x="350" y="188" fill="#153b55">4</text></g>
 <g><circle cx="365" cy="405" r="22" fill="#e2f4ff" stroke="#fff" stroke-width="3"/><text x="365" y="413" fill="#193a52">5</text></g>
 <g><circle cx="842" cy="280" r="22" fill="#bdebf5" stroke="#fff" stroke-width="3"/><text x="842" y="288" fill="#12384c">6</text></g>
</g>
<g font-family="Arial,sans-serif" font-size="17" font-weight="700" fill="#d7efff" letter-spacing="1"><text x="55" y="48">ANIMAL CELL • EUKARYOTIC CELL</text><text x="675" y="525" font-size="14" fill="#8db6d0">ILLUSTRATIVE SCHEMATIC • NOT TO SCALE</text></g>
</svg>`,answers:["1 — Nucleus: contains most of the cell's genetic material and helps regulate cell activity.","2 — Mitochondrion: carries out much of the aerobic ATP production.","3 — Golgi apparatus: modifies, sorts and packages proteins and lipids.","4 — Rough endoplasmic reticulum: supports synthesis and processing of many proteins.","5 — Free ribosomes: translate messenger RNA into polypeptides.","6 — Cell membrane: selectively controls movement into and out of the cell."]},
 {title:"Plant cell",prompt:"Use the numbered structures to distinguish plant-cell features from structures shared with animal cells.",credit:"Original vector teaching diagram • Numbered labels are revealed after your attempt.",svg:`<svg viewBox="0 0 900 510" role="img" aria-label="Plant cell diagram with numbered organelles" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pwall" x2="1" y2="1"><stop stop-color="#204f4d"/><stop offset="1" stop-color="#163b45"/></linearGradient></defs><rect x="10" y="10" width="880" height="490" rx="25" fill="#071a2c"/><rect x="120" y="70" width="660" height="370" rx="62" fill="#4f986d" stroke="#a6efb9" stroke-width="12"/><rect x="137" y="87" width="626" height="336" rx="51" fill="url(#pwall)" stroke="#4dba9e" stroke-width="5"/><rect x="290" y="145" width="345" height="235" rx="80" fill="#4caec0" opacity=".35" stroke="#8de9df" stroke-width="5"/><circle cx="690" cy="335" r="50" fill="#5d5f9d" stroke="#c1baff" stroke-width="4"/><circle cx="703" cy="329" r="16" fill="#e8c2ff"/><g fill="#65d79b" stroke="#b2f3c7" stroke-width="4"><ellipse cx="225" cy="180" rx="52" ry="26"/><ellipse cx="225" cy="180" rx="39" ry="15" fill="none"/><ellipse cx="215" cy="340" rx="52" ry="26"/><ellipse cx="215" cy="340" rx="39" ry="15" fill="none"/></g><g stroke="#247d5e" stroke-width="5"><path d="M190 180h70 M180 340h70"/></g><g fill="#f0b86a" stroke="#ffdc9a" stroke-width="3"><ellipse cx="665" cy="160" rx="44" ry="20"/><ellipse cx="665" cy="160" rx="30" ry="11" fill="none"/></g><g fill="none" stroke="#85c8ff" stroke-width="7" stroke-linecap="round"><path d="M310 112q22-22 44 0t44 0 M310 128q22-22 44 0t44 0"/></g><g fill="#c4e3eb"><circle cx="565" cy="125" r="5"/><circle cx="580" cy="135" r="4"/><circle cx="610" cy="115" r="4"/></g><g font-family="Arial" font-size="18" font-weight="700" text-anchor="middle"><g><circle cx="690" cy="335" r="18" fill="#d2baff"/><text x="690" y="342" fill="#202147">1</text></g><g><circle cx="460" cy="250" r="18" fill="#9ff1ec"/><text x="460" y="257" fill="#123743">2</text></g><g><circle cx="225" cy="180" r="18" fill="#b3f2c7"/><text x="225" y="187" fill="#153a28">3</text></g><g><circle cx="665" cy="160" r="18" fill="#ffe0a1"/><text x="665" y="167" fill="#3a2812">4</text></g><g><circle cx="145" cy="110" r="18" fill="#b3e5ff"/><text x="145" y="117" fill="#123047">5</text></g><g><circle cx="350" cy="115" r="18" fill="#b6dfff"/><text x="350" y="122" fill="#15324b">6</text></g></g><g font-family="Arial" font-size="17" fill="#e2f6ec"><text x="160" y="465">CELL WALL</text><text x="650" y="465">LARGE CENTRAL VACUOLE</text></g></svg>`,answers:["1 — Nucleus: contains DNA and regulates cell activities.","2 — Central vacuole: stores cell sap and helps maintain turgor pressure.","3 — Chloroplast: contains chlorophyll and is a site of photosynthesis.","4 — Mitochondrion: produces much of the ATP during aerobic respiration.","5 — Cell wall: cellulose-rich outer support that helps maintain shape.","6 — Endoplasmic reticulum: membrane network involved in synthesis and transport."]},
 {title:"Neuron structure",prompt:"Trace a nerve impulse from the receiving region toward the end of the neuron. Identify each numbered part.",credit:"Original vector teaching diagram • Numbered labels are revealed after your attempt.",svg:`<svg viewBox="0 0 900 500" role="img" aria-label="Neuron with dendrites, soma, axon and terminals" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="880" height="480" rx="25" fill="#071a2c"/><g fill="none" stroke="#8bc8f3" stroke-width="13" stroke-linecap="round"><path d="M230 235L120 155M230 235L95 230M230 235L130 315M180 198L160 110M180 270L160 365M230 235L300 180M230 235L300 290"/></g><circle cx="240" cy="238" r="72" fill="#5c4f91" stroke="#c9baff" stroke-width="6"/><circle cx="250" cy="235" r="26" fill="#f1c0ff"/><path d="M310 238H760" stroke="#61c8db" stroke-width="13" stroke-linecap="round"/><g fill="#f2be79" stroke="#ffe0a8" stroke-width="4"><rect x="365" y="200" width="76" height="76" rx="28"/><rect x="465" y="200" width="76" height="76" rx="28"/><rect x="565" y="200" width="76" height="76" rx="28"/><rect x="665" y="200" width="76" height="76" rx="28"/></g><g stroke="#8b5c31" stroke-width="5" fill="none"><path d="M380 225q22 25 44 0 M480 225q22 25 44 0 M580 225q22 25 44 0 M680 225q22 25 44 0"/></g><g stroke="#8bc8f3" stroke-width="9" stroke-linecap="round" fill="none"><path d="M760 238L805 190L840 165 M805 190L825 220L855 235 M805 190L820 145L845 125"/></g><g font-family="Arial" font-size="19" font-weight="700" text-anchor="middle"><g><circle cx="130" cy="155" r="18" fill="#b8e4ff"/><text x="130" y="162" fill="#17364e">1</text></g><g><circle cx="240" cy="238" r="18" fill="#d5baff"/><text x="240" y="245" fill="#30244c">2</text></g><g><circle cx="500" cy="190" r="18" fill="#ffe1a5"/><text x="500" y="197" fill="#3b2913">3</text></g><g><circle cx="700" cy="285" r="18" fill="#a9edee"/><text x="700" y="292" fill="#153c43">4</text></g><g><circle cx="840" cy="165" r="18" fill="#b8e4ff"/><text x="840" y="172" fill="#17364e">5</text></g></g><g font-family="Arial" font-size="18" fill="#e3f2ff"><text x="100" y="420">SIGNAL DIRECTION</text><path d="M100 440H790l-18-12m18 12-18 12" stroke="#61c8db" stroke-width="4" fill="none"/></g></svg>`,answers:["1 — Dendrites: receive signals from other cells.","2 — Cell body (soma): contains the nucleus and integrates incoming signals.","3 — Axon: conducts the nerve impulse away from the cell body.","4 — Myelin sheath: insulates the axon and increases conduction speed in myelinated fibres.","5 — Axon terminals: release neurotransmitter to communicate with a target cell."]},
 {title:"Human heart",prompt:"Identify the four chambers and major vessels. Follow the normal route of blood through the pulmonary and systemic circuits.",credit:"Original vector teaching diagram • Numbered labels are revealed after your attempt.",svg:`<svg viewBox="0 0 900 520" role="img" aria-label="Four chamber heart and major vessels" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="880" height="500" rx="25" fill="#071a2c"/><path d="M450 150 C360 50 210 125 230 250 C245 355 360 420 450 470 C540 420 655 355 670 250 C690 125 540 50 450 150Z" fill="#9f4968" stroke="#f3a0b4" stroke-width="6"/><path d="M450 160 C380 90 275 135 285 245 C293 330 370 380 450 425Z" fill="#2b8fc5"/><path d="M450 160 C520 90 625 135 615 245 C607 330 530 380 450 425Z" fill="#c6535e"/><path d="M450 160V425" stroke="#f8d1d7" stroke-width="8"/><path d="M450 285H290 M450 285H610" stroke="#f8d1d7" stroke-width="6"/><path d="M335 125V55Q335 35 355 35H390" stroke="#56b7e6" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M565 125V55Q565 35 545 35H510" stroke="#ef777b" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M370 380V450Q370 480 400 480" stroke="#388dc1" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M530 380V450Q530 480 500 480" stroke="#e36b78" stroke-width="22" fill="none" stroke-linecap="round"/><g font-family="Arial" font-size="18" font-weight="700" text-anchor="middle"><g><circle cx="350" cy="210" r="20" fill="#b9e5fa"/><text x="350" y="217" fill="#173b54">1</text></g><g><circle cx="355" cy="335" r="20" fill="#b9e5fa"/><text x="355" y="342" fill="#173b54">2</text></g><g><circle cx="550" cy="210" r="20" fill="#ffd0cf"/><text x="550" y="217" fill="#5b242b">3</text></g><g><circle cx="545" cy="335" r="20" fill="#ffd0cf"/><text x="545" y="342" fill="#5b242b">4</text></g><g><circle cx="335" cy="65" r="18" fill="#b8e5fa"/><text x="335" y="72" fill="#173b54">5</text></g><g><circle cx="565" cy="65" r="18" fill="#ffd0cf"/><text x="565" y="72" fill="#5b242b">6</text></g></g><g font-family="Arial" font-size="19" fill="#e3f3ff"><text x="80" y="470">DEOXYGENATED BLOOD</text><text x="635" y="470">OXYGENATED BLOOD</text></g></svg>`,answers:["1 — Right atrium: receives deoxygenated blood returning from the body.","2 — Right ventricle: pumps blood to the lungs through the pulmonary artery.","3 — Left atrium: receives oxygenated blood from the lungs through pulmonary veins.","4 — Left ventricle: pumps oxygenated blood into the aorta for systemic circulation.","5 — Venae cavae: return systemic blood to the right atrium (the blue vessel shown is a simplified return pathway).","6 — Aorta: carries oxygenated blood from the left ventricle to the body."]},
 {title:"Mature flower",prompt:"Identify the male and female reproductive structures and the parts that protect or attract pollinators.",credit:"Original vector teaching diagram • Numbered labels are revealed after your attempt.",svg:`<svg viewBox="0 0 900 520" role="img" aria-label="Flower cross section with reproductive structures" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="880" height="500" rx="25" fill="#071a2c"/><g fill="#c26ba6" stroke="#f0b2da" stroke-width="5"><ellipse cx="450" cy="165" rx="75" ry="145"/><ellipse cx="450" cy="165" rx="75" ry="145" transform="rotate(72 450 240)"/><ellipse cx="450" cy="165" rx="75" ry="145" transform="rotate(144 450 240)"/><ellipse cx="450" cy="165" rx="75" ry="145" transform="rotate(216 450 240)"/><ellipse cx="450" cy="165" rx="75" ry="145" transform="rotate(288 450 240)"/></g><circle cx="450" cy="240" r="53" fill="#f4c65f" stroke="#ffe7a0" stroke-width="5"/><path d="M450 235V70" stroke="#81d5a4" stroke-width="15" stroke-linecap="round"/><ellipse cx="450" cy="65" rx="38" ry="15" fill="#a5e4bb" stroke="#d1f4d8" stroke-width="4"/><path d="M450 275V355" stroke="#d9a85f" stroke-width="12"/><path d="M410 350Q450 320 490 350L480 425Q450 465 420 425Z" fill="#e5a65c" stroke="#ffdc9f" stroke-width="5"/><g stroke="#f4ca7b" stroke-width="9" stroke-linecap="round"><path d="M350 270L330 160 M550 270L570 160"/></g><g fill="#ffe09a"><ellipse cx="330" cy="155" rx="23" ry="16"/><ellipse cx="570" cy="155" rx="23" ry="16"/></g><g font-family="Arial" font-size="18" font-weight="700" text-anchor="middle"><g><circle cx="450" cy="65" r="18" fill="#c8f0d2"/><text x="450" y="72" fill="#1b4b35">1</text></g><g><circle cx="330" cy="155" r="18" fill="#ffdf9e"/><text x="330" y="162" fill="#533916">2</text></g><g><circle cx="450" cy="380" r="18" fill="#ffe3a8"/><text x="450" y="387" fill="#573b16">3</text></g><g><circle cx="550" cy="215" r="18" fill="#ffdf9e"/><text x="550" y="222" fill="#533916">4</text></g><g><circle cx="450" cy="240" r="18" fill="#fff0a3"/><text x="450" y="247" fill="#59440f">5</text></g></g><g font-family="Arial" font-size="18" fill="#e3f3ff"><text x="110" y="470">PETALS: POLLINATOR ATTRACTION</text><text x="625" y="470">SEPALS: BUD PROTECTION</text></g></svg>`,answers:["1 — Stigma: receives pollen during pollination.","2 — Anther: produces pollen grains; together with the filament it forms a stamen.","3 — Ovary: contains ovules, which develop into seeds after fertilisation.","4 — Filament: supports and positions the anther.","5 — Receptacle: the part of the flower stalk on which floral organs are attached. Petals often attract pollinators; sepals protect the bud."]},
 {title:"Human digestive system",prompt:"Trace the route followed by food and identify the accessory organs that contribute digestive secretions.",credit:"Original vector teaching diagram • Numbered labels are revealed after your attempt.",svg:`<svg viewBox="0 0 900 520" role="img" aria-label="Digestive system schematic" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="880" height="500" rx="25" fill="#071a2c"/><path d="M420 65Q450 40 480 65L480 115Q450 140 420 115Z" fill="#d5a1a2" stroke="#f3c7c8" stroke-width="4"/><path d="M450 115V185" stroke="#e6b6a1" stroke-width="21" stroke-linecap="round"/><path d="M450 185Q520 185 520 260Q520 325 455 315Q400 307 410 250Q415 210 450 215" fill="#c56b5f" stroke="#f1a18a" stroke-width="6"/><path d="M500 210Q565 175 600 220Q625 250 590 280" fill="none" stroke="#8dba61" stroke-width="24" stroke-linecap="round"/><path d="M430 315Q330 300 330 350Q330 405 420 400Q490 395 490 350Q490 320 435 325" fill="none" stroke="#dfaf69" stroke-width="17" stroke-linecap="round"/><path d="M330 350Q285 330 285 385Q285 435 360 445H530Q600 435 600 385Q600 330 550 350" fill="none" stroke="#dfaf69" stroke-width="17" stroke-linecap="round"/><path d="M370 340Q415 350 460 340Q500 335 540 350" fill="none" stroke="#6dc6c0" stroke-width="9" stroke-linecap="round"/><path d="M455 400V455" stroke="#d8a36b" stroke-width="17" stroke-linecap="round"/><path d="M400 180Q340 140 310 180Q300 220 360 235" fill="#8b6d4e" stroke="#d6b18b" stroke-width="5"/><path d="M540 185Q600 150 635 190Q645 220 590 230" fill="#9bba65" stroke="#d0e69b" stroke-width="5"/><g font-family="Arial" font-size="18" font-weight="700" text-anchor="middle"><g><circle cx="450" cy="85" r="18" fill="#f1c7c6"/><text x="450" y="92" fill="#512c34">1</text></g><g><circle cx="450" cy="155" r="18" fill="#ffe0ad"/><text x="450" y="162" fill="#493216">2</text></g><g><circle cx="520" cy="255" r="18" fill="#ffc0a5"/><text x="520" y="262" fill="#51261c">3</text></g><g><circle cx="340" cy="185" r="18" fill="#d4c4a5"/><text x="340" y="192" fill="#3b3424">4</text></g><g><circle cx="610" cy="190" r="18" fill="#cde5a6"/><text x="610" y="197" fill="#30401c">5</text></g><g><circle cx="450" cy="375" r="18" fill="#a9e8df"/><text x="450" y="382" fill="#18423e">6</text></g><g><circle cx="455" cy="455" r="18" fill="#ffe0ad"/><text x="455" y="462" fill="#493216">7</text></g></g></svg>`,answers:["1 — Mouth: food is ingested, chewed and mixed with saliva.","2 — Oesophagus: moves swallowed food to the stomach by peristalsis.","3 — Stomach: stores and churns food and begins substantial protein digestion.","4 — Liver: produces bile, which helps emulsify fats.","5 — Gallbladder: stores and concentrates bile before release into the small intestine.","6 — Small intestine: the main site of chemical digestion and nutrient absorption.","7 — Large intestine/rectum pathway: absorbs water and forms and stores faeces before elimination."]},
 {title:"Mitochondrion",prompt:"Identify the double membrane, cristae and matrix. Explain how membrane structure supports aerobic ATP production.",credit:"Original vector teaching diagram • Numbered labels are revealed after your attempt.",svg:`<svg viewBox="0 0 900 500" role="img" aria-label="Mitochondrion cross-section" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="880" height="480" rx="25" fill="#071a2c"/><path d="M155 250C155 130 290 95 450 120C625 95 760 155 760 250C760 355 625 405 450 380C290 405 155 365 155 250Z" fill="#a65e49" stroke="#f1b58f" stroke-width="9"/><path d="M180 250C180 150 310 125 450 145C600 125 730 175 730 250C730 330 600 375 450 355C310 375 180 345 180 250Z" fill="#243d61" stroke="#78d5df" stroke-width="8"/><path d="M250 175Q290 215 250 250T250 325 M340 160Q380 205 340 245T340 340 M440 150Q480 195 440 240T440 350 M540 150Q580 195 540 240T540 350 M640 170Q680 215 640 250T640 325" fill="none" stroke="#f2b56b" stroke-width="12" stroke-linecap="round"/><g fill="#b5e8f1"><circle cx="300" cy="275" r="7"/><circle cx="390" cy="285" r="7"/><circle cx="485" cy="270" r="7"/><circle cx="580" cy="290" r="7"/></g><g font-family="Arial" font-size="18" font-weight="700" text-anchor="middle"><g><circle cx="160" cy="250" r="19" fill="#ffd2aa"/><text x="160" y="257" fill="#5a2e1d">1</text></g><g><circle cx="250" cy="250" r="19" fill="#ffe1a3"/><text x="250" y="257" fill="#4d3514">2</text></g><g><circle cx="440" cy="150" r="19" fill="#ffe1a3"/><text x="440" y="157" fill="#4d3514">3</text></g><g><circle cx="490" cy="280" r="19" fill="#bdebf1"/><text x="490" y="287" fill="#193b49">4</text></g></g><g font-family="Arial" font-size="18" fill="#e3f3ff"><text x="80" y="440">DOUBLE-MEMBRANE ORGANELLE</text><text x="610" y="440">MATRIX</text></g></svg>`,answers:["1 — Outer membrane: forms the outer boundary of the mitochondrion.","2 — Inner membrane: contains the electron-transport chain and ATP synthase.","3 — Cristae: folds of the inner membrane that increase its surface area.","4 — Matrix: contains enzymes for reactions including the link reaction and Krebs cycle."]},
 {title:"DNA double helix",prompt:"Identify the sugar-phosphate backbones and complementary base pairs. Explain how the structure supports information storage and copying.",credit:"Original vector teaching diagram • Numbered labels are revealed after your attempt.",svg:`<svg viewBox="0 0 900 500" role="img" aria-label="DNA double helix schematic" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="880" height="480" rx="25" fill="#071a2c"/><path d="M290 60C650 120 250 200 610 250C250 300 650 390 290 440" stroke="#68b9f0" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M610 60C250 120 650 200 290 250C650 300 250 390 610 440" stroke="#75d6b5" stroke-width="18" fill="none" stroke-linecap="round"/><g stroke-width="10" stroke-linecap="round"><path d="M365 95L535 95" stroke="#f5c36e"/><path d="M320 150L580 150" stroke="#c49bff"/><path d="M290 205L610 205" stroke="#f5c36e"/><path d="M290 295L610 295" stroke="#c49bff"/><path d="M320 350L580 350" stroke="#f5c36e"/><path d="M365 405L535 405" stroke="#c49bff"/></g><g font-family="Arial" font-size="22" font-weight="700" text-anchor="middle"><g fill="#071a2c"><rect x="420" y="78" width="60" height="34" rx="10" fill="#f5c36e"/><text x="450" y="102" fill="#453013">A–T</text><rect x="420" y="133" width="60" height="34" rx="10" fill="#c49bff"/><text x="450" y="157" fill="#30204c">C–G</text><rect x="420" y="188" width="60" height="34" rx="10" fill="#f5c36e"/><text x="450" y="212" fill="#453013">T–A</text><rect x="420" y="278" width="60" height="34" rx="10" fill="#c49bff"/><text x="450" y="302" fill="#30204c">G–C</text><rect x="420" y="333" width="60" height="34" rx="10" fill="#f5c36e"/><text x="450" y="357" fill="#453013">A–T</text><rect x="420" y="388" width="60" height="34" rx="10" fill="#c49bff"/><text x="450" y="412" fill="#30204c">C–G</text></g></g><g font-family="Arial" font-size="18" font-weight="700" text-anchor="middle"><circle cx="285" cy="60" r="18" fill="#a9d9ff"/><text x="285" y="67" fill="#17364e">1</text><circle cx="615" cy="440" r="18" fill="#b6f1d7"/><text x="615" y="447" fill="#164233">2</text><circle cx="450" cy="250" r="18" fill="#ffe2a1"/><text x="450" y="257" fill="#4a3211">3</text></g><g font-family="Arial" font-size="17" fill="#e3f3ff"><text x="80" y="465">ANTIPARALLEL STRANDS • COMPLEMENTARY BASE PAIRING</text></g></svg>`,answers:["1 — Sugar-phosphate backbone: forms the outer sides of each DNA strand.","2 — Complementary strand backbone: runs antiparallel to the first strand.","3 — Nitrogenous base pairs: adenine pairs with thymine, and cytosine pairs with guanine. Hydrogen bonding helps hold paired bases together."]}
];
let bioDiagramIndex=0;
function renderBioDiagram(){
 const d=BIO_DIAGRAMS[bioDiagramIndex];if(!d)return;
 $("bioDiagramPosition").textContent="Diagram "+(bioDiagramIndex+1)+" of "+BIO_DIAGRAMS.length;
 $("bioDiagramTitle").textContent=d.title;$("bioDiagramPrompt").textContent=d.prompt;
 const host=$("bioDiagramSvg");
 if(d.svg){host.innerHTML=d.svg;const svg=host.querySelector("svg");if(svg){svg.removeAttribute("width");svg.removeAttribute("height");svg.setAttribute("preserveAspectRatio","xMidYMid meet");}}
 else if(d.image){const img=document.createElement("img");img.src=d.image;img.alt=d.title+" educational diagram";img.loading="lazy";img.onerror=()=>{host.textContent="This illustration could not load. Check your connection or open the credited source.";};host.replaceChildren(img);}
 else host.textContent="Diagram unavailable.";
 if(d.source){const credit=document.createElement("a");credit.href=d.source;credit.target="_blank";credit.rel="noopener noreferrer";credit.className="bio-diagram-credit";credit.textContent=(d.credit||"Source")+" • View source";host.appendChild(credit);}else if(d.credit){const credit=document.createElement("p");credit.className="bio-diagram-credit";credit.textContent=d.credit;host.appendChild(credit);}
 $("bioDiagramAnswer").classList.add("hidden");$("bioDiagramAnswer").innerHTML="";
 $("bioDiagramReveal").textContent="Reveal labels and answers";
}
function syncBioDiagram(){const on=$("flashCourse").value==="BIO 101";$("bioDiagramModule").classList.toggle("hidden",!on);if(on)renderBioDiagram();}
$("flashCourse").addEventListener("change",()=>{renderFlashList();syncBioDiagram();});
$("bioDiagramPrev").onclick=()=>{bioDiagramIndex=(bioDiagramIndex+BIO_DIAGRAMS.length-1)%BIO_DIAGRAMS.length;renderBioDiagram();};
$("bioDiagramNext").onclick=()=>{bioDiagramIndex=(bioDiagramIndex+1)%BIO_DIAGRAMS.length;renderBioDiagram();};
$("bioDiagramReveal").onclick=()=>{const d=BIO_DIAGRAMS[bioDiagramIndex];$("bioDiagramAnswer").innerHTML="<b>Answer key</b><ol>"+d.answers.map(x=>"<li>"+escapeHTML(x)+"</li>").join("")+"</ol>";$("bioDiagramAnswer").classList.remove("hidden");};

function renderBank(){const list=state.questions;$("bankCount").textContent=list.length+" questions saved";$("bankList").innerHTML=list.length?list.map((q,i)=>`<details><summary>${escapeHTML(q.course)} • ${escapeHTML(q.question)}</summary><p class="small">${escapeHTML(q.answer)}</p><button class="danger" data-delq="${i}">Delete question</button></details>`).join(""):'<p class="note">No questions saved yet.</p>';document.querySelectorAll("[data-delq]").forEach(b=>b.onclick=()=>{state.questions.splice(+b.dataset.delq,1);save();renderBank();renderCourses();});}
$("addQuestion").onclick=()=>{const question=$("bankQuestion").value.trim(),answer=$("bankAnswer").value.trim();if(!question||!answer){alert("Add both a question and its expected answer.");return;}state.questions.push({id:Date.now()+Math.random(),course:$("bankCourse").value,question,answer});$("bankQuestion").value="";$("bankAnswer").value="";save();renderBank();renderCourses();};
$("startQuiz").onclick=()=>{const course=$("quizCourse").value;quizQueue=state.questions.filter(q=>q.course===course);if(!quizQueue.length){$("quizStatus").textContent="No questions for this course yet. Add some in the Question bank tab.";return;}if($("quizMode").value==="random")quizQueue.sort(()=>Math.random()-.5);quizIndex=0;quizCorrect=0;$("quizBox").classList.remove("hidden");$("quizStatus").textContent=`${quizQueue.length} questions loaded.`;showQuiz();};
function showQuiz(){const q=quizQueue[quizIndex];if(!q)return;$("quizPosition").textContent=`Question ${quizIndex+1} of ${quizQueue.length} • ${quizCorrect} correct`;$("quizPrompt").textContent=q.question;$("quizAnswer").textContent=q.answer;$("quizAnswer").classList.add("hidden");$("quizFeedback").classList.add("hidden");$("quizOptions").innerHTML="";const isMCQ=Array.isArray(q.options)&&q.options.length===4;$("quizOptions").classList.toggle("hidden",!isMCQ);$("showQuizAnswer").classList.toggle("hidden",isMCQ);$("markCorrect").classList.toggle("hidden",isMCQ);$("markWrong").classList.toggle("hidden",isMCQ);if(isMCQ){$("quizOptions").innerHTML=q.options.map((o,i)=>`<button class="secondary" data-answer-index="${i}">${String.fromCharCode(65+i)}. ${escapeHTML(o)}</button>`).join("");document.querySelectorAll("[data-answer-index]").forEach(b=>b.onclick=()=>{if($("quizFeedback").dataset.answered)return;$("quizFeedback").dataset.answered="yes";const chosen=+b.dataset.answerIndex,correct=chosen===q.correctIndex;if(correct)quizCorrect++;document.querySelectorAll("[data-answer-index]").forEach(x=>x.disabled=true);$("quizFeedback").classList.remove("hidden");$("quizFeedback").textContent=(correct?"Correct. ":"Not quite. ")+`Correct answer: ${String.fromCharCode(65+q.correctIndex)}. ${q.options[q.correctIndex]}\n${q.explanation||""}`;$("quizPosition").textContent=`Question ${quizIndex+1} of ${quizQueue.length} • ${quizCorrect} correct`;});}else{$("quizOptions").classList.add("hidden");$("showQuizAnswer").classList.remove("hidden");$("markCorrect").classList.remove("hidden");$("markWrong").classList.remove("hidden");}}
$("showQuizAnswer").onclick=()=>$("quizAnswer").classList.remove("hidden");
function nextQuiz(){quizIndex++;if(quizIndex>=quizQueue.length){$("quizPrompt").textContent=`Test finished. You answered ${quizCorrect} of ${quizQueue.length} MCQ items correctly (manual recall items are self-marked).`;$("quizPosition").textContent="Session complete";$("quizAnswer").classList.add("hidden");$("quizOptions").classList.add("hidden");$("quizFeedback").classList.add("hidden");$("showQuizAnswer").classList.add("hidden");$("markCorrect").classList.add("hidden");$("markWrong").classList.add("hidden");return;}showQuiz();}
$("markCorrect").onclick=()=>{quizCorrect++;nextQuiz();};$("markWrong").onclick=()=>nextQuiz();$("nextQuiz").onclick=()=>nextQuiz();

function backupData(){return {app:"MedStudy Command Centre",version:6,exportedAt:new Date().toISOString(),state};}
function exportBackup(){const blob=new Blob([JSON.stringify(backupData(),null,2)],{type:"application/json"});const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="medstudy-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);$("backupStatus").textContent="Backup downloaded. Keep it somewhere safe.";}
$("exportBtn").onclick=exportBackup;$("backupNow").onclick=exportBackup;
$("restoreInput").onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{const parsed=JSON.parse(await f.text());const incoming=parsed.state||parsed;if(!incoming||typeof incoming!=="object"||!incoming.days)throw new Error("This file is not a MedStudy backup.");if(!confirm("Restore this backup? Current study data will be replaced."))return;const restored={...blankState(),...incoming};restored.flashcards=Array.isArray(incoming.flashcards)?incoming.flashcards:[];restored.questions=Array.isArray(incoming.questions)?incoming.questions:[];restored.notesByCourse=incoming.notesByCourse&&typeof incoming.notesByCourse==="object"?incoming.notesByCourse:{};if(typeof incoming.notes==="string"&&!restored.notesByCourse.ALL)restored.notesByCourse.ALL=incoming.notes;restored.days=incoming.days||{};state=restored;save();location.reload();}catch(err){alert("Restore failed: "+err.message);}finally{e.target.value="";}};
$("exportPDFList").onclick=async()=>{const docs=await dbGetAll();const data=docs.map(f=>({name:f.name,size:f.size,course:f.course||"",textExtracted:!!f.text,pages:f.pages||null}));const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="medstudy-pdf-library-list.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);};

async function init(){
 try{if(navigator.storage?.persist)await navigator.storage.persist();}catch(e){}
 fillCourseSelects();fillReminderFields();renderStats();renderDay();renderDayGrid();renderCourses();renderNotes();renderFlashList();syncBioDiagram();renderBank();await loadCbtBank();await loadBuiltInCatalogue();await renderPdfList();showClock();
}
init().catch(e=>console.error(e));
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(err=>console.warn("Service worker unavailable",err)));}
