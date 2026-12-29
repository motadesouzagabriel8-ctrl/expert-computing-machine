(()=> {
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const DB_NAME="atlas-local-db", DB_VERSION=1;
let db, activeTab="home", currentLesson=null, currentStep=0, currentQuiz=null, quizIndex=0, quizScore=0, selectedAnswer=null, quizAnswered=false, filter="Todos";
let completedCourseIds=new Set(), inProgressCourseIds=new Set();
async function refreshProgressFlags(){const records=await all("progress");completedCourseIds=new Set(records.filter(p=>p.completed).map(p=>p.id));inProgressCourseIds=new Set(records.filter(p=>!p.completed&&p.step>0).map(p=>p.id));}
const content=window.ATLAS_CONTENT;
const categories=[["História","🏛","Civilizações, revoluções e acontecimentos"],["Geopolítica","🌐","Poder, diplomacia e relações internacionais"],["Filosofia","✳","Ideias para questionar o mundo"],["Psicologia","◌","Comportamento e mente humana"],["Ciência","⚛","Descobertas e universo"],["Economia","↗","Como o mundo produz e troca"]];
const colors={history:"linear-gradient(135deg,#57412f,#c18a57)",geo:"linear-gradient(135deg,#173e67,#4d91b9)",philo:"linear-gradient(135deg,#3e326e,#9580d1)",psych:"linear-gradient(135deg,#285c6c,#69a7ae)",economy:"linear-gradient(135deg,#245445,#6aa58a)"};
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{const d=r.result;["progress","favorites","stats","settings"].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n,{keyPath:"id"})})};r.onsuccess=()=>{db=r.result;resolve(db)};r.onerror=()=>reject(r.error)})}
function tx(store,mode="readonly"){return db.transaction(store,mode).objectStore(store)}
function get(store,id){return new Promise(res=>{let r=tx(store).get(id);r.onsuccess=()=>res(r.result)})}
function all(store){return new Promise(res=>{let r=tx(store).getAll();r.onsuccess=()=>res(r.result||[])})}
function put(store,obj){return new Promise((res,rej)=>{let r=tx(store,"readwrite").put(obj);r.onsuccess=()=>res();r.onerror=()=>rej(r.error)})}
function del(store,id){return new Promise(res=>{let r=tx(store,"readwrite").delete(id);r.onsuccess=()=>res()})}
function toast(s){let t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function card(c){const done=completedCourseIds.has(c.id),started=inProgressCourseIds.has(c.id);const status=done?`<b class="course-status done">✓ Concluído</b>`:started?`<b class="course-status started">Em andamento</b>`:"";return `<article class="content-card" data-lesson="${c.id}"><div class="cover" style="background:${colors[c.color]||'linear-gradient(135deg,#334a70,#8199bd)'}" data-symbol="${c.symbol}"><span>${esc(c.category.toUpperCase())}</span>${status}</div><div class="card-copy"><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p><div class="card-meta"><span>◷ ${c.time} min</span><span>${c.steps.length} etapas →</span></div></div></article>`}
async function progressOf(id){return await get("progress",id)}
async function renderHome(){
 await refreshProgressFlags();
 const today=new Date(), key=`${today.getFullYear()}-${today.getMonth()+1}-${today.getDate()}`;
 $("#todayLabel").textContent=today.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();
 const thoughts=[["Marco Aurélio","Uma ideia central do estoicismo é distinguir aquilo que depende de nossas escolhas daquilo que não está sob nosso controle.","Como essa distinção poderia mudar a maneira como você enfrenta um problema hoje?","Meditações"],["Sócrates","A tradição socrática valoriza o exame das próprias crenças e a disposição para reconhecer o que ainda não sabemos.","Qual opinião sua merece ser examinada com mais cuidado?","Apologia de Sócrates"],["Hannah Arendt","Arendt investigou como pensamento, julgamento e responsabilidade se relacionam com a vida política.","Pensar criticamente pode ser uma forma de responsabilidade?","Eichmann em Jerusalém; A vida do espírito"],["Epicuro","A filosofia epicurista associa a vida feliz à busca prudente de prazeres e à redução de perturbações desnecessárias.","O que é suficiente para uma vida boa?","Carta a Meneceu"]];
 let n=(Math.floor(today.getTime()/86400000))%thoughts.length,th=thoughts[n];
 $("#thoughtCard").innerHTML=`<p class="eyebrow">PENSAMENTO DO DIA · ${th[0].toUpperCase()}</p><h2>${th[1]}</h2><p>${th[2]}</p><small>Referência: ${th[3]}</small>`;
 let ps=await all("progress"), started=ps.filter(x=>x.step>0&&!x.completed);
 $("#continueList").innerHTML=started.length?started.map(p=>{let c=content.find(x=>x.id===p.id);if(!c)return"";return `<button class="continue-card" data-lesson="${c.id}"><p class="eyebrow">${esc(c.category)}</p><h3>${esc(c.title)}</h3><span class="small muted">Etapa ${p.step+1} de ${c.steps.length}</span><div class="mini-progress"><span style="width:${Math.round(p.step/c.steps.length*100)}%"></span></div></button>`}).join(""):`<div class="empty">Sua próxima descoberta está esperando. Escolha um conteúdo para começar.</div>`;
 $("#featuredList").innerHTML=content.filter(c=>c.featured).map(card).join("");
 $("#homeCategories").innerHTML=categories.map(c=>`<button class="category-tile" data-category="${c[0]}"><span>${c[1]}</span><b>${c[0]}</b><small>${c[2]}</small></button>`).join("");
}
async function renderExplore(){
 await refreshProgressFlags();
 let q=$("#searchInput").value.toLowerCase();
 let list=content.filter(c=>{
  const matchesFilter=filter==="Todos"||(filter==="Concluídos"?completedCourseIds.has(c.id):c.category===filter);
  return matchesFilter&&(`${c.title} ${c.description} ${c.category}`).toLowerCase().includes(q);
 });
 $("#exploreHeading").textContent=filter==="Todos"?"Todos os conteúdos":filter;
 $("#resultCount").textContent=`${list.length} cursos · ${completedCourseIds.size} concluídos`;
 $("#exploreList").innerHTML=list.length?list.map(card).join(""):'<div class="empty">Nenhum conteúdo encontrado. Tente outra busca.</div>';
}
function renderChips(){$("#filterChips").innerHTML=["Todos","Concluídos",...categories.map(x=>x[0])].map(c=>`<button class="chip ${filter===c?"active":""}" data-filter="${c}">${c}</button>`).join("")}
async function renderNews(){await refreshProgressFlags();$("#newsList").innerHTML=content.filter(c=>["Geopolítica","História"].includes(c.category)).map(card).join("")}
async function renderProfile(){
 await refreshProgressFlags();
 let ps=await all("progress"),done=ps.filter(x=>x.completed).length,mins=ps.reduce((a,x)=>a+(x.minutes||0),0),stats=await get("stats","main")||{points:0,quizzes:0,correct:0};
 let fav=await all("favorites");let streak=stats.streak||0;$("#streak").textContent=streak;
 let html=`<div class="stat"><strong>${done}</strong><span>Aulas concluídas</span></div><div class="stat"><strong>${mins}</strong><span>Minutos estudados</span></div><div class="stat"><strong>${stats.points||0}</strong><span>Pontos conquistados</span></div>`;
 $("#profileStats").innerHTML=html;$("#challengeStats").innerHTML=html;
 $("#achievements").innerHTML=[["🌱","Primeira etapa","Comece sua jornada."],["📚","Leitor dedicado",`${done} aulas concluídas.`],["🧠","Mente curiosa",`${stats.quizzes||0} quizzes respondidos.`],["🔥","Constância",`${streak} dias de sequência.`]].map((a,i)=>`<div class="achievement"><span>${a[0]}</span><b>${a[1]}</b><br><small class="muted">${a[2]}</small></div>`).join("");
 $("#favoritesList").innerHTML=fav.length?fav.map(f=>content.find(c=>c.id===f.id)).filter(Boolean).map(card).join(""):'<div class="empty">Seus conteúdos favoritos aparecerão aqui.</div>';
 $("#quizList").innerHTML=content.filter(c=>window.ATLAS_QUIZZES[c.id]).map(c=>`<button class="continue-card" data-quiz="${c.id}"><p class="eyebrow">${c.category}</p><h3>${c.title}</h3><span class="small muted">${window.ATLAS_QUIZZES[c.id].length} perguntas · Fazer quiz →</span></button>`).join("");
}
function showTab(tab){activeTab=tab;$$(".view").forEach(v=>v.classList.remove("active"));$(`#${tab}View`).classList.add("active");$$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));if(tab==="home")renderHome();if(tab==="explore"){renderChips();renderExplore()}if(tab==="news")renderNews();if(tab==="profile"||tab==="challenges")renderProfile();window.scrollTo(0,0)}
async function openLesson(id){let c=content.find(x=>x.id===id);if(!c)return;currentLesson=c;let p=await progressOf(id);currentStep=p?.step||0;if(p?.completed)currentStep=0;$("#readerCategory").textContent=c.category.toUpperCase();$("#readerArt").textContent=c.symbol;$("#readerTitle").textContent=c.title;await updateFavoriteButton();renderStep();$$(".view").forEach(v=>v.classList.remove("active"));$("#readerView").classList.add("active");window.scrollTo(0,0)}
async function updateFavoriteButton(){let f=await get("favorites",currentLesson.id);$("#readerFavorite").textContent=f?"♥":"♡"}
function renderStep(){let c=currentLesson,s=c.steps[currentStep];$("#stepCount").textContent=`ETAPA ${currentStep+1} DE ${c.steps.length}`;$("#readerProgress").style.width=`${(currentStep+1)/c.steps.length*100}%`;$("#readerEyebrow").textContent=`${c.category.toUpperCase()} · ${c.time} MIN DE LEITURA`;$("#readerTitle").textContent=s[0];$("#readerBody").innerHTML=`<p>${esc(s[1])}</p>`;const sourceText=esc(c.source||"Conteúdo educativo ATLAS. Consulte referências acadêmicas e fontes primárias para aprofundamento.");const sourceLinked=sourceText.replace(/(https?:\/\/[^\s<]+)/g,url=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);$("#readerSources").innerHTML=`<b>Para aprofundar</b><br>${sourceLinked}`;$("#prevStep").disabled=currentStep===0;$("#prevStep").style.opacity=currentStep===0?".4":"1";$("#nextStep").textContent=currentStep===c.steps.length-1?"Concluir aula ✓":"Continuar →"}
async function saveProgress(completed=false){let old=await progressOf(currentLesson.id)||{id:currentLesson.id,minutes:0};old.step=currentStep;old.completed=!!old.completed||completed;old.minutes=Math.max(old.minutes,Math.max(1,Math.round(currentLesson.time* (currentStep+1)/currentLesson.steps.length)));old.updatedAt=new Date().toISOString();await put("progress",old);if(old.completed)completedCourseIds.add(old.id);else inProgressCourseIds.add(old.id)}
async function nextStep(){if(currentStep<currentLesson.steps.length-1){currentStep++;await saveProgress();renderStep()}else{await saveProgress(true);showTab("challenges");startQuiz(currentLesson.id);toast("Aula concluída! Hora de testar o que aprendeu.")}}
async function startQuiz(id){let qs=window.ATLAS_QUIZZES[id]||window.ATLAS_QUIZZES["cold-war"];currentQuiz={id,questions:qs};quizIndex=0;quizScore=0;selectedAnswer=null;quizAnswered=false;$$(".view").forEach(v=>v.classList.remove("active"));$("#quizView").classList.add("active");renderQuestion()}
function renderQuestion(){let q=currentQuiz.questions[quizIndex];$("#quizStep").textContent=`${quizIndex+1}/${currentQuiz.questions.length}`;$("#quizProgress").style.width=`${quizIndex/currentQuiz.questions.length*100}%`;$("#quizContent").innerHTML=`<p class="eyebrow">PERGUNTA ${quizIndex+1}</p><h1>${esc(q.q)}</h1><div id="answers">${q.a.map((a,i)=>`<button class="answer-option ${selectedAnswer===i?"selected":""}" data-answer="${i}" ${quizAnswered?"disabled":""}>${String.fromCharCode(65+i)}. &nbsp;${esc(a)}</button>`).join("")}</div><div id="feedback"></div><button class="primary-btn" id="submitAnswer" ${selectedAnswer===null||quizAnswered?"disabled":""}>${quizAnswered?(quizIndex===currentQuiz.questions.length-1?"Ver resultado":"Próxima pergunta"):"Confirmar resposta"}</button>`}
async function answerAction(){let q=currentQuiz.questions[quizIndex];if(!quizAnswered){if(selectedAnswer===null)return;quizAnswered=true;let ok=selectedAnswer===q.correct;if(ok)quizScore++;$$(".answer-option").forEach((b,i)=>{if(i===q.correct)b.classList.add("correct");else if(i===selectedAnswer)b.classList.add("wrong")});$("#feedback").innerHTML=`<div class="explanation"><b>${ok?"Muito bem! Resposta correta.":"Não foi dessa vez."}</b><br>${esc(q.why)}</div>`;$("#submitAnswer").textContent=quizIndex===currentQuiz.questions.length-1?"Ver resultado":"Próxima pergunta";$("#submitAnswer").disabled=false}else if(quizIndex<currentQuiz.questions.length-1){quizIndex++;selectedAnswer=null;quizAnswered=false;renderQuestion()}else{let s=await get("stats","main")||{id:"main",points:0,quizzes:0,correct:0,streak:0};s.quizzes++;s.correct+=quizScore;s.points+=quizScore*10;await put("stats",s);$("#quizContent").innerHTML=`<div class="profile-head"><div class="avatar">✳</div><p class="eyebrow">DESAFIO CONCLUÍDO</p><h1>${quizScore} de ${currentQuiz.questions.length}</h1><p class="muted">Você conquistou ${quizScore*10} pontos. Continue explorando e construindo conhecimento.</p><button class="primary-btn" id="quizDone">Voltar ao início</button></div>`;$("#quizProgress").style.width="100%";renderProfile()}}
function startDaily(){let ids=Object.keys(window.ATLAS_QUIZZES);startQuiz(ids[Math.floor(Date.now()/86400000)%ids.length])}
async function exportData(){let data={app:"ATLAS",version:1,exportedAt:new Date().toISOString(),progress:await all("progress"),favorites:await all("favorites"),stats:await all("stats"),settings:await all("settings")};let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`atlas-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);toast("Backup exportado. Guarde o arquivo em local seguro.")}
async function importData(file){try{let d=JSON.parse(await file.text());if(d.app!=="ATLAS"||!Array.isArray(d.progress))throw Error("Arquivo inválido");for(let k of ["progress","favorites","stats","settings"])for(let item of (d[k]||[]))await put(k,item);toast("Backup restaurado com sucesso.");renderProfile();renderHome()}catch(e){toast("Não foi possível importar esse backup.")}}
document.addEventListener("click",async e=>{
 let tab=e.target.closest("[data-tab]");if(tab){showTab(tab.dataset.tab);return}
 let lesson=e.target.closest("[data-lesson]");if(lesson){openLesson(lesson.dataset.lesson);return}
 let cat=e.target.closest("[data-category]");if(cat){filter=cat.dataset.category;showTab("explore");return}
 let f=e.target.closest("[data-filter]");if(f){filter=f.dataset.filter;renderChips();renderExplore();return}
 let quiz=e.target.closest("[data-quiz]");if(quiz){startQuiz(quiz.dataset.quiz);return}
 let ans=e.target.closest("[data-answer]");if(ans&&!quizAnswered){selectedAnswer=Number(ans.dataset.answer);renderQuestion();return}
 if(e.target.id==="submitAnswer"){answerAction();return}
 if(e.target.id==="quizDone"){showTab("home");return}
 if(e.target.id==="nextStep"){nextStep();return}
 if(e.target.id==="prevStep"&&currentStep>0){currentStep--;await saveProgress();renderStep();return}
 if(e.target.id==="closeReader"){await saveProgress();showTab("home");return}
 if(e.target.id==="closeQuiz"){showTab("challenges");return}
 if(e.target.id==="readerFavorite"){let f=await get("favorites",currentLesson.id);if(f)await del("favorites",currentLesson.id);else await put("favorites",{id:currentLesson.id});updateFavoriteButton();toast(f?"Removido dos favoritos":"Adicionado aos favoritos");return}
 if(e.target.id==="dailyQuizBtn"){startDaily();return}
 if(e.target.id==="exportBtn"||e.target.id==="backupBtn"){exportData();return}
 if(e.target.id==="importBtn"){$("#importFile").click();return}
 if(e.target.id==="resetBtn"){if(confirm("Isso apagará seu progresso e favoritos deste navegador. Tem certeza?")){for(let n of ["progress","favorites","stats","settings"])await new Promise(r=>tx(n,"readwrite").clear().onsuccess=r);toast("Dados locais apagados.");renderProfile();renderHome()}return}
 if(e.target.closest("[data-go]"))showTab(e.target.closest("[data-go]").dataset.go);
});
$("#searchInput").addEventListener("input",renderExplore);
$("#importFile").addEventListener("change",e=>{if(e.target.files[0])importData(e.target.files[0]);e.target.value=""});
$("#textSettings").addEventListener("click",()=>{let b=$("#readerBody");b.style.fontSize=b.style.fontSize==="19px"?"16px":b.style.fontSize==="16px"?"18px":"19px";toast("Tamanho do texto ajustado.")});
(async()=>{try{await openDB();await renderHome();renderChips();await renderProfile();showTab("home");let today=new Date().toDateString(),st=await get("stats","main")||{id:"main",points:0,quizzes:0,correct:0,streak:0,lastDay:""};if(st.lastDay!==today){let yesterday=new Date(Date.now()-86400000).toDateString();st.streak=st.lastDay===yesterday?(st.streak||0)+1:1;st.lastDay=today;await put("stats",st)}$("#streak").textContent=st.streak||0;if("serviceWorker"in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(()=>{});}catch(e){console.error(e);toast("Não foi possível abrir o banco local.")}})();
})();