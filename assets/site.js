(function(){var C=window.YURO||{};
function q(n){return new URLSearchParams(location.search).get(n)||''}
document.querySelectorAll('form.kit').forEach(function(f){
 var r=f.querySelector('[name=referrer]'); if(r) r.value=location.href;
 f.addEventListener('submit',function(){
  try{sessionStorage.setItem('yuro_lesson',f.dataset.lesson||'all')}catch(e){}
  if(window.gtag){gtag('event','generate_lead',{form:'rows_packs',lesson:f.dataset.lesson||'all',source:q('utm_source')||'direct'})}
 });
});
document.querySelectorAll('a[data-pack]').forEach(function(a){a.addEventListener('click',function(){
 if(window.gtag){gtag('event','file_download',{file_name:a.getAttribute('href'),lesson:a.dataset.pack})}})});
})();