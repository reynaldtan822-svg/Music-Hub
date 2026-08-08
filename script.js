const $=s=>document.querySelector(s);
const results=$('#results'),status=$('#status'),query=$('#query');
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}
function fmt(s){s=Number(s||0);let h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${m}:${String(x).padStart(2,'0')}`}
async function search(q){q=q.trim();if(!q)return toast('Enter a search term first.');results.innerHTML='<div class="loading">Searching YouTube…</div>';status.textContent='Loading live results…';
try{const r=await fetch('/api/search?q='+encodeURIComponent(q)),d=await r.json();if(!r.ok)throw Error(d.error||'Search failed');
status.textContent=`Live YouTube results for “${q}”`;
if(!d.items?.length){results.innerHTML='<div class="empty">No results found.</div>';return}
results.innerHTML=d.items.map(v=>`<article class="result"><img class="thumb" src="${esc(v.thumbnail)}" alt="" loading="lazy"><div class="meta"><h3>${esc(v.title)}</h3><p>${esc(v.channelTitle)}</p><span>${fmt(v.duration)}</span></div><div class="actions"><a href="https://www.youtube.com/watch?v=${encodeURIComponent(v.videoId)}" target="_blank" rel="noopener">▶ Open</a><a class="primary" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.videoId)}" target="_blank" rel="noopener">YouTube ↗</a></div></article>`).join('')
}catch(e){status.textContent='Unable to load results.';results.innerHTML='<div class="empty">Check the backend and API key configuration.</div>';toast(e.message)}}
$('#searchForm').onsubmit=e=>{e.preventDefault();search(query.value)};
document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{query.value=b.dataset.q;search(b.dataset.q)});
