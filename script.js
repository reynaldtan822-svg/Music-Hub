const API_KEY="AIzaSyCL24kjOEM35bBHTk-H-6R7uRV4iFvHd18";
const $=s=>document.querySelector(s);
const form=$("#searchForm"),input=$("#query"),btn=$("#searchBtn"),list=$("#list"),status=$("#status"),errorBox=$("#errorBox");
function esc(x){return String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function showError(title,message,details=""){errorBox.innerHTML=`<strong>${esc(title)}</strong>${esc(message)}${details?`<br><br><small>${esc(details)}</small>`:""}<br><button onclick="location.reload()">Reload</button>`;errorBox.classList.remove("hidden")}
function clearError(){errorBox.classList.add("hidden");errorBox.textContent=""}
function explain(code,apiMessage){
 if(code===400)return ["Invalid API request","Google rejected the request. Check that YouTube Data API v3 is enabled and the API key is correct.",apiMessage];
 if(code===403){
   const m=String(apiMessage||"").toLowerCase();
   if(m.includes("quota"))return ["YouTube API quota exceeded","Your project has reached its daily API quota. Wait for the quota reset or check Google Cloud quotas.",apiMessage];
   if(m.includes("referer")||m.includes("referrer"))return ["API key referrer restriction blocked the request","Your API key restrictions do not allow this GitHub Pages URL. Update the key's website/referrer restriction in Google Cloud.",apiMessage];
   if(m.includes("api key"))return ["API key rejected","Check that the key is active and YouTube Data API v3 is enabled for the same Google Cloud project.",apiMessage];
   return ["YouTube API access denied","Check API restrictions, billing/quota status, and whether YouTube Data API v3 is enabled.",apiMessage];
 }
 if(code===429)return ["Too many requests","Try again shortly.",apiMessage];
 if(code>=500)return ["YouTube service error","YouTube returned a temporary server error. Try again later.",apiMessage];
 return ["Search failed","Check your internet connection and API configuration.",apiMessage];
}
async function search(term){
 clearError();term=term.trim();
 if(!term){showError("Missing search term","Type a song, artist, or video title before pressing Search.");return}
 if(API_KEY.includes("PASTE_")){showError("API key is not configured","Open script.js and replace PASTE_YOUR_YOUTUBE_API_KEY_HERE with your YouTube Data API v3 key. Never use an unrestricted key.");return}
 btn.disabled=true;btn.textContent="Searching…";status.textContent="Connecting to YouTube…";list.innerHTML='<div class="loading">Searching live results…</div>';
 try{
  const u=new URL("https://www.googleapis.com/youtube/v3/search");
  u.searchParams.set("part","snippet");u.searchParams.set("q",term);u.searchParams.set("type","video");u.searchParams.set("maxResults","12");u.searchParams.set("key",API_KEY);
  const r=await fetch(u);let d={};try{d=await r.json()}catch{}
  if(!r.ok){const a=explain(r.status,d?.error?.message);throw Object.assign(new Error(a[1]),{friendly:a[0],detail:a[2],code:r.status})}
  const items=d.items||[];status.textContent=`Live results for “${term}”`;
  if(!items.length){list.innerHTML='<div class="loading">No YouTube videos found.</div>';return}
  list.innerHTML=items.map(v=>`<article class="card"><img class="thumb" src="${esc(v.snippet.thumbnails?.high?.url||v.snippet.thumbnails?.medium?.url||v.snippet.thumbnails?.default?.url)}" alt="" loading="lazy"><div class="meta"><h3>${esc(v.snippet.title)}</h3><p>${esc(v.snippet.channelTitle)}</p><small>YouTube video</small></div><div class="actions"><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id.videoId)}">▶ Open</a></div></article>`).join("");
 }catch(e){list.innerHTML="";status.textContent="Search failed.";showError(e.friendly||"Network error",e.message||"Unable to connect to YouTube.",e.detail||"Check your connection and API settings.")}finally{btn.disabled=false;btn.textContent="Search"}
}
form.addEventListener("submit",e=>{e.preventDefault();search(input.value)});
document.querySelectorAll(".chips button").forEach(b=>b.addEventListener("click",()=>{input.value=b.dataset.q;search(input.value)}));
