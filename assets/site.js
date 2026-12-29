(function(){var C=window.YURO||{};
function q(n){return new URLSearchParams(location.search).get(n)||''}
document.querySelectorAll('form.kit').forEach(function(f){
 var r=f.querySelector('[name=referrer]'); if(r) r.value=location.href;
 f.addEventListener('submit',function(ev){
  ev.preventDefault();
  if(f.dataset.busy) return; f.dataset.busy='1';
  var b=f.querySelector('button'); if(b){b.disabled=true;b.dataset.t=b.textContent;b.textContent='One moment...'}
  var L=f.dataset.lesson||'all', FN=f.dataset.form||'rows_packs', src=q('utm_source')||'direct', done=false;
  var em=((f.querySelector('[name=email_address]')||{}).value||'').trim();
  try{sessionStorage.setItem('yuro_lesson',L)}catch(e){}
  function back(){
   var u=f.dataset.back||('/welcome-back/?l='+encodeURIComponent(L));
   var v=function(n){var e=f.querySelector('[name="fields['+n+']"]');return e?(e.type==='checkbox'?(e.checked?e.value:''):e.value.trim()):''};
   {
    var t=setTimeout(function(){location.href=u},2500);
    fetch('/api/tag',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:em,tag:f.dataset.tag||'',first:v('first_name'),last:v('last_name'),updates:v('updates')})})
     .catch(function(){}).then(function(){clearTimeout(t);location.href=u});
   }
  }
  function go(isBack){ if(done) return; done=true;
   if(isBack){ if(window.gtag) gtag('event','returning_lead',{form:FN,lesson:L,source:src}); back(); }
   else { if(window.gtag) gtag('event','generate_lead',{form:FN,lesson:L,source:src});
     setTimeout(function(){HTMLFormElement.prototype.submit.call(f)},300); } }
  setTimeout(function(){go(false)},4000);
  fetch('/api/check?email='+encodeURIComponent(em),{cache:'no-store'})
   .then(function(r){return r.json()}).then(function(d){go(d&&d.status==='active')})
   .catch(function(){go(false)});
 });
});
document.querySelectorAll('a[data-pack]').forEach(function(a){a.addEventListener('click',function(){
 if(window.gtag){gtag('event','file_download',{file_name:a.getAttribute('href'),lesson:a.dataset.pack})}})});
})();
