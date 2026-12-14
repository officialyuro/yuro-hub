(function(){var C=window.YURO||{};
function q(n){return new URLSearchParams(location.search).get(n)||''}
document.querySelectorAll('form.kit').forEach(function(f){
 var r=f.querySelector('[name=referrer]'); if(r) r.value=location.href;
 f.addEventListener('submit',function(ev){
  ev.preventDefault();
  if(f.dataset.busy) return; f.dataset.busy='1';
  var b=f.querySelector('button'); if(b){b.disabled=true;b.dataset.t=b.textContent;b.textContent='One moment...'}
  var L=f.dataset.lesson||'all', src=q('utm_source')||'direct', done=false;
  try{sessionStorage.setItem('yuro_lesson',L)}catch(e){}
  function go(back){ if(done) return; done=true;
   if(back){ if(window.gtag) gtag('event','returning_lead',{form:'rows_packs',lesson:L,source:src});
     setTimeout(function(){location.href='/welcome-back/?l='+encodeURIComponent(L)},300); }
   else { if(window.gtag) gtag('event','generate_lead',{form:'rows_packs',lesson:L,source:src});
     setTimeout(function(){HTMLFormElement.prototype.submit.call(f)},300); } }
  var em=(f.querySelector('[name=email_address]')||{}).value||'';
  setTimeout(function(){go(false)},4000);
  fetch('/api/check?email='+encodeURIComponent(em.trim()),{cache:'no-store'})
   .then(function(r){return r.json()}).then(function(d){go(d&&d.status==='active')})
   .catch(function(){go(false)});
 });
});
document.querySelectorAll('a[data-pack]').forEach(function(a){a.addEventListener('click',function(){
 if(window.gtag){gtag('event','file_download',{file_name:a.getAttribute('href'),lesson:a.dataset.pack})}})});
})();