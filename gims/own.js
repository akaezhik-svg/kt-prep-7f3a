/* Мои файлы и заметки: хранится только в браузере этого телефона */
(function(){
var DB=null,mem=[];
function openDB(cb){
 try{var r=indexedDB.open('sdk-own',1);
  r.onupgradeneeded=function(){r.result.createObjectStore('f',{keyPath:'id'});};
  r.onsuccess=function(){DB=r.result;cb(true);};r.onerror=function(){cb(false);};
 }catch(e){cb(false);}
}
function all(key,cb){
 if(!DB){cb(mem.filter(function(x){return x.key===key;}));return;}
 try{var out=[],rq=DB.transaction('f').objectStore('f').openCursor();
  rq.onsuccess=function(){var c=rq.result;if(c){if(c.value.key===key)out.push(c.value);c.continue();}else{out.sort(function(a,b){return a.t-b.t;});cb(out);}};
  rq.onerror=function(){cb([]);};}catch(e){cb([]);}
}
function put(it,cb){
 if(!DB){mem.push(it);cb(true);return;}
 try{var tx=DB.transaction('f','readwrite');tx.objectStore('f').put(it);tx.oncomplete=function(){cb(true);};tx.onerror=function(){cb(false);};}catch(e){cb(false);}
}
function del(it,cb){
 if(!DB){mem=mem.filter(function(x){return x.id!==it.id;});cb();return;}
 try{var tx=DB.transaction('f','readwrite');tx.objectStore('f').delete(it.id);tx.oncomplete=cb;}catch(e){cb();}
}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}
function shrink(file,cb){
 if(!/^image\//.test(file.type)){cb(file);return;}
 var url=URL.createObjectURL(file),im=new Image();
 im.onload=function(){var M=1600,w=im.width,h=im.height,k=Math.min(1,M/Math.max(w,h));
  var c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  c.toBlob(function(b){URL.revokeObjectURL(url);cb(b||file);},'image/jpeg',0.85);};
 im.onerror=function(){URL.revokeObjectURL(url);cb(file);};im.src=url;
}
function mount(host,key,title){
 var css='.own{max-width:760px;margin:24px auto;padding:0 16px;font-family:Montserrat,Arial,sans-serif}.own .oc{background:#dbeaf7;color:#12324a;border-radius:22px;padding:15px;border-top:5px solid #d32027}.own h2{margin:0 0 6px;font-size:1.02rem;font-weight:800;color:#12324a}.own p{margin:6px 0;font-size:.82rem;line-height:1.45}.own textarea{width:100%;box-sizing:border-box;min-height:90px;border:0;border-radius:14px;padding:10px;font:500 .9rem Montserrat,Arial,sans-serif;color:#12324a;background:#fff;resize:vertical}.own .ob{border:0;border-radius:14px;padding:11px 16px;margin:8px 8px 0 0;background:#d32027;color:#fff;font:700 .85rem Montserrat,Arial,sans-serif;cursor:pointer}.own .it{display:flex;gap:10px;align-items:center;background:#fff;border-radius:14px;padding:8px;margin:8px 0}.own .it img{width:64px;height:64px;object-fit:cover;border-radius:10px;flex:none;cursor:pointer}.own .it .nm{flex:1;min-width:0;font-size:.8rem;font-weight:600;overflow-wrap:anywhere}.own .it button{border:0;background:#fdeaea;color:#5a1115;border-radius:10px;padding:8px 10px;font:700 .75rem Arial;cursor:pointer}.own .big{position:fixed;inset:0;background:rgba(0,0,0,.9);z-index:9999;display:flex;align-items:center;justify-content:center;padding:10px}.own .big img{max-width:100%;max-height:100%}';
 if(!document.getElementById('own-css')){var s=el('style');s.id='own-css';s.textContent=css;document.head.appendChild(s);}
 var w=el('div','own');var c=el('div','oc');w.appendChild(c);
 c.appendChild(el('h2','',title||'Мои файлы и заметки'));
 c.appendChild(el('p','','Добавь свои фото, карты, схемы, треки и документы, а также свои заметки и нюансы. Всё хранится только на этом телефоне и не уходит на сайт.'));
 var ta=el('textarea');ta.placeholder='Мои заметки, нюансы, что важно не забыть';
 try{ta.value=localStorage.getItem('own-n-'+key)||'';}catch(e){}
 ta.oninput=function(){try{localStorage.setItem('own-n-'+key,ta.value);}catch(e){}};c.appendChild(ta);
 var inp=el('input');inp.type='file';inp.multiple=true;inp.accept='image/*,.pdf,.gpx,.txt,.doc,.docx,.xls,.xlsx';inp.style.display='none';c.appendChild(inp);
 var b=el('button','ob','Добавить файл или фото');b.onclick=function(){inp.click();};c.appendChild(b);
 var msg=el('p','','');c.appendChild(msg);var list=el('div');c.appendChild(list);
 function draw(){all(key,function(a){list.innerHTML='';a.forEach(function(it){
  var r=el('div','it'),isImg=/^image\//.test(it.blob.type||it.type);
  var th;if(isImg){th=el('img');th.src=URL.createObjectURL(it.blob);th.onclick=function(){var bg=el('div','big');var im=el('img');im.src=th.src;bg.appendChild(im);bg.onclick=function(){bg.remove();};w.appendChild(bg);};}
  else{th=el('div','','');th.style.cssText='width:64px;height:64px;border-radius:10px;background:#12324a;color:#fff;display:grid;place-items:center;font-size:.7rem;font-weight:800;flex:none';th.textContent=(it.name.split('.').pop()||'файл').slice(0,4).toUpperCase();}
  r.appendChild(th);r.appendChild(el('div','nm',it.name));
  var d=el('button','','Убрать');d.onclick=function(){del(it,draw);};r.appendChild(d);list.appendChild(r);});});}
 inp.onchange=function(){var fs=Array.prototype.slice.call(inp.files||[]);var n=fs.length;if(!n)return;msg.textContent='Сохраняю...';
  fs.forEach(function(f){shrink(f,function(bl){put({id:key+'-'+Date.now()+'-'+Math.random().toString(36).slice(2),key:key,name:f.name,type:f.type,blob:bl,t:Date.now()},function(ok){n--;if(!ok)msg.textContent='Не удалось сохранить файл: в этом окне хранилище недоступно.';if(n===0){if(ok)msg.textContent='';draw();inp.value='';}});});});};
 host.appendChild(w);
 openDB(function(ok){if(!ok)msg.textContent='Хранилище файлов недоступно в этом окне: заметки сохраняются, файлы только до закрытия страницы.';draw();});
}
window.OWN={mount:mount};
if(!window.OWN_NOAUTO){var f=(location.pathname.split('/').pop()||'index').replace('.html','');mount(document.body,f);}
})();
