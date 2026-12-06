const $=s=>document.querySelector(s); const modal=$('#modal'), toast=$('#toast');
function showToast(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(window.__toast);window.__toast=setTimeout(()=>toast.classList.remove('show'),2600)}
function openModal(type){modal.classList.add('show');modal.setAttribute('aria-hidden','false');$('#modalTitle').textContent=type==='login'?'Welcome back':'Join Vingup Chat';$('#modalText').textContent=type==='login'?'Log in to your Vingup Chat account.':'Create your Vingup Chat account.';$('#authPass').autocomplete=type==='login'?'current-password':'new-password';setTimeout(()=>$('#authUser').focus(),50)}
function closeModal(){modal.classList.remove('show');modal.setAttribute('aria-hidden','true')}
document.addEventListener('click',e=>{const btn=e.target.closest('[data-modal]');if(btn)openModal(btn.dataset.modal);if(e.target==modal||e.target.closest('#closeModal'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('#authForm').addEventListener('submit',e=>{e.preventDefault();showToast('Account service is ready to connect — no real account was created.');closeModal()});
$('#menuBtn').addEventListener('click',()=>{const n=$('#nav'),open=n.classList.toggle('open');$('#menuBtn').setAttribute('aria-expanded',open)});
document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>$('#nav').classList.remove('open')));
$('#refreshBtn').addEventListener('click',()=>{const g=$('#exploreGrid');g.classList.add('refreshing');setTimeout(()=>g.classList.remove('refreshing'),500);showToast('Explore refreshed')});
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

async function loadReleaseLinks(){
  try{
    const r=await fetch('update.json',{cache:'no-store'});
    if(!r.ok)return;
    const m=await r.json();
    const play=document.getElementById('playStoreBtn');
    const apk=document.getElementById('downloadApkBtn');
    if(m.playStoreUrl){
      play.href=m.playStoreUrl;
      play.style.display='inline-flex';
    }
    if(m.apkUrl){
      apk.href=m.apkUrl;
      apk.style.display='inline-flex';
    }
  }catch(e){}
}
loadReleaseLinks();
