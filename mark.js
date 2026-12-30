/* Safari のブックマークから呼ばれ、Webカタログのページに「＋ 登録」を出す (find.js を使う)。
   押したサークルだけをこのタブの中に覚え、「アプリへ渡す」で文字としてコピーする。アプリの「コピーした物を貼り付け」で入る。どこにも送信しない */
(function(){'use strict';
var me=document.currentScript,base=me?me.src.replace(/[^\/]*$/,''):'';
if(location.hostname!=='webcatalog.circle.ms'){alert('Webカタログ (webcatalog.circle.ms) のページを開いてから、このブックマークを押してください。');return}
if(window.__cmark){window.__cmark();return}
var COL=[['最優先','#e5263a'],['早めに','#ff8a1f'],['欲しい','#ffd21f'],['見たい','#3fae49'],['時間があれば','#23a6d5'],['色6','#3a62d8'],['色7','#9549c9'],['色8','#ff7fb5'],['色9','#9c7a5b']];
var Q=[],sent=0;try{Q=JSON.parse(sessionStorage.getItem('cm-q')||'[]')}catch(e){}
function key(m){return m.w||m.k||''}
function reg(){var R=[];Q.forEach(function(m){var r=R.filter(function(r){return r.w&&r.w===m.w||r.k&&r.k===m.k})[0];
  if(m.t==='add'){if(!r)R.push(r={w:m.w,k:m.block?m.day+m.block+m.num+m.ab:'',n:0,b:[]});r.c=m.c;r.x=r.x||m.x||''}
  else if(m.t==='col'&&r)r.c=m.c;else if(m.t==='del')R=R.filter(function(q){return q!==r});else if(m.t==='buy'&&r)r.b.push(m.name)});return R}
var bar=document.createElement('div');bar.className='cm-reg';bar.setAttribute('role','button');bar.tabIndex=0;
bar.style.cssText='position:fixed;z-index:2147482000;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);display:flex;align-items:center;min-height:52px;box-sizing:border-box;padding:0 22px;border-radius:26px;background:#006a66;color:#fff;font:600 15px/1.2 system-ui,sans-serif;box-shadow:0 2px 10px #0006;cursor:pointer;-webkit-user-select:none;user-select:none';
function show(){var n=reg().length;bar.textContent=n?(sent===Q.length?'✓ コピーずみ（'+n+'件）':'アプリへ渡す（'+n+'件）'):'＋登録 が使えます';bar.style.opacity=n?1:.9}
function store(){try{sessionStorage.setItem('cm-q',JSON.stringify(Q))}catch(e){}show()}
function note(t){var d=document.createElement('div');d.className='cm-reg';d.setAttribute('role','status');d.style.cssText='position:fixed;z-index:2147483600;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 12px);padding:14px 18px;border-radius:18px;background:#2b3231;color:#ecf2f0;font:15px/1.5 system-ui,sans-serif;box-shadow:0 2px 10px #0006';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},7000)}
bar.addEventListener('click',function(e){e.stopPropagation();if(!reg().length){note('気になるサークルの「＋ 登録」を押してください。');return}
  var t='サークル巡りマップのデータです。アプリの「さがす」→「コピーした物を貼り付け」で読み込みます。\ncm1:'+JSON.stringify(Q);
  function ok(){sent=Q.length;show();note('コピーしました。ホーム画面の「サークル巡り」を開いて、「さがす」→「コピーした物を貼り付け」を押してください。')}
  function old(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);var r=false;try{r=document.execCommand('copy')}catch(e){}a.remove();r?ok():note('コピーできませんでした。もう一度押してください。')}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,old);else old()});
var ask=window.prompt;window.prompt=function(m){if(typeof m!=='string'||m.slice(0,3)!=='cm:')return ask.apply(window,arguments);var o;try{o=JSON.parse(m.slice(3))}catch(e){return null}
  if(o.t==='x'){window.open(o.u,'_blank');return'ok'}if(/^(add|col|del|buy|info)$/.test(o.t)){Q.push(o);store()}return'ok'};
window.__CTX__={reg:reg(),colors:COL.map(function(c){return{label:c[0],hex:c[1]}}),cur:3,pad:78};
function put(){if(!bar.isConnected)document.body.appendChild(bar)}
window.__cmark=function(){put();note('「＋ 登録」はもう出ています。出ていない時は、ページを少し動かしてください。')};
var s=document.createElement('script');s.src=base+'find.js?'+Date.now();s.onload=function(){put();show();if(!document.querySelector('.cm-reg:not([style*="fixed"])'))note('準備ができました。検索結果やサークルのページに「＋ 登録」が出ます。')};s.onerror=function(){window.__cmark=null;alert('読み込めませんでした。電波のある所で、もう一度押してください。')};document.body.appendChild(s);
})();
