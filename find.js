/* カタログの検索結果とサークル詳細に「＋ 登録」を付ける。BrowserActivity が末尾に登録ずみの一覧と色を差し込んで、カタログのページで実行する。
   アプリに渡すのは、押されたサークルの、画面に出ている情報だけ。一覧をまとめて取り出すことはしない(カタログの決まり)。 */
(function(C){
  if(window.__cm){window.__cm(C);return 1}
  /* 色は端末のテーマ色。BrowserActivity が __cmt に入れる */
  var D={pri:'#006a66',onp:'#ffffff',sc:'#cce8e5',osc:'#324b49',tc:'#d0e4ff',otc:'#314962',bg:'#e9efee',card:'#f4fbf9',hi:'#e3e9e8',ink:'#161d1c',sub:'#3f4948',ol:'#6f7978',line:'#bec9c7',ec:'#ffdad6',oec:'#93000a',inv:'#2b3231',oinv:'#ecf2f0'},T=window.__cmt||D;
  var byW={},byK={},last='';
  function idx(){byW={};byK={};C.reg.forEach(function(r){if(r.w)byW[r.w]=r;else if(r.k)byK[r.k]=r})}
  function send(o){try{return window.prompt('cm:'+JSON.stringify(o))==='ok'}catch(e){return false}}
  var nf=function(s){return String(s==null?'':s).normalize('NFKC').trim()};
  /* 「1日目 西「あ」40b」「1日目(火)西あ40b」 */
  function place(t){var m=/([123])\s*日目[^東西南]{0,12}[東西南]?\s*[「『]?([ぁ-んァ-ヶA-Za-z])[」』]?\s*(\d{1,2})\s*(ab|a|b)?/.exec(nf(t));return m?{day:+m[1],block:m[2],num:+m[3],ab:m[4]||''}:null}
  /* 画面を作っている部品(Vue)から、そのサークルの表示用データを探す。見つからなければ画面の文字から読む */
  function data(w){return walk(function(c){return String(c.wcid)===w&&c.name&&c.block})}
  function walk(hit){var r=document.getElementById('__nuxt'),st=[r&&r._vnode],n=0,v,i;
    try{while(st.length&&n++<80000){v=st.pop();if(!v||typeof v!=='object')continue;var c=v.props&&v.props.circle;if(c&&c.wcid&&hit(c))return c;
      if(v.component)st.push(v.component.subTree);if(v.suspense)st.push(v.suspense.activeBranch);if(Array.isArray(v.children))for(i=v.children.length;i--;)st.push(v.children[i])}}catch(e){}return null}
  function txt(e){var t=e.innerText||'';[e.__cmb,e.__cmx].forEach(function(b){if(b)t=t.replace(b.textContent,'')});return t}
  /* X のリンクから @ID を読む。共有ボタンや公式のアカウントは除く */
  function xid(u){var m=/^(?:https?:)?(?:\/\/)?(?:www\.|mobile\.)?(?:twitter|x)\.com\/(?:#!\/)?@?([A-Za-z0-9_]{1,15})(?:[\/?#]|$)/i.exec(String(u||'').trim());return m&&!/^(share|intent|home|search|hashtag|i|login|signup|explore|settings|circlems|comiketofficial)$/i.test(m[1])?m[1]:''}
  function links(o,us){us.forEach(function(u){u=String(u||'').trim();if(!o.x&&xid(u)){o.x=/^https?:/i.test(u)?u:'https://x.com/'+xid(u);return}if(!/^https?:/i.test(u))return;
    if(!o.pixiv&&/^https?:\/\/(www\.)?pixiv\.(net|me)\//i.test(u))o.pixiv=u;
    else if(!o.web&&!/(twitter|x|pixiv)\.(com|net|me)\/|circle\.ms/i.test(u))o.web=u})}
  function info(w,el,detail){var o={w:w,name:'',author:'',x:'',pixiv:'',web:'',day:0,block:'',num:0,ab:''},c=data(w),p=null;
    if(c){var s=/^(\d{1,2})(ab|a|b)?$/i.exec(nf(c.space));if(s)p={day:+c.day||0,block:nf(c.block),num:+s[1],ab:(s[2]||'').toLowerCase()};o.name=nf(c.name)&&String(c.name).trim();o.author=String(c.writer||'').trim();
      /* serviceId 1 が X。リンクがなく、ID だけのこともある */
      var sn=(c.snsExternalSites||[]).concat((c.bookStoreExternalSites||[]).filter(function(q){return q&&(q.serviceId===1||q.serviceId===2)}));links(o,sn.map(function(q){return q&&q.url}).concat([c.circleWebPage]));
      if(!o.x)sn.forEach(function(q){var a=q&&q.serviceId===1&&/^@?([A-Za-z0-9_]{1,15})$/.exec(String(q.accountId||'').trim());if(!o.x&&a&&/\D/.test(a[1]))o.x='https://x.com/'+a[1]})}
    if(!p)p=place(txt(el));if(p)for(var k in p)o[k]=p[k];
    if(detail){links(o,[].map.call(el.querySelectorAll('a.sns-logo'),function(a){return a.href}));
      [].forEach.call(el.querySelectorAll('.circle-base-information-param'),function(q){var h=q.previousElementSibling;while(h&&/rubi/.test(h.className))h=h.previousElementSibling;var l=h?nf(h.innerText):'',t=q.innerText.trim();if(l==='サークル名'||(!h&&!o.name))o.name=o.name||t;else if(l==='著者')o.author=o.author||t});
      if(!o.name){var b=el.querySelector('.circle-base-information-param.text-h6');if(b)o.name=b.innerText.trim()}}
    if(!o.name){var q=el.querySelector('.circle-name');if(q)o.name=q.innerText.trim()}
    return o}
  function lum(h){var n=parseInt(h.slice(1),16);return((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000}
  function css(e,s){e.style.cssText=s;return e}
  function mk(t,s,x){var e=document.createElement(t);if(s)css(e,s);if(x!=null)e.textContent=x;return e}
  var BASE='display:flex;align-items:center;justify-content:center;box-sizing:border-box;font:600 14px/1.2 Roboto,system-ui,sans-serif;border-radius:24px;cursor:pointer;user-select:none;-webkit-user-select:none;letter-spacing:0;';
  function paint(b){var w=b.dataset.w,r=byW[w]||byK[b.dataset.k],big=b.dataset.big;var s=(r?1:0)+'|'+(r?r.c:'')+T.pri;if(b.dataset.s===s)return;b.dataset.s=s;
    var col=r&&C.colors[r.c-1];b.textContent=r?'✓ '+(col?col.label:'登録ずみ'):big?'＋ 気になるサークルに登録':'＋ 登録';b.setAttribute('aria-pressed',r?'true':'false');
    css(b,BASE+(big?'width:100%;min-height:52px;border-radius:26px;margin:6px 0 14px;padding:4px 12px;text-align:center;font-size:15px;':'width:calc(100% - 8px);min-height:42px;margin:4px;overflow:hidden;white-space:nowrap;')+(col?'background:'+col.hex+';color:'+(lum(col.hex)>150?'#111':'#fff')+';border:2px solid '+col.hex:'background:'+T.pri+';color:'+T.onp+';border:2px solid '+T.pri))}
  function tap(b,el){var w=b.dataset.w,r=byW[w]||byK[b.dataset.k],big=!!b.dataset.big;if(r){menu(r,w,el);return}
    var o=info(w,el,big),c=data(w);if(!o.name&&!o.block){snack('読み取れませんでした。サークルを開いてから登録してください');return}
    if(!put(o,C.cur)){snack('登録できませんでした');return}
    /* 一覧に X が載っていない見せ方の時だけ、サークルのページを開いて読む道を出す */
    var id=xid(o.x),more=!id&&!big&&!(c&&c.snsExternalSites);
    snack(head(o)+' を登録しました。'+(id?'X @'+id+' も入れました':more?'':'カタログにXのリンクはありません'),[['色を変える',function(){menu(byW[w],w,el)}],more?['Xも登録',function(){location.href='/circle/'+w}]:['Xで品書きをさがす',function(){hunt(w,el)}]])}
  function head(o){return(o.block?o.block+(o.num<10?'0':'')+o.num+o.ab+' ':'')+(o.name||'')}
  /* そのサークルの X を開いて、品書きの投稿をさがす。登録していなければ先に登録する。prof なら、その人のページをそのまま開く */
  function hunt(w,el,prof){if(!ensure(w,el)){snack('読み取れませんでした。サークルを開いてからお試しください');return}
    var o=info(w,el,true),id=xof(byW[w])||xid(o.x),q=id?'from:'+id:'"'+(o.name||o.author)+'"';
    if(!send({t:'x',w:w,n:head(o),u:prof&&id?'https://x.com/'+id:'https://x.com/search?f=live&q='+encodeURIComponent(q+' (お品書き OR おしながき OR 品書き OR C109)')}))snack('Xを開けませんでした')}
  /* 登録ずみのサークルの X の ID。r.x は ID かリンク(前の版からは true だけのこともある) */
  function xof(r){var x=r&&typeof r.x==='string'?r.x:'';return xid(x)||(/^\w{1,15}$/.test(x)?x:'')}
  function put(o,c){o.t='add';o.c=c;if(!send(o))return false;var r=byW[o.w]||byK[kOf(o)];if(!r){r={n:0};C.reg.push(r)}r.w=o.w;r.k=kOf(o);r.c=c;r.x=r.x||o.x;idx();scan();return true}
  function kOf(o){return o.block?o.day+o.block+o.num+o.ab:''}
  /* 画面の下に出る知らせと、色を選ぶ窓 */
  var Z='position:fixed;z-index:2147483000;font:15px/1.5 Roboto,system-ui,sans-serif;',sn=null,st=0,ov=null;
  function snack(t,l){if(sn)sn.remove();sn=mk('div',Z+'left:10px;right:10px;bottom:'+(C.pad||12)+'px;background:'+T.inv+';color:'+T.oinv+';border-radius:20px;padding:10px 12px 10px 18px;box-sizing:border-box;min-height:52px');sn.className='cm-reg cm-snack';sn.setAttribute('role','status');sn.appendChild(mk('span','min-width:0;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical',t));
    if(l){var g=mk('div','display:flex;gap:8px;margin-top:8px');l.forEach(function(q,i){var a=mk('div',BASE+'flex:'+(i?2:1)+';min-height:44px;padding:0 8px;text-align:center;background:'+(i?T.pri:T.sc)+';color:'+(i?T.onp:T.osc),q[0]);a.setAttribute('role','button');a.onclick=function(e){e.stopPropagation();sn.remove();q[1]()};g.appendChild(a)});sn.appendChild(g)}
    document.body.appendChild(sn);clearTimeout(st);st=setTimeout(function(){sn&&sn.remove()},l?9000:4500)}
  function menu(r,w,el){if(sn)sn.remove();if(ov)ov.remove();ov=mk('div',Z+'inset:0;background:#0008;display:flex;align-items:flex-end');var s=mk('div','background:'+T.bg+';color:'+T.ink+';width:100%;box-sizing:border-box;border-radius:28px 28px 0 0;padding:22px 16px');ov.appendChild(s);ov.onclick=function(e){if(e.target===ov)ov.remove()};
    var id=xof(r)||xid(info(w,el,true).x),hd=mk('div','display:flex;gap:8px;margin-bottom:18px');[['Xで品書きをさがす',0]].concat(id?[['@'+id,1]]:[]).forEach(function(q){var a=mk('div',BASE+'flex:'+(q[1]?2:3)+';min-width:0;min-height:52px;border-radius:26px;padding:0 10px;overflow-wrap:anywhere;text-align:center;background:'+(q[1]?T.sc:T.pri)+';color:'+(q[1]?T.osc:T.onp),q[0]);a.setAttribute('role','button');if(q[1])a.setAttribute('aria-label','Xの '+q[0]+' のページを開く');a.onclick=function(){ov.remove();hunt(w,el,q[1])};hd.appendChild(a)});s.appendChild(hd);
    s.appendChild(mk('div','font-weight:600;font-size:18px;margin-bottom:12px','地図での色'));var g=mk('div','display:grid;grid-template-columns:repeat(5,1fr);gap:8px');s.appendChild(g);
    C.colors.forEach(function(k,i){var e=mk('div','display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 2px;border-radius:18px;background:'+T.card+';font-size:12px;line-height:1.25;text-align:center;cursor:pointer;border:2px solid '+(r.c===i+1?T.pri:'transparent'));e.setAttribute('role','button');e.appendChild(mk('div','width:28px;height:28px;border-radius:50%;background:'+k.hex));e.appendChild(mk('div','',k.label));
      e.onclick=function(){if(send({t:'col',w:r.w||'',k:r.k||'',c:i+1}))r.c=i+1;ov.remove();scan()};g.appendChild(e)});
    var d=mk('div','display:flex;gap:8px;margin-top:14px');s.appendChild(d);
    if(!r.n){var x=mk('div',BASE+'flex:1;min-height:48px;background:'+T.ec+';color:'+T.oec,'登録をやめる');x.setAttribute('role','button');x.onclick=function(){if(send({t:'del',w:r.w||'',k:r.k||''})){C.reg=C.reg.filter(function(q){return q!==r});idx();scan()}ov.remove()};d.appendChild(x)}
    var z=mk('div',BASE+'flex:1;min-height:48px;background:'+T.sc+';color:'+T.osc,'閉じる');z.setAttribute('role','button');z.onclick=function(){ov.remove()};d.appendChild(z);document.body.appendChild(ov)}
  /* ボタンを付ける。画面の書き換えのたびに見直す */
  function attach(el,w,big,where){var b=el.__cmb;if(!b||!b.isConnected||!el.contains(b)){b=mk('div');b.setAttribute('role','button');b.tabIndex=0;b.className='cm-reg';if(big)b.dataset.big='1';el.__cmb=b;
      ['pointerdown','mousedown','touchstart'].forEach(function(t){b.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();tap(b,el)});where(b)}
    if(b.dataset.w!==w){b.dataset.w=w;delete b.dataset.s;var p=place(txt(el));b.dataset.k=p?kOf(p):keys[w]||''}paint(b)}
  /* 登録していないサークルなら、いま選んでいる色で登録する。手で登録したサークルは色を変えずに番号だけ足す */
  function ensure(w,el){if(byW[w])return true;var o=info(w,el,true),r=byK[kOf(o)];if(!o.name&&!o.block)return false;return put(o,r?r.c:C.cur)}
  /* サークルのページの「Xで品書きをさがす」。登録のボタンのすぐ下に置く */
  function xbtn(el,w){var b=el.__cmx,r=byW[w],id=xof(r)||xid(info(w,el,true).x);if(!b||!b.isConnected||!el.contains(b)){b=el.__cmx=mk('div');b.className='cm-reg cm-x';b.setAttribute('role','button');b.tabIndex=0;
      ['pointerdown','mousedown','touchstart'].forEach(function(t){b.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();hunt(b.dataset.w,el)});el.__cmb.parentNode.insertBefore(b,el.__cmb.nextSibling)}
    b.dataset.w=w;var t='Xで品書きをさがす'+(id?'（@'+id+'）':'');if(b.textContent!==t)b.textContent=t;var s=T.sc+T.osc;if(b.dataset.s!==s){b.dataset.s=s;css(b,BASE+'width:100%;min-height:48px;margin:-6px 0 14px;padding:4px 12px;text-align:center;overflow-wrap:anywhere;font-size:15px;background:'+T.sc+';color:'+T.osc)}}
  /* 登録ずみなのに X がまだ無いサークルに、カタログのリンクを足す。データはあとから届くことがあるので、何度か見る */
  function fill(w,el,big){var b=el.__cmb,r=byW[w]||byK[b&&b.dataset.k];if(!r||r.x||(r.asked=(r.asked||0)+1)>6)return;var o=info(w,el,big);if(!o.x)return;o.t='info';o.k=r.k||kOf(o);if(send(o)){r.x=o.x;if(!r.w){r.w=w;idx();paint(b)}}}
  /* 頒布物(品名と価格が文字で載っている)に「＋ 買う物に入れる」を付ける。渡すのは押された1点だけ */
  function good(d){var i=d.querySelector('.circle-distribution-programs-information');if(!i)return null;var n=i.querySelector('.text-h6'),v=[].map.call(i.querySelectorAll('.gray-tag'),function(t){return t.nextElementSibling?t.nextElementSibling.innerText.trim():''}),p=/\d[\d,]*/.exec(nf(v[v.length-1]));
    return{name:(i.querySelector('.new-tag')?'【新刊】':'')+(n?n.innerText.trim():''),price:v.length>2&&p?+p[0].replace(/,/g,''):0,memo:v.slice(1,-1).filter(Boolean).join(' / ')}}
  function goods(d,w,el){var g=good(d);if(!g||!g.name)return;var b=d.__cmg;if(!b||!b.isConnected){b=d.__cmg=mk('div');b.className='cm-reg cm-buy';b.setAttribute('role','button');b.tabIndex=0;
      ['pointerdown','mousedown','touchstart'].forEach(function(t){b.addEventListener(t,function(e){e.stopPropagation()},{passive:true})});
      b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();var g=good(d),r;if(!g)return;if(b.dataset.on){snack('買う物に入っています。数やメモは、アプリの「買い物」で変えられます');return}
        if(!ensure(w,el)||!send({t:'buy',w:w,name:g.name,price:g.price,memo:g.memo})){snack('入れられませんでした');return}r=byW[w];if(r){r.b=r.b||[];r.b.push(g.name)}scan();snack(g.name+(g.price?' ¥'+g.price.toLocaleString('ja-JP'):'')+' を買う物に入れました')});d.querySelector('.circle-distribution-programs-information').appendChild(b)}
    var r=byW[w],on=!!(r&&r.b&&r.b.indexOf(g.name)>=0),s=(on?'1':'0')+T.pri;if(b.dataset.s===s)return;b.dataset.s=s;if(on)b.dataset.on='1';else delete b.dataset.on;b.textContent=on?'✓ 買う物に入れました':'＋ 買う物に入れる';
    css(b,BASE+'width:100%;min-height:48px;margin:8px 0 4px;font-size:15px;'+(on?'background:'+T.sc+';color:'+T.osc:'background:'+T.pri+';color:'+T.onp))}
  function shown(e){return e.getClientRects().length>0}
  var keys={};
  function scan(){var n=0;keys={};
    /* 手で登録したサークル(カタログ番号なし)と照合するため、配置が文字で出ない表示では部品のデータから配置を得る */
    if(Object.keys(byK).length&&document.querySelector('[data-webcatalog-wcid]')&&!document.querySelector('.circle-placement'))walk(function(c){var s=/^(\d{1,2})(ab|a|b)?$/i.exec(nf(c.space));if(s)keys[c.wcid]=(+c.day||0)+nf(c.block)+(+s[1])+(s[2]||'').toLowerCase();return false});
    [].forEach.call(document.querySelectorAll('[data-webcatalog-wcid]'),function(e){var w=e.getAttribute('data-webcatalog-wcid');if(!/^\d+$/.test(w))return;n++;attach(e,w,false,function(b){e.appendChild(b)});fill(w,e,false)});
    var seen=[];[].forEach.call(document.querySelectorAll('.circle-base-information'),function(q){var e=q.closest('.circle');if(!e||seen.indexOf(e)>=0)return;seen.push(e);
      var a=e.querySelector('a[href*="wcid="]'),m=a&&/[?&]wcid=(\d+)/.exec(a.getAttribute('href'))||/^\/circle\/(\d+)/i.exec(location.pathname);if(!m)return;var w=m[1];if(!shown(e))return;n++;
      attach(e,w,true,function(b){q.insertBefore(b,q.firstChild)});xbtn(e,w);
      [].forEach.call(e.querySelectorAll('.circle-distribution-programs'),function(d){goods(d,w,e)});
      fill(w,e,true)});
    var s=n>0?'1':'0';if(s!==last){last=s;send({t:'st',n:n})}}
  var tm=0;function later(){if(!tm)tm=setTimeout(function(){tm=0;scan()},120)}
  new MutationObserver(function(l){for(var i=0;i<l.length;i++){var t=l[i].target;if(!(t.closest&&t.closest('.cm-reg'))){later();return}}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-webcatalog-wcid','style']});
  window.__cm=function(c){C=c;T=window.__cmt||D;last='';idx();scan()};window.__cm.ensure=ensure;
  idx();scan();return 1})(__CTX__)
