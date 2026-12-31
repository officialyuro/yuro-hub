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
// Count link clicks: shows in Google Analytics as the event "select_content" (Content type = where, Content ID = what).
document.addEventListener('click',function(ev){
 var a=ev.target.closest&&ev.target.closest('a[href],#bell,input[name=pick]'); if(!a||!window.gtag) return;
 var h=a.getAttribute('href')||'', sec=a.closest('[id]:not(a):not(button):not(input)');
 var where=a.id==='bell'?'bell':a.name==='pick'?'guide_choice':(/^https?:/.test(h)&&!/yurohq\.com/.test(h))?'outbound_link':(sec&&sec.id)||(a.closest('nav')?'nav':a.closest('footer')?'footer':a.closest('header')?'top':'page');
 var what=a.id==='bell'?'rang the bell':a.name==='pick'?a.id.replace('w-',''):((a.getAttribute('aria-label')||a.textContent||'').replace(/\s+/g,' ').trim().slice(0,80)||h);
 if(h.charAt(0)==='/') what=h.split('?')[0]+' '+what.replace(/^(\d+)(?=\D)/,'$1. ');
 gtag('event','select_content',{content_type:where,content_id:what,link_text:what,link_url:h.split('?')[0]});
},true);
})();
