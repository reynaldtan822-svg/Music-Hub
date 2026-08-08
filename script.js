const $ = s => document.querySelector(s);
const results = $('#results');
const input = $('#searchInput');
const status = $('#status');
const modal = $('#downloadModal');
let selected = null;
let quality = '128';

const demoResults = [
  {title:'Midnight Drive — Chill Mix', channel:'MusicHub Demo', duration:'3:42', img:'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80'},
  {title:'Dreamy Nights — Lofi Session', channel:'MusicHub Demo', duration:'4:18', img:'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=400&q=80'},
  {title:'Ocean Waves — Relaxing Instrumental', channel:'MusicHub Demo', duration:'5:07', img:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80'}
];

function showToast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2600);
}

function render(items){
  results.innerHTML='';
  items.forEach((x,i)=>{
    const card=document.createElement('div');
    card.className='result';
    card.innerHTML=`
      <img class="thumb" src="${x.img}" alt="">
      <div class="meta"><h4>${escapeHtml(x.title)}</h4><p>${escapeHtml(x.channel)} • ${x.duration}</p></div>
      <div class="result-actions">
        <button class="preview" data-i="${i}">▶ Preview</button>
        <button class="download" data-i="${i}">↓ Download</button>
      </div>`;
    results.appendChild(card);
  });
  document.querySelectorAll('.download').forEach(b=>b.onclick=()=>openDownload(items[b.dataset.i]));
  document.querySelectorAll('.preview').forEach(b=>b.onclick=()=>showToast('Preview player can be connected to your authorized media source.'));
}

function escapeHtml(s){return s.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));}

function search(){
  const q=input.value.trim();
  if(!q){showToast('Type a song, artist, or YouTube URL first.');return;}
  status.textContent=`Showing demo results for “${q}”. Connect the backend for live YouTube search.`;
  render(demoResults.map(x=>({...x,title:q+' — '+x.title.split(' — ')[1]})));
}
$('#searchBtn').onclick=search;
input.addEventListener('keydown',e=>{if(e.key==='Enter')search()});
document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{input.value=b.dataset.query;search()});

function openDownload(item){
  selected=item;
  $('#modalTitle').textContent=item.title;
  $('#modalChannel').textContent=item.channel+' • '+item.duration;
  $('#modalArt').style.backgroundImage=`url("${item.img}")`;
  $('#modalArt').style.backgroundSize='cover';
  modal.classList.remove('hidden');
}
$('#closeModal').onclick=()=>modal.classList.add('hidden');
modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.add('hidden')});
document.querySelectorAll('.quality').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.quality').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); quality=b.dataset.quality;
});
$('#confirmDownload').onclick=()=>{
  modal.classList.add('hidden');
  showToast(`Selected ${quality} kbps. Connect your authorized backend to start the MP3 download.`);
};
$('#historyBtn').onclick=()=>showToast('Download history will appear here after backend integration.');

render([]);
