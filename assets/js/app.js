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
const episodeUrlSlugs={horimiya:"horimiya",fragrant:"the-fragrant-flower-blooms-with-dignity",dressup:"my-dress-up-darling",komi:"komi-can-t-communicate",beastars:"beastars-o-lobo-bom",vinland:"vinland-saga",kon:"k-on"};
function episodeWatchUrl(key,n,kind){const slug=key==="horimiya"&&kind==="piece"?"horimiya-the-missing-pieces":episodeUrlSlugs[key];const episodeNumber=key==="horimiya"?n-(kind==="piece"?0:0):n;return slug?"https://animesonline11.com/ep/"+slug+"-episodio-"+episodeNumber+"/":""}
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
async function translateEpisodeTitles(titles){
 const out=new Array(titles.length);
 for(let start=0;start<titles.length;start+=5){
  const batch=titles.slice(start,start+5);
  await Promise.all(batch.map(async(title,j)=>{
   if(!title){out[start+j]="";return}
   try{
    const url="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=pt&dt=t&q="+encodeURIComponent(title);
    const response=await fetch(url);
    if(!response.ok)throw new Error("translation unavailable");
    const data=await response.json();
    const value=(data[0]||[]).map(part=>part?.[0]||"").join("").trim();
    out[start+j]=value||title;
   }catch{out[start+j]=title}
  }));
 }
 return out;
}
async function loadEpisodeCatalog(anime){
 if(!anime||anime.episodesLoading)return;
 anime.episodesLoading=true;
 const section=$("#detail-episodes-section"),box=$("#detail-episodes");
 section.hidden=false;box.innerHTML='<p class="episode-loading">Buscando temporadas e episódios...</p>';
 $("#detail-episode-count").textContent="Carregando";
 const api="https://api.tenrai.org/v1";
 const request=async(url)=>{let last;for(let n=0;n<3;n++){const c=new AbortController(),t=setTimeout(()=>c.abort(),18000);try{const r=await fetch(url,{signal:c.signal});if(r.status===429)throw new Error("Limite temporário da fonte. Tente novamente em instantes.");if(!r.ok)throw new Error("Catálogo indisponível (HTTP "+r.status+").");return await r.json()}catch(e){last=e;if(n<2)await new Promise(ok=>setTimeout(ok,1000*(n+1)))}finally{clearTimeout(t)}}throw last||new Error("Falha ao consultar catálogo")};
 const norm=v=>String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
 const fail=msg=>{anime.episodesLoading=false;if(activeDetail?.key!==anime.key)return;$("#detail-episode-count").textContent="Não carregado";box.innerHTML='<p class="episode-loading">'+esc(msg)+' <button id="retry-episodes" type="button">Tentar novamente</button></p>';$("#retry-episodes")?.addEventListener("click",()=>loadEpisodeCatalog(anime))};
 try{
  const query=episodeSourceNames[anime.key]||anime.search||anime.title;
  const search=await request(api+"/anime?q="+encodeURIComponent(query)+"&limit=20&sfw");
  const candidates=search.data||[];
  const main=candidates.find(x=>[x.title,x.title_english,x.title_japanese,...(x.title_synonyms||[])].some(v=>norm(v)===norm(query)))||candidates[0];
  if(!main)throw new Error("Anime não encontrado no catálogo.");
  const entries=[{id:main.mal_id,title:main.title_english||main.title||anime.title,kind:"main"}];
  if(anime.format!=="MOVIE"){
   const rel=await request(api+"/anime/"+main.mal_id+"/relations");
   const refs=(rel.data||[]).filter(x=>/sequel/i.test(x.relation||"")).flatMap(x=>x.entry||[]).filter(x=>x.type==="anime");
   for(const ref of refs){
    try{
     const detail=await request(api+"/anime/"+ref.mal_id);
     const d=detail.data;
     if(d&&["TV","TV Special","ONA"].includes(d.type)&&!entries.some(x=>x.id===d.mal_id))entries.push({id:d.mal_id,title:d.title_english||d.title||anime.title,kind:"sequel"});
    }catch(e){console.warn("Season metadata unavailable",ref.mal_id,e)}
   }
  }
  if(anime.key==="horimiya"&&!entries.some(x=>Number(x.id)===54856))entries.push({id:54856,title:"Horimiya: The Missing Pieces",kind:"piece"});
  entries.sort((a,b)=>a.kind==="main"?-1:b.kind==="main"?1:a.kind==="piece"?1:b.kind==="piece"?-1:0);
  const previous=Array.isArray(anime.seasons)?anime.seasons:[];
  const oldBySeason=new Map(previous.map((x,i)=>[Number(x.number||i+1),x]));
  const seasons=[];
  for(let si=0;si<entries.length;si++){
   const entry=entries[si];let page=1,more=true,raw=[];
   while(more&&page<=30){
    const result=await request(api+"/anime/"+entry.id+"/episodes?page="+page);
    raw.push(...(result.data||[]));more=!!result.pagination?.has_next_page;page++;
    if(more)await new Promise(ok=>setTimeout(ok,450));
   }
   const oldSeason=oldBySeason.get(si+1)||{};
   const oldEpisodes=Array.isArray(oldSeason.episodes)?oldSeason.episodes:[];
   const oldByNo=new Map(oldEpisodes.map((x,i)=>[Number(x.number||i+1),x]));
   // Títulos oficiais PT-BR confirmados em páginas da Crunchyroll.
   // Os demais são traduzidos automaticamente para PT-BR e identificados pela origem.
   const officialPtTitles={
    horimiya:{
     main:["Uma Pequena Casualidade","O Seu Outro Lado"],
     piece:["Excursão escolar","Aula de culinária"]
    },
    dressup:{
     main:["Alguém que vive no lado oposto do mesmo mundo que o meu","Quer começar a fazer isso logo?","Então, vamos sair?","Isso é da sua namorada?","O decote é o que importa mais, certo?","É sério?!","Ai, um encontro com a pessoa que eu gosto!","Aprendendo sobre iluminação","Dá para encontrar várias coisas em uma foto","Todos têm seus problemas","Estou em um motel neste momento","Essa boneca de porcelana se apaixonou"]
    },
    given:{main:["","","","","","","","","História de um Inverno"]},
    vinland:{
     main:["Qualquer lugar, menos aqui","Espada"],
     sequel:["Escravo","A Fazenda de Ketil"]
    }
   };
   const verifiedTitles=officialPtTitles[anime.key]?.[entry.kind==="piece"?"piece":entry.kind==="sequel"?"sequel":"main"]||[];
   const translated=await translateEpisodeTitles(raw.map(ep=>String(ep.title||"").trim()));
   const eps=raw.map((ep,i)=>{
    const old=oldByNo.get(i+1)||{};
    const officialName=verifiedTitles[i]||"";
    const automaticName=translated[i]||String(ep.title||"Episódio "+String(i+1).padStart(2,"0"));
    const globalNumber=anime.key==="horimiya"?i+1:seasons.reduce((sum,season)=>sum+(season.episodes?.length||0),0)+i+1;return {number:globalNumber,name:officialName||automaticName,titleSource:officialName?"oficial":"automática",originalTitle:ep.title||"",description:ep.synopsis||"Sinopse não disponível no catálogo.",image:ep.images?.jpg?.image_url||anime.cover||"",url:episodeWatchUrl(anime.key,globalNumber,entry.kind)||old.url||""};
   });
   if(eps.length)seasons.push({number:si+1,title:anime.key==="horimiya"?(entry.kind==="piece"?"Horimiya: The Missing Pieces — Temporada 2":"Horimiya — Temporada 1"):"Temporada "+(si+1),sourceTitle:entry.title,animeId:entry.id,episodes:eps});
  }
  if(!seasons.length)throw new Error("Nenhuma temporada com episódios foi encontrada.");
  anime.seasons=seasons;anime.episodes=seasons.flatMap(x=>x.episodes);anime.episodeCatalogVersion=13;anime.episodesLoading=false;persist();
  if(activeDetail?.key===anime.key)renderDetailEpisodes(anime);
 }catch(e){fail(e.name==="AbortError"?"A consulta demorou demais. Tente novamente.":e.message||"Falha ao carregar episódios.") }
}
function openDetail(a){selectedEpisodeSeason=0;activeDetail=a;$("#detail-title").textContent=a.title;$("#detail-format").textContent=a.format==="MOVIE"?"FILME":a.format==="OVA"?"OVA / ESPECIAL":"SÉRIE DE ANIME";$("#detail-cover").src=a.cover||"";$("#detail-cover").alt="Capa de "+a.title;$("#detail-banner").style.backgroundImage=a.banner?`url("${a.banner}")`:"linear-gradient(130deg,#43365f,#17263d)";$("#detail-tags").innerHTML=a.genres.map(g=>`<span class="genre">${esc(g)}</span>`).join("");const streamLinks=(a.externalLinks||[]).filter(x=>x.type==="STREAMING");$("#detail-facts").innerHTML=[a.score?"★ "+(a.score/10).toFixed(1)+"/10":null,a.year,a.studio,a.episodesLabel].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join("")+(streamLinks.length?`<span>Onde procurar: ${streamLinks.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noreferrer" style="color:#c4b5ef">${esc(x.site)}</a>`).join(" · ")}</span>`:"<span>Streaming: confirme a disponibilidade na sua região.</span>");$("#detail-description").textContent=a.description||"Sinopse ainda não disponível no catálogo.";renderDetailEpisodes(a);if(!Array.isArray(a.episodes)||!a.episodes.length||a.episodeCatalogVersion!==13||(a.key==="horimiya"&&(!Array.isArray(a.seasons)||a.seasons.length<2)))loadEpisodeCatalog(a);$("#detail-status").textContent=a.watched?"Marcar como não assistido":"Marcar como assistido";const watch=$("#detail-watch");if(!a.watchUrl&&episodeUrlSlugs[a.key]){a.watchUrl=episodeWatchUrl(a.key,1,a.seasons?.[0]?.kind);persist()}watch.href=a.watchUrl||"#";watch.hidden=!a.watchUrl;$("#detail-watch-config").hidden=!!a.watchUrl;$("#detail-anilist").href=a.url;$("#modal").hidden=false;document.body.style.overflow="hidden"}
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
let selectedEpisodeSeason=0;
// selectedEpisodeSeason is declared above.

function renderDetailEpisodes(a){
 const section=$("#detail-episodes-section"),box=$("#detail-episodes");
 const seasons=Array.isArray(a.seasons)&&a.seasons.length?a.seasons:[{number:1,title:"Temporada 1",episodes:Array.isArray(a.episodes)?a.episodes:[]}];
 const total=seasons.reduce((n,x)=>n+(x.episodes||[]).length,0);
 section.hidden=!total;
 selectedEpisodeSeason=Math.min(selectedEpisodeSeason,seasons.length-1);
 const season=seasons[selectedEpisodeSeason]||seasons[0];
 const heading=section.querySelector(".episode-heading");
 if(heading){
  heading.innerHTML='<div><span class="eyebrow">EPISÓDIOS</span><h3>Escolha onde continuar</h3></div><div class="episode-heading-tools"><span id="detail-episode-count">'+total+' episódios · '+seasons.length+' temporada(s)</span><label class="sr-only" for="episode-season-select">Selecionar temporada</label><select id="episode-season-select" aria-label="Selecionar temporada">'+seasons.map((x,i)=>'<option value="'+i+'" '+(i===selectedEpisodeSeason?'selected':'')+'>'+esc(x.title||("Temporada "+(i+1)))+'</option>').join("")+'</select></div>';
 }
 box.classList.add("episode-grid");
 box.innerHTML=(season.episodes||[]).map((ep,i)=>'<article class="episode-card"><div class="episode-art">'+(ep.image?'<img src="'+esc(ep.image)+'" alt="Capa de '+esc(ep.name)+'" loading="lazy">':'<div class="episode-art-placeholder">EP '+String(i+1).padStart(2,"0")+'</div>')+'</div><div class="episode-card-info"><b>'+"EP "+String(ep.number||i+1)+" - "+esc(ep.name||("Episódio "+String(i+1).padStart(2,"0")))+'</b><p class="episode-description">'+esc(ep.description||"Sinopse não disponível.")+'</p><a '+(ep.url?'href="'+esc(ep.url)+'" target="_blank" rel="noopener noreferrer"':'aria-disabled="true"')+' class="episode-watch '+(!ep.url?'disabled':'')+'">▶ '+(ep.url?'Assistir episódio':'URL não configurada')+'</a></div></article>').join("");
 $("#episode-season-select").addEventListener("change",e=>{selectedEpisodeSeason=Number(e.target.value)||0;renderDetailEpisodes(a)});
}
$("#episode-add").addEventListener("click",()=>{const name=$("#episode-name").value.trim(),url=safeUrl($("#episode-url").value),image=safeUrl($("#episode-image").value);if(!name){alert("Informe o nome do episódio.");$("#episode-name").focus();return}if(!url){alert("Informe uma URL válida para assistir ao episódio.");$("#episode-url").focus();return}episodeDraft.push({name,url,image});$("#episode-name").value="";$("#episode-url").value="";$("#episode-image").value="";renderEpisodeManager()});
$("#episode-manager-list").addEventListener("input",e=>{const input=e.target.closest("[data-episode-url-index]");if(input){const ep=episodeDraft[Number(input.dataset.episodeUrlIndex)];if(ep)ep.url=safeUrl(input.value)||input.value.trim();}});$("#episode-manager-list").addEventListener("click",e=>{const b=e.target.closest("[data-episode-remove]");if(!b)return;episodeDraft.splice(Number(b.dataset.episodeRemove),1);renderEpisodeManager()});

async function findAniList(title){const query="query ($search:String){Media(search:$search,type:ANIME){id title{english romaji} description(asHtml:false) coverImage{extraLarge large} bannerImage episodes averageScore genres format seasonYear siteUrl studios(isMain:true){nodes{name}} externalLinks{site url type}}}";try{const r=await fetch("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({query,variables:{search:title}})});if(!r.ok)return null;const j=await r.json();return j.data?.Media||null}catch{return null}}
function openManager(){renderManager();$("#manager").hidden=false;document.body.style.overflow="hidden";resetAnimeForm();$("#form-title").focus()}
function closeManager(){if(!$("#manager").hidden){$("#manager").hidden=true;document.body.style.overflow="";$("#manage-open").focus()}}
$("#manage-open").addEventListener("click",openManager);$("#manager-close").addEventListener("click",closeManager);$("#manager").addEventListener("click",e=>{if(e.target===$("#manager"))closeManager()});$("#form-reset").addEventListener("click",resetAnimeForm);
$("#manager-list").addEventListener("click",e=>{const move=e.target.closest("[data-move]");if(move){const i=catalog.findIndex(a=>a.key===move.dataset.key),j=i+(move.dataset.move==="up"?-1:1);if(i<0||j<0||j>=catalog.length)return;[catalog[i],catalog[j]]=[catalog[j],catalog[i]];persist();render();renderManager();return}const edit=e.target.closest("[data-edit]");if(edit){const a=catalog.find(x=>x.key===edit.dataset.edit);if(a)fillAnimeForm(a);return}const del=e.target.closest("[data-delete]");if(del){const a=catalog.find(x=>x.key===del.dataset.delete);if(!a)return;if(!confirm('Excluir "'+a.title+'" da sua biblioteca?'))return;catalog=catalog.filter(x=>x.key!==a.key);if(activeDetail?.key===a.key)closeDetail();persist();render();renderManager();resetAnimeForm()}});
$("#anime-form").addEventListener("submit",async e=>{e.preventDefault();const title=$("#form-title").value.trim();if(!title)return;const key=$("#edit-key").value;const typedWatchUrl=$("#form-watch-url").value.trim();if(typedWatchUrl&&!safeUrl(typedWatchUrl)){alert("A URL geral para assistir precisa começar com http:// ou https://.");$("#form-watch-url").focus();return}const existing=key?catalog.find(a=>a.key===key):null;if(!existing&&catalog.some(a=>a.title.toLocaleLowerCase()===title.toLocaleLowerCase())){alert("Este anime já está na sua biblioteca.");return}const btn=$("#form-submit");btn.disabled=true;btn.textContent="Salvando...";try{const media=existing?null:await findAniList(title);const base=existing||{};const m=media||{};const newKey=existing?existing.key:"custom-"+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36));const item={...base,key:newKey,title,search:existing?.search||title,manual:true,format:$("#form-format").value,year:Number($("#form-year").value)||m.seasonYear||null,episodesLabel:$("#form-episodes").value.trim()||(m.episodes?m.episodes+" episódios":""),studio:$("#form-studio").value.trim()||m.studios?.nodes?.[0]?.name||"",cover:safeUrl($("#form-cover").value)||m.coverImage?.extraLarge||m.coverImage?.large||"",banner:safeUrl($("#form-banner").value)||m.bannerImage||"",watchUrl:safeUrl($("#form-watch-url").value),episodes:episodeDraft.map(x=>({...x})),seasons:existing?.seasons||[],description:$("#form-description").value.trim()||(m.description||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim(),watched:$("#form-watched").checked,score:existing?.score??m.averageScore??null,genres:existing?.genres?.length?existing.genres:(m.genres||[]),url:existing?.url||m.siteUrl||"https://anilist.co",apiId:existing?.apiId||m.id||null,externalLinks:existing?.externalLinks||m.externalLinks||[],statusNote:existing?.statusNote||"Adicionado à sua biblioteca"};if(existing){catalog=catalog.map(a=>a.key===key?item:a)}else{catalog.push(item)}persist();render();renderManager();closeManager();openDetail(item);}catch(err){console.error(err);alert("Não foi possível salvar este anime. Tente novamente.")}finally{btn.disabled=false;btn.textContent=key?"Salvar alterações":"Adicionar à biblioteca"}});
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