const audio=document.getElementById('audio');
const list=document.getElementById('trackList');
const empty=document.getElementById('emptyState');
const count=document.getElementById('trackCount');
let tracks=[], current=-1, objectUrl=null;

const dbPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open('MyMusicDB',1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('tracks'))db.createObjectStore('tracks',{keyPath:'id'});};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
});
async function storeTrack(track){const db=await dbPromise;return new Promise((resolve,reject)=>{const tx=db.transaction('tracks','readwrite');tx.objectStore('tracks').put(track);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
async function loadTracks(){const db=await dbPromise;return new Promise((resolve,reject)=>{const r=db.transaction('tracks').objectStore('tracks').getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});}
async function deleteTrack(id){const db=await dbPromise;return new Promise((resolve,reject)=>{const tx=db.transaction('tracks','readwrite');tx.objectStore('tracks').delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
function fmt(t){if(!Number.isFinite(t))return '0:00';return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');}
function render(){
  list.innerHTML='';empty.hidden=tracks.length>0;count.textContent=tracks.length+' Titel';
  tracks.forEach((t,i)=>{const row=document.createElement('div');row.className='track'+(i===current?' active':'');row.innerHTML=`<div class="track-cover">♫</div><div class="track-info"><b></b><small></small></div><button aria-label="Titel löschen">×</button>`;
    row.querySelector('b').textContent=t.title;row.querySelector('small').textContent=t.artist||'Unbekannter Interpret';
    row.addEventListener('click',()=>play(i));row.querySelector('button').addEventListener('click',async e=>{e.stopPropagation();if(i===current){audio.pause();current=-1;}await deleteTrack(t.id);tracks=tracks.filter(x=>x.id!==t.id);render();});
    list.appendChild(row);
  });
}
async function play(i){
  if(i<0||i>=tracks.length)return;
  current=i;if(objectUrl)URL.revokeObjectURL(objectUrl);
  objectUrl=URL.createObjectURL(tracks[i].blob);audio.src=objectUrl;
  document.getElementById('nowTitle').textContent=tracks[i].title;
  document.getElementById('nowArtist').textContent=tracks[i].artist||'Unbekannter Interpret';
  try{await audio.play();document.getElementById('playBtn').textContent='Ⅱ';}catch(e){document.getElementById('playBtn').textContent='▶';}
  render();updateMediaSession();
}
function updateMediaSession(){
  if(!('mediaSession' in navigator)||current<0)return;
  const t=tracks[current];
  navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist||'Unbekannter Interpret',album:'MyMusic'});
  navigator.mediaSession.setActionHandler('play',()=>audio.play());
  navigator.mediaSession.setActionHandler('pause',()=>audio.pause());
  navigator.mediaSession.setActionHandler('previoustrack',()=>play(Math.max(0,current-1)));
  navigator.mediaSession.setActionHandler('nexttrack',()=>play(Math.min(tracks.length-1,current+1)));
}
document.getElementById('audioFiles').addEventListener('change',async e=>{
  for(const file of e.target.files){if(!file.type.startsWith('audio/'))continue;const name=file.name.replace(/\.[^.]+$/,'');await storeTrack({id:crypto.randomUUID(),title:name,artist:'Lokale Audiodatei',blob:file});}
  tracks=await loadTracks();render();e.target.value='';
});
document.getElementById('csvFile').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;const text=await file.text();const lines=text.split(/\r?\n/);const headers=(lines.shift()||'').split(',').map(x=>x.replace(/^"|"$/g,'').trim().toLowerCase());
  const ti=headers.findIndex(x=>x.includes('track name')||x==='title');const ai=headers.findIndex(x=>x.includes('artist name')||x==='artist');
  let imported=0;for(const line of lines){if(!line.trim())continue;const cols=line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map(x=>x.replace(/,$/,'').replace(/^"|"$/g,'').replace(/""/g,'"'))||[];const title=cols[ti],artist=cols[ai];if(title){await storeTrack({id:crypto.randomUUID(),title,artist:artist||'Spotify-Playlist (nur Eintrag)',blob:null});imported++;}}
  alert(imported+' Playlist-Einträge importiert. Für die Wiedergabe brauchst du die zugehörigen Audiodateien.');tracks=await loadTracks();render();e.target.value='';
});
document.getElementById('playBtn').addEventListener('click',()=>{if(current<0){const first=tracks.findIndex(t=>t.blob);if(first>=0)play(first);return;}if(audio.paused)audio.play();else audio.pause();});
document.getElementById('prevBtn').addEventListener('click',()=>{if(current>0)play(current-1);});
document.getElementById('nextBtn').addEventListener('click',()=>{if(current<tracks.length-1)play(current+1);});
audio.addEventListener('play',()=>document.getElementById('playBtn').textContent='Ⅱ');
audio.addEventListener('pause',()=>document.getElementById('playBtn').textContent='▶');
audio.addEventListener('ended',()=>{if(current<tracks.length-1)play(current+1);});
audio.addEventListener('timeupdate',()=>{document.getElementById('currentTime').textContent=fmt(audio.currentTime);document.getElementById('duration').textContent=fmt(audio.duration);document.getElementById('progress').value=audio.duration?audio.currentTime/audio.duration*1000:0;});
document.getElementById('progress').addEventListener('input',e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/1000;});
document.getElementById('addBtn').addEventListener('click',()=>document.getElementById('audioFiles').click());
loadTracks().then(data=>{tracks=data;render();}).catch(()=>{empty.hidden=false;empty.querySelector('p').textContent='Dein Browser unterstützt den lokalen Musikspeicher möglicherweise nicht.';});
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
