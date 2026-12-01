(function(){
  var P=window.PLANO, KEY='cardapio-semana-marcados-v1';
  var $=function(s){return document.querySelector(s)};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function toast(msg){var t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('show')},2200)}
  // Hoje: getDay 0=domingo -> índice 6
  var todayIdx=(new Date().getDay()+6)%7, sel=todayIdx;
  var hoje=new Date();
  $('#sub').textContent='Hoje: '+P.days[todayIdx].name+', '+hoje.toLocaleDateString('pt-BR',{day:'numeric',month:'long'});
  function mins(t){var m=/^(\d{1,2}):(\d{2})$/.exec(t);return m?(+m[1])*60+(+m[2]):null}
  function renderDays(){
    $('#days').innerHTML=P.days.map(function(d,i){
      return '<button data-i="'+i+'" class="'+(i===sel?'sel ':'')+(i===todayIdx?'today':'')+'">'+d.short+'</button>'}).join('');
  }
  function renderDay(){
    var d=P.days[sel], now=new Date(), cur=now.getHours()*60+now.getMinutes(), nextIdx=-1;
    if(sel===todayIdx){d.meals.forEach(function(m,i){var t=mins(m.time);if(nextIdx<0&&t!==null&&t+60>=cur)nextIdx=i})}
    $('#day').innerHTML='<h2>'+d.name+(sel===todayIdx?' · hoje':'')+'</h2><p class="summary">'+esc(d.summary)+'</p>'+
      d.meals.map(function(m,i){return '<article class="meal'+(i===nextIdx?' now':'')+'"><div class="t">'+esc(m.time)+'</div><h3>'+esc(m.title)+'</h3><p>'+esc(m.detail)+'</p></article>'}).join('')+
      '<p class="foot">Água: cerca de 2,5 L no dia. Creatina: 5 g por dia.</p>';
  }
  $('#days').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;sel=+b.dataset.i;renderDays();renderDay();window.scrollTo(0,0)});
  // Lista
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  var marked=load(), total=0;P.shop.forEach(function(s){total+=s.items.length});
  function renderLista(){
    $('#lista').innerHTML=P.shop.map(function(s){
      var n=s.items.filter(function(it){return marked[it.id]}).length;
      return '<h3 class="sec">'+esc(s.section)+' <small>'+n+'/'+s.items.length+'</small></h3>'+s.items.map(function(it){
        var on=!!marked[it.id];
        return '<label class="item'+(on?' done':'')+'"><input type="checkbox" data-id="'+it.id+'"'+(on?' checked':'')+'><span><span class="n">'+esc(it.text)+'</span><span class="m">'+esc(it.meta)+'</span></span></label>'}).join('')}).join('');
    var c=Object.keys(marked).filter(function(k){return marked[k]}).length;
    $('#progress').textContent=c+' de '+total+' itens no carrinho';
  }
  $('#lista').addEventListener('change',function(e){var id=e.target.dataset.id;if(!id)return;if(e.target.checked)marked[id]=1;else delete marked[id];save(marked);renderLista()});
  $('#reset').addEventListener('click',function(){if(!confirm('Desmarcar todos os itens da lista?'))return;marked={};save(marked);renderLista();toast('Lista desmarcada')});
  function bringText(){var out=[];P.shop.forEach(function(s){s.items.forEach(function(it){if(!marked[it.id])out.push(it.bring)})});return out.join('\n')}
  $('#copy').addEventListener('click',function(){
    var txt=bringText();if(!txt){toast('Tudo já marcado — nada para copiar');return}
    var n=txt.split('\n').length;
    function ok(){toast(n+' itens copiados. Cole no Bring!')}
    function fallback(){var ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,txt.length);var r=false;try{r=document.execCommand('copy')}catch(e){}document.body.removeChild(ta);if(r)ok();else{window.prompt('Copie a lista:',txt)}}
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(txt).then(ok,fallback)}else fallback();
  });
  // Regras
  $('#regras').innerHTML='<div class="card"><h2>Regras do plano</h2><ul>'+P.rules.map(function(r){return '<li>'+esc(r)+'</li>'}).join('')+'</ul></div>'+
    '<div class="card callout"><h2>Quando trocar</h2><p>'+esc(P.swap)+'</p></div>'+
    '<div class="card"><h2>A semana</h2><ul>'+P.days.map(function(d){return '<li><b>'+d.short+':</b> '+esc(d.summary)+'</li>'}).join('')+'</ul></div>'+
    '<p class="foot">Um plano de partida, não um aconselhamento médico. Siga sempre a orientação do seu profissional.</p>';
  // Abas
  document.querySelector('.tabbar').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    document.querySelectorAll('.tabbar button').forEach(function(x){x.classList.toggle('active',x===b)});
    document.querySelectorAll('.tab').forEach(function(t){t.classList.toggle('active',t.id==='tab-'+b.dataset.tab)});window.scrollTo(0,0)});
  renderDays();renderDay();renderLista();
  setTimeout(function(){var s=document.querySelector('.days .sel');if(s&&s.scrollIntoView)s.scrollIntoView({inline:'center',block:'nearest'})},50);
  if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js')})}
})();
