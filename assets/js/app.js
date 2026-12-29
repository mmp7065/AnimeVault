const STORAGE_KEY="animevault:library:v2";
const initial=[
 {key:"horimiya",search:"Horimiya",title:"Horimiya",watched:true,episodesLabel:"26 episódios · 2 partes",format:"TV",statusNote:"Adaptação em duas partes concluídas"},
 {key:"fragrant",search:"The Fragrant Flower Blooms with Dignity",title:"The Fragrant Flower Blooms with Dignity",watched:true,episodesLabel:"13 episódios",format:"TV",statusNote:"1ª temporada concluída"},
 {key:"yourname",search:"Your Name",title:"Your Name",watched:true,episodesLabel:"1 filme · 1h47",format:"MOVIE",statusNote:"Filme concluído"},
 {key:"dressup",search:"My Dress-Up Darling",title:"My Dress-Up Darling",watched:false,episodesLabel:"24 episódios · 2 temporadas",format:"TV",statusNote:"2 temporadas lançadas"},
 {key:"komi",search:"Komi Can't Communicate",title:"Komi Can't Communicate",watched:false,episodesLabel:"24 episódios · 2 temporadas",format:"TV",statusNote:"2 temporadas lançadas"},
 {key:"given",search:"Given",title:"Given",watched:false,episodesLabel:"11 episódios + filmes",format:"TV",statusNote:"Série e filmes relacionados"},
 {key:"silent",search:"A Silent Voice",title:"A Silent Voice",watched:false,episodesLabel:"1 filme · 2h10",format:"MOVIE",statusNote:"Filme concluído"},
 {key:"weathering",search:"Weathering with You",title:"Weathering with You",watched:false,episodesLabel:"1 filme · 1h55",format:"MOVIE",statusNote:"Filme concluído"},
 {key:"monster",search:"My Little Monster",title:"My Little Monster",watched:false,episodesLabel:"13 episódios",format:"TV",statusNote:"Temporada de TV concluída"},
 {key:"beastars",search:"BEASTARS",title:"BEASTARS",watched:false,episodesLabel:"48 episódios · 3 temporadas",format:"TV",statusNote:"Série animada concluída"},
 {key:"vinland",search:"VINLAND SAGA",title:"Vinland Saga",watched:false,episodesLabel:"48 episódios · 2 temporadas",format:"TV",statusNote:"2 temporadas lançadas"},
 {key:"kon",search:"K-ON!",title:"K-ON!",watched:false,episodesLabel:"39 episódios · 2 temporadas",format:"TV",statusNote:"Série e especiais relacionados"}
];
const aliases={
 horimiya:"Horimiya",fragrant:"The Fragrant Flower Blooms with Dignity",yourname:"Your Name",dressup:"My Dress-Up Darling",komi:"Komi Can't Communicate",given:"Given",silent:"A Silent Voice",weathering:"Weathering with You",monster:"My Little Monster",beastars:"BEASTARS",vinland:"Vinland Saga",kon:"K-ON!"
};
let catalog=initial.map(x=>({...x,score:null,genres:[],year:null,studio:"",cover:"",banner:"",description:"",watchUrl:"",url:"https://anilist.co"}));
let currentFilter="all",genreFilter="",activeDetail=null;let episodeDraft=[];
const $=s=>document.querySelector(s);
function restore(){try{const raw=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");if(raw&&Array.isArray(raw.items)){catalog=raw.items.map(a=>({...a,genres:Array.isArray(a.genres)?a.genres:[],externalLinks:Array.isArray(a.externalLinks)?a.externalLinks:[]}));initial.forEach(seed=>{if(!catalog.some(a=>a.key===seed.key))catalog.push({...seed,score:null,genres:[],year:null,studio:"",cover:"",banner:"",description:"",url:"https://anilist.co"})});return}if(raw&&typeof raw==="object"){catalog.forEach(a=>{if(typeof raw[a.key]?.watched==="boolean")a.watched=raw[a.key].watched;if(Number.isInteger(raw[a.key]?.progress))a.progress=raw[a.key].progress})}const old=JSON.parse(localStorage.getItem("animevault:v1:watch-status")||"{}");catalog.forEach(a=>{if(typeof old[a.title]==="boolean")a.watched=old[a.title]})}catch(e){console.warn("Não foi possível restaurar a biblioteca",e)}}
function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({version:3,items:catalog}))}catch(e){alert("Não foi possível salvar. O armazenamento do navegador pode estar cheio ou desativado.")}}
function graphQuery(){const terms=["Horimiya","Kaoru Hana wa Rin to Saku","Kimi no Na wa.","Sono Bisque Doll wa Koi wo Suru","Komi-san wa, Komyushou desu.","Given","Koe no Katachi","Tenki no Ko","Tonari no Kaibutsu-kun","BEASTARS","VINLAND SAGA","K-ON!"];return `query { ${terms.map((t,i)=>`m${i}: Media(search:${JSON.stringify(t)},type:ANIME){id title{english romaji native} description(asHtml:false) coverImage{extraLarge large} bannerImage episodes duration averageScore genres status format seasonYear siteUrl studios(isMain:true){nodes{name}} externalLinks{site url type}}`).join(" ")} }`}
async function loadAniList(){const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);try{const res=await fetch("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({query:graphQuery()}),signal:ctl.signal});if(!res.ok)throw new Error("AniList respondeu "+res.status);const json=await res.json();if(json.errors)throw new Error(json.errors[0].message);catalog.forEach(a=>{const i=Object.keys(aliases).indexOf(a.key);if(i<0||a.manual)return;const m=json.data?.["m"+i];if(!m)return;a.apiId=m.id;a.score=m.averageScore;a.genres=m.genres||[];a.year=m.seasonYear;a.studio=m.studios?.nodes?.[0]?.name||"";a.cover=m.coverImage?.extraLarge||m.coverImage?.large||"";a.banner=m.bannerImage||"";a.description=(m.description||"").replace(/<[^>]*>/g," ").replace(/~!/g,"").replace(/!~/g,"").replace(/\s+/g," ").trim();a.url=m.siteUrl||"https://anilist.co/anime/"+m.id;a.externalLinks=m.externalLinks||[];a.apiEpisodes=m.episodes;a.apiStatus=m.status;a.apiFormat=m.format;a.apiTitle=m.title?.english||m.title?.romaji||a.title});}catch(e){console.warn("AniList indisponível; usando dados locais.",e)}finally{clearTimeout(timer);render();setHero()}}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function counts(){const done=catalog.filter(a=>a.watched).length;$("#total").textContent=catalog.length;$("#watched").textContent=done;$("#pending").textContent=catalog.length-done;$("#hero-count").textContent=catalog.length;$("#all-count").textContent=catalog.length;$("#mean-score").textContent=(catalog.filter(a=>a.score).length?Math.round(catalog.filter(a=>a.score).reduce((s,a)=>s+a.score,0)/catalog.filter(a=>a.score).length)+"%":"—")}
function filtered(){let q=$("#search").value.toLowerCase().trim(),arr=catalog.filter(a=>{const matches=!q||[a.title,a.search,a.studio,...a.genres].join(" ").toLowerCase().includes(q);const filter=currentFilter==="all"||(currentFilter==="completed"&&a.watched)||(currentFilter==="watching"&&!a.watched)||(currentFilter==="movie"&&a.format==="MOVIE");const genre=!genreFilter||a.genres.includes(genreFilter);return matches&&filter&&genre});const sort=$("#sort").value;if(sort==="score")arr.sort((a,b)=>(b.score||0)-(a.score||0));if(sort==="title")arr.sort((a,b)=>a.title.localeCompare(b.title));if(sort==="year")arr.sort((a,b)=>(b.year||0)-(a.year||0));return arr}
function render(){counts();const arr=filtered();$("#visible-count").textContent=arr.length;if(!arr.length){$("#grid").innerHTML='<div class="empty-state"><b>Nenhum anime encontrado</b><small>Tente outro termo ou filtro.</small></div>';return}$("#grid").innerHTML=arr.map(a=>`<article class="anime-card" data-key="${a.key}" tabindex="0" role="button" aria-label="Ver detalhes de ${esc(a.title)}"><div class="cover-wrap"><div class="cover-placeholder">${esc(a.title.slice(0,2).toUpperCase())}</div>${a.cover?`<img class="cover" src="${esc(a.cover)}" alt="Capa de ${esc(a.title)}" loading="lazy" onload="this.previousElementSibling.style.display='none'" onerror="this.remove()">`:""}<div class="cover-shade"></div>${a.score?`<div class="score"><span>★</span> ${(a.score/10).toFixed(1)}</div>`:""}<span class="status-pill ${a.watched?"done":""}">${a.watched?"✓ Assistido":"＋ Na fila"}</span></div><div class="card-body"><h3 class="card-title">${esc(a.title)}</h3><div class="card-sub">${esc(a.year||"Ano não informado")} · ${esc(a.studio||"Estúdio não informado")}</div><div class="genre-row">${a.genres.slice(0,3).map(g=>`<span class="genre">${esc(g)}</span>`).join("")||'<span class="genre">Anime</span>'}</div><div class="card-foot"><span>${esc(a.episodesLabel)}</span><div class="card-actions">${a.watchUrl?`<a class="watch-btn" href="${esc(a.watchUrl)}" target="_blank" rel="noopener noreferrer" data-watch-link>▶ Assistir</a>`:""}<button data-toggle="${a.key}" type="button">${a.watched?"Desmarcar":"Assistido ✓"}</button></div></div></div></article>`).join("")}
function setHero(){const a=catalog.find(x=>x.banner)||catalog.find(x=>x.key==="fragrant")||catalog[0];if(a?.banner){$("#hero").style.backgroundImage=`url("${a.banner}")`;$("#hero-credit").textContent="ARTE PROMOCIONAL · "+(a.title||"ANIME").toUpperCase()} }
function toggle(key){const a=catalog.find(x=>x.key===key);if(!a)return;a.watched=!a.watched;persist();render();if(activeDetail?.key===key)openDetail(a)}

const episodeSourceNames={horimiya:"Horimiya",fragrant:"Kaoru Hana wa Rin to Saku",yourname:"Kimi no Na wa.",dressup:"Sono Bisque Doll wa Koi wo Suru",komi:"Komi-san wa, Komyushou desu.",given:"Given",silent:"Koe no Katachi",weathering:"Tenki no Ko",monster:"Tonari no Kaibutsu-kun",beastars:"BEASTARS",vinland:"VINLAND SAGA",kon:"K-ON!"};
const episodeCache=new Set();
async function loadEpisodeCatalog(anime){
 if(!anime)return;
 const section=$("#detail-episodes-section"),box=$("#detail-episodes");
 section.hidden=false;
 const query=episodeSourceNames[anime.key]||anime.title;
 box.innerHTML='<p class="episode-loading">Carregando catálogo de episódios...</p>';
 $("#detail-episode-count").textContent="Buscando";
 const api="https://api.tenrai.org/v1";
 const request=async(url)=>{
  let lastError;
  for(let attempt=0;attempt<3;attempt++){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
   try{
    const response=await fetch(url,{signal:controller.signal,cache:"default"});
    if(response.status===429){
     const wait=Math.min(15000,Math.max(1500,Number(response.headers.get("Retry-After"))*1000||3000));
     await new Promise(resolve=>setTimeout(resolve,wait));
     lastError=new Error("Limite temporário de consultas. Tentando novamente...");
     continue;
    }
    if(!response.ok)throw new Error("Catálogo respondeu HTTP "+response.status+".");
    return await response.json();
   }catch(error){
    lastError=error;
    if(error.name==="AbortError")lastError=new Error("A fonte de episódios demorou a responder.");
    if(attempt<2)await new Promise(resolve=>setTimeout(resolve,1200*(attempt+1)));
   }finally{clearTimeout(timer)}
  }
  throw lastError||new Error("Não foi possível consultar o catálogo.");
 };
 const showError=msg=>{
  if(activeDetail?.key!==anime.key)return;
  $("#detail-episode-count").textContent="Falha na busca";
  box.innerHTML='<p class="episode-loading">'+esc(msg)+' <button type="button" id="retry-episodes">Tentar novamente</button></p>';
  $("#retry-episodes")?.addEventListener("click",()=>loadEpisodeCatalog(anime));
 };
 try{
  const norm=v=>String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
  const q=norm(query);
  const result=await request(api+"/anime?q="+encodeURIComponent(query)+"&limit=15&sfw");
  const items=result.data||[];
  const match=items.find(x=>[x.title,x.title_english,x.title_japanese,...(x.title_synonyms||[])].some(v=>norm(v)===q))||items[0];
  if(!match)throw new Error("Anime não encontrado na fonte de episódios.");
  let episodes=[];
  if(match.type==="Movie"||anime.format==="MOVIE"){
   episodes=[{number:1,name:anime.title+" — Filme completo",description:match.synopsis||anime.description||"Sinopse não disponível.",image:match.images?.jpg?.large_image_url||anime.cover||"",url:""}];
  }else{
   let page=1,more=true;
   while(more&&page<=50){
    const resultPage=await request(api+"/anime/"+match.mal_id+"/episodes?page="+page);
    episodes.push(...(resultPage.data||[]).map(ep=>({
     number:Number(ep.mal_id)||null,
     name:ep.title||("Episódio "+ep.mal_id),
     description:ep.synopsis||"Sinopse não disponível na fonte.",
     image:ep.images?.jpg?.image_url||anime.cover||"",
     url:""
    })));
    more=!!resultPage.pagination?.has_next_page;
    page++;
    if(more)await new Promise(resolve=>setTimeout(resolve,1300));
   }
  }
  if(!episodes.length)throw new Error("A fonte não retornou episódios para este anime.");
  const previous=Array.isArray(anime.episodes)?anime.episodes:[];
  const byNo=new Map(previous.map((ep,i)=>[Number(ep.number||i+1),ep]));
  anime.episodes=episodes.map((ep,i)=>{
   const old=byNo.get(Number(ep.number||i+1))||{};
   return {...ep,url:old.url||"",name:old.name||ep.name,description:old.description||ep.description,image:old.image||ep.image};
  });
  anime.episodesLoading=false;episodeCache.add(anime.key);persist();
  if(activeDetail?.key===anime.key)renderDetailEpisodes(anime);
 }catch(error){
  anime.episodesLoading=false;
  showError(error.message||"Erro ao carregar episódios. Tente novamente.");
 }
}

function openDetail(a){activeDetail=a;$("#detail-title").textContent=a.title;$("#detail-format").textContent=a.format==="MOVIE"?"FILME":a.format==="OVA"?"OVA / ESPECIAL":"SÉRIE DE ANIME";$("#detail-cover").src=a.cover||"";$("#detail-cover").alt="Capa de "+a.title;$("#detail-banner").style.backgroundImage=a.banner?`url("${a.banner}")`:"linear-gradient(130deg,#43365f,#17263d)";$("#detail-tags").innerHTML=a.genres.map(g=>`<span class="genre">${esc(g)}</span>`).join("");const streamLinks=(a.externalLinks||[]).filter(x=>x.type==="STREAMING");$("#detail-facts").innerHTML=[a.score?"★ "+(a.score/10).toFixed(1)+"/10":null,a.year,a.studio,a.episodesLabel].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join("")+(streamLinks.length?`<span>Onde procurar: ${streamLinks.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noreferrer" style="color:#c4b5ef">${esc(x.site)}</a>`).join(" · ")}</span>`:"<span>Streaming: confirme a disponibilidade na sua região.</span>");$("#detail-description").textContent=a.description||"Sinopse ainda não disponível no catálogo.";renderDetailEpisodes(a);if(!Array.isArray(a.episodes)||!a.episodes.length)loadEpisodeCatalog(a);$("#detail-status").textContent=a.watched?"Marcar como não assistido":"Marcar como assistido";const watch=$("#detail-watch");watch.href=a.watchUrl||"#";watch.hidden=!a.watchUrl;$("#detail-watch-config").hidden=!!a.watchUrl;$("#detail-anilist").href=a.url;$("#modal").hidden=false;document.body.style.overflow="hidden"}
function closeDetail(){$("#modal").hidden=true;document.body.style.overflow="";activeDetail=null}
$("#grid").addEventListener("click",e=>{if(e.target.closest("[data-watch-link]"))return;const btn=e.target.closest("[data-toggle]");if(btn){e.stopPropagation();toggle(btn.dataset.toggle);return}const card=e.target.closest("[data-key]");if(card)openDetail(catalog.find(a=>a.key===card.dataset.key))});
$("#grid").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-key]"))openDetail(catalog.find(a=>a.key===e.target.dataset.key))});
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{currentFilter=b.dataset.filter;genreFilter="";document.querySelectorAll(".filter-btn").forEach(x=>x.classList.toggle("selected",x===b));render()}));
document.querySelectorAll("[data-filter-link]").forEach(b=>b.addEventListener("click",()=>{currentFilter=b.dataset.filterLink;genreFilter="";document.querySelectorAll(".filter-btn").forEach(x=>x.classList.toggle("selected",x.dataset.filter===currentFilter));render()}));
document.querySelectorAll("[data-genre]").forEach(b=>b.addEventListener("click",()=>{genreFilter=b.dataset.genre;currentFilter="all";document.querySelectorAll(".filter-btn").forEach(x=>x.classList.toggle("selected",x.dataset.filter==="all"));render()}));
$("#search").addEventListener("input",render);$("#sort").addEventListener("change",render);$("#modal-close").addEventListener("click",closeDetail);$("#modal").addEventListener("click",e=>{if(e.target===$("#modal"))closeDetail()});$("#detail-status").addEventListener("click",()=>{if(activeDetail)toggle(activeDetail.key)});$("#detail-watch-config").addEventListener("click",()=>{if(!activeDetail)return;const key=activeDetail.key;closeDetail();openManager();const a=catalog.find(x=>x.key===key);if(a)fillAnimeForm(a);$("#form-watch-url").focus()});document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeDetail();closeManager();}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#search").focus()}});
function safeUrl(value){try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return ""}}
function resetAnimeForm(){episodeDraft=[];renderEpisodeManager();$("#anime-form").reset();$("#edit-key").value="";$("#form-submit").textContent="Adicionar à biblioteca";$("#form-hint").textContent="Ao adicionar, o AnimeVault tentará encontrar capa, nota e gêneros no AniList."}
function fillAnimeForm(a){episodeDraft=Array.isArray(a.episodes)?a.episodes.map(x=>({...x})):[];renderEpisodeManager();$("#edit-key").value=a.key;$("#form-title").value=a.title||"";$("#form-format").value=a.format||"TV";$("#form-year").value=a.year||"";$("#form-episodes").value=a.episodesLabel||"";$("#form-studio").value=a.studio||"";$("#form-cover").value=a.cover||"";$("#form-banner").value=a.banner||"";$("#form-watch-url").value=a.watchUrl||"";$("#form-description").value=a.description||"";$("#form-watched").checked=!!a.watched;$("#form-submit").textContent="Salvar alterações";$("#form-hint").textContent="Editando este título. As informações preenchidas manualmente serão preservadas.";$("#form-title").focus()}
function renderManager(){const box=$("#manager-list");$("#manager-total").textContent=catalog.length+" título(s)";box.innerHTML=catalog.map((a,i)=>'<div class="manager-item"><span class="order-number">'+(i+1)+'</span><div class="manager-thumb">'+(a.cover?'<img src="'+esc(a.cover)+'" alt="">':'<span>✦</span>')+'</div><div class="manager-item-info"><b>'+esc(a.title)+'</b><small>'+esc(a.year||"Ano não informado")+' · '+(a.watched?"Assistido":"Na fila")+'</small></div><div class="order-controls"><button type="button" data-move="up" data-key="'+esc(a.key)+'" '+(i===0?"disabled":"")+' aria-label="Mover '+esc(a.title)+' para cima">↑</button><button type="button" data-move="down" data-key="'+esc(a.key)+'" '+(i===catalog.length-1?"disabled":"")+' aria-label="Mover '+esc(a.title)+' para baixo">↓</button></div><button type="button" data-edit="'+esc(a.key)+'" aria-label="Editar '+esc(a.title)+'">Editar</button><button type="button" class="danger-btn" data-delete="'+esc(a.key)+'" aria-label="Excluir '+esc(a.title)+'">Excluir</button></div>').join("")||'<div class="empty-state"><b>Sua biblioteca está vazia</b><small>Adicione seu primeiro anime pelo formulário.</small></div>'}

function renderEpisodeManager(){const box=$("#episode-manager-list");if(!box)return;box.innerHTML=episodeDraft.map((ep,i)=>'<div class="episode-manager-row episode-edit-row"><span>'+String(i+1).padStart(2,"0")+'</span><div class="episode-edit-main"><b>'+esc(ep.name)+'</b><small>'+esc(ep.description||"Sinopse não disponível.")+'</small><input type="url" data-episode-url-index="'+i+'" value="'+esc(ep.url||"")+'" placeholder="Cole aqui a URL para assistir este episódio"><small>'+(ep.image?'Capa carregada automaticamente':'Capa indisponível')+'</small></div><button type="button" data-episode-remove="'+i+'" class="danger-btn">Remover</button></div>').join("")||'<p class="episode-empty">Os episódios serão carregados automaticamente ao abrir os detalhes do anime.</p>'}
function renderDetailEpisodes(a){const section=$("#detail-episodes-section"),box=$("#detail-episodes");const eps=Array.isArray(a.episodes)?a.episodes:[];section.hidden=!eps.length;$("#detail-episode-count").textContent=eps.length+" episódio(s)";box.innerHTML=eps.map((ep,i)=>'<article class="episode-card"><div class="episode-art">'+(ep.image?'<img src="'+esc(ep.image)+'" alt="Capa de '+esc(ep.name)+'" loading="lazy">':'<div class="episode-art-placeholder">EP '+String(i+1).padStart(2,"0")+'</div>')+'</div><div class="episode-card-info"><b>'+esc(ep.name||("Episódio "+(i+1)))+'</b><a '+(ep.url?'href="'+esc(ep.url)+'" target="_blank" rel="noopener noreferrer"':'aria-disabled="true"')+' class="episode-watch '+(!ep.url?'disabled':'')+'">▶ Assistir episódio</a></div></article>').join("")}
$("#episode-add").addEventListener("click",()=>{const name=$("#episode-name").value.trim(),url=safeUrl($("#episode-url").value),image=safeUrl($("#episode-image").value);if(!name){alert("Informe o nome do episódio.");$("#episode-name").focus();return}if(!url){alert("Informe uma URL válida para assistir ao episódio.");$("#episode-url").focus();return}episodeDraft.push({name,url,image});$("#episode-name").value="";$("#episode-url").value="";$("#episode-image").value="";renderEpisodeManager()});
$("#episode-manager-list").addEventListener("input",e=>{const input=e.target.closest("[data-episode-url-index]");if(input){const ep=episodeDraft[Number(input.dataset.episodeUrlIndex)];if(ep)ep.url=safeUrl(input.value)||input.value.trim();}});$("#episode-manager-list").addEventListener("click",e=>{const b=e.target.closest("[data-episode-remove]");if(!b)return;episodeDraft.splice(Number(b.dataset.episodeRemove),1);renderEpisodeManager()});

async function findAniList(title){const query="query ($search:String){Media(search:$search,type:ANIME){id title{english romaji} description(asHtml:false) coverImage{extraLarge large} bannerImage episodes averageScore genres format seasonYear siteUrl studios(isMain:true){nodes{name}} externalLinks{site url type}}}";try{const r=await fetch("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({query,variables:{search:title}})});if(!r.ok)return null;const j=await r.json();return j.data?.Media||null}catch{return null}}
function openManager(){renderManager();$("#manager").hidden=false;document.body.style.overflow="hidden";resetAnimeForm();$("#form-title").focus()}
function closeManager(){if(!$("#manager").hidden){$("#manager").hidden=true;document.body.style.overflow="";$("#manage-open").focus()}}
$("#manage-open").addEventListener("click",openManager);$("#manager-close").addEventListener("click",closeManager);$("#manager").addEventListener("click",e=>{if(e.target===$("#manager"))closeManager()});$("#form-reset").addEventListener("click",resetAnimeForm);
$("#manager-list").addEventListener("click",e=>{const move=e.target.closest("[data-move]");if(move){const i=catalog.findIndex(a=>a.key===move.dataset.key),j=i+(move.dataset.move==="up"?-1:1);if(i<0||j<0||j>=catalog.length)return;[catalog[i],catalog[j]]=[catalog[j],catalog[i]];persist();render();renderManager();return}const edit=e.target.closest("[data-edit]");if(edit){const a=catalog.find(x=>x.key===edit.dataset.edit);if(a)fillAnimeForm(a);return}const del=e.target.closest("[data-delete]");if(del){const a=catalog.find(x=>x.key===del.dataset.delete);if(!a)return;if(!confirm('Excluir "'+a.title+'" da sua biblioteca?'))return;catalog=catalog.filter(x=>x.key!==a.key);if(activeDetail?.key===a.key)closeDetail();persist();render();renderManager();resetAnimeForm()}});
$("#anime-form").addEventListener("submit",async e=>{e.preventDefault();const title=$("#form-title").value.trim();if(!title)return;const key=$("#edit-key").value;const typedWatchUrl=$("#form-watch-url").value.trim();if(typedWatchUrl&&!safeUrl(typedWatchUrl)){alert("A URL geral para assistir precisa começar com http:// ou https://.");$("#form-watch-url").focus();return}const existing=key?catalog.find(a=>a.key===key):null;if(!existing&&catalog.some(a=>a.title.toLocaleLowerCase()===title.toLocaleLowerCase())){alert("Este anime já está na sua biblioteca.");return}const btn=$("#form-submit");btn.disabled=true;btn.textContent="Salvando...";try{const media=existing?null:await findAniList(title);const base=existing||{};const m=media||{};const newKey=existing?existing.key:"custom-"+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36));const item={...base,key:newKey,title,search:existing?.search||title,manual:true,format:$("#form-format").value,year:Number($("#form-year").value)||m.seasonYear||null,episodesLabel:$("#form-episodes").value.trim()||(m.episodes?m.episodes+" episódios":""),studio:$("#form-studio").value.trim()||m.studios?.nodes?.[0]?.name||"",cover:safeUrl($("#form-cover").value)||m.coverImage?.extraLarge||m.coverImage?.large||"",banner:safeUrl($("#form-banner").value)||m.bannerImage||"",watchUrl:safeUrl($("#form-watch-url").value),episodes:episodeDraft.map(x=>({...x})),description:$("#form-description").value.trim()||(m.description||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim(),watched:$("#form-watched").checked,score:existing?.score??m.averageScore??null,genres:existing?.genres?.length?existing.genres:(m.genres||[]),url:existing?.url||m.siteUrl||"https://anilist.co",apiId:existing?.apiId||m.id||null,externalLinks:existing?.externalLinks||m.externalLinks||[],statusNote:existing?.statusNote||"Adicionado à sua biblioteca"};if(existing){catalog=catalog.map(a=>a.key===key?item:a)}else{catalog.push(item)}persist();render();renderManager();closeManager();openDetail(item);}catch(err){console.error(err);alert("Não foi possível salvar este anime. Tente novamente.")}finally{btn.disabled=false;btn.textContent=key?"Salvar alterações":"Adicionar à biblioteca"}});
$("#today").textContent=new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short",year:"numeric"}).format(new Date()).toUpperCase();
// Inicialização resiliente: a biblioteca local aparece antes de qualquer consulta externa.
function startLibrary(){
 const grid=$("#grid");
 try{
  restore();
  render();
  // Mesmo se uma API externa travar, nunca deixe a tela presa no estado de carregamento.
  const fallback=setTimeout(()=>{
   if(grid?.querySelector(".loading-state")){
    try{render()}catch(err){console.error("Falha ao desenhar a biblioteca",err);grid.innerHTML='<div class="empty-state"><b>Não foi possível exibir a biblioteca</b><small>Atualize a página para tentar novamente.</small></div>'}
   }
  },2500);
  Promise.resolve(loadAniList()).catch(err=>{
   console.warn("Atualização online indisponível; mantendo biblioteca local.",err);
  }).finally(()=>clearTimeout(fallback));
 }catch(err){
  console.error("Falha ao iniciar AnimeVault",err);
  if(grid)grid.innerHTML='<div class="empty-state"><b>Não foi possível iniciar a biblioteca</b><small>Recarregue a página. Seus dados salvos permanecem no navegador.</small></div>';
 }
}
startLibrary();