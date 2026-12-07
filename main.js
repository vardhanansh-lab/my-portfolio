(function(){
  var d=document, root=d.documentElement;
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}

  /* year */
  var yr=$('#yr'); if(yr) yr.textContent='© '+new Date().getFullYear()+' Ansh Vardhan';

  /* hero heat follows pointer */
  var hero=$('#hero'), reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(hero){
    var raf=0;
    hero.addEventListener('pointermove',function(e){
      var r=hero.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
      if(raf) cancelAnimationFrame(raf);
      raf=requestAnimationFrame(function(){hero.style.setProperty('--mx',x+'px');hero.style.setProperty('--my',y+'px')});
    });
    hero.addEventListener('pointerleave',function(){hero.style.removeProperty('--mx');hero.style.removeProperty('--my')});
  }

  /* reveal */
  var rv=$$('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});
    rv.forEach(function(el){io.observe(el)});
    setTimeout(function(){rv.forEach(function(el){el.classList.add('in')})},4000);
  } else rv.forEach(function(el){el.classList.add('in')});

  /* kiln meter: a real firing schedule */
  var pts=[[0,25],[.12,200],[.30,573],[.45,950],[.52,950],[.78,1250],[.86,1250],[1,180]];
  var stages=[[.12,'Drying'],[.30,'Water smoking'],[.45,'Bisque ramp'],[.52,'Bisque hold'],[.78,'Glaze ramp'],[.86,'Peak soak'],[1.01,'Cooling']];
  var W=112,H=44,MAXT=1300;
  function X(p){return p*W}
  function Y(t){return H-4-(t/MAXT)*(H-10)}
  function temp(p){
    for(var i=1;i<pts.length;i++){
      if(p<=pts[i][0]){var a=pts[i-1],b=pts[i],f=(p-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*f}
    }
    return pts[pts.length-1][1];
  }
  var dstr=pts.map(function(q,i){return (i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)}).join('');
  var kb=$('#kb'),kd=$('#kd'),kp=$('#kp'),kcr=$('#kcr'),kt=$('#kt'),ks=$('#ks');
  kb.setAttribute('d',dstr);kd.setAttribute('d',dstr);
  var tick=false, meter=$('.kiln'), foot=$('.foot');
  function upd(){
    tick=false;
    var h=d.documentElement.scrollHeight-window.innerHeight;
    var p=h>0?Math.min(1,Math.max(0,window.scrollY/h)):0;
    var t=temp(p);
    kt.textContent=Math.round(t);
    for(var i=0;i<stages.length;i++){if(p<stages[i][0]){ks.textContent=stages[i][1];break}}
    kp.setAttribute('cx',X(p).toFixed(1));kp.setAttribute('cy',Y(t).toFixed(1));
    kcr.setAttribute('width',X(p).toFixed(1));
    /* step aside so the meter never covers the footer */
    meter.classList.toggle('off',foot.getBoundingClientRect().top<window.innerHeight);
  }
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
  window.addEventListener('resize',upd);
  upd();

  /* nav highlight */
  var links=$$('.nav li a'), secs=links.map(function(a){return $(a.getAttribute('href'))});
  function nav(){
    var y=window.scrollY+120,cur=-1;
    secs.forEach(function(s,i){if(s&&s.offsetTop<=y)cur=i});
    links.forEach(function(a,i){a.classList.toggle('on',i===cur)});
  }
  window.addEventListener('scroll',nav,{passive:true});nav();

  /* spur fit intersection */
  var venn=$('#venn'), pipes=$$('#pipes .pipe'), chips=$$('.chip[data-t]'), count=$('#count'), act={};
  var names={p:'Product',s:'Strategy',g:'Growth'}, circ={p:$('#cp'),s:$('#cs'),g:$('#cg')};
  function paint(tags){
    var any=tags.length>0;
    venn.classList.toggle('f',any);
    Object.keys(circ).forEach(function(k){circ[k].classList.toggle('on',tags.indexOf(k)>-1)});
  }
  function render(){
    var sel=Object.keys(act).filter(function(k){return act[k]});
    var n=0;
    pipes.forEach(function(li){
      var t=li.getAttribute('data-t').split(' ');
      var ok=sel.every(function(k){return t.indexOf(k)>-1});
      li.hidden=!ok; if(ok)n++;
    });
    chips.forEach(function(c){c.setAttribute('aria-pressed',act[c.getAttribute('data-t')]?'true':'false')});
    paint(sel);
    if(!sel.length) count.textContent=pipes.length+' pipelines and products, all areas';
    else count.textContent=n+(n===1?' item':' items')+' in '+sel.map(function(k){return names[k]}).join(' + ')+(sel.length>1?' together':'');
  }
  chips.forEach(function(c){c.addEventListener('click',function(){var k=c.getAttribute('data-t');act[k]=!act[k];render()})});
  $('#reset').addEventListener('click',function(){act={};render()});
  pipes.forEach(function(li){
    var t=li.getAttribute('data-t').split(' ');
    li.addEventListener('mouseenter',function(){if(!Object.keys(act).some(function(k){return act[k]}))paint(t)});
    li.addEventListener('mouseleave',function(){if(!Object.keys(act).some(function(k){return act[k]}))paint([])});
  });
  render();

  /* project filters */
  var cards=$$('#grid .card'), fb=$$('#pf .chip');
  fb.forEach(function(b){b.addEventListener('click',function(){
    var f=b.getAttribute('data-f');
    fb.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    var first=true;
    cards.forEach(function(c){
      var ok=f==='all'||c.getAttribute('data-c').split(' ').indexOf(f)>-1;
      c.hidden=!ok;
      c.classList.remove('feat-off');
    });
  })});

  /* copy email */
  var cp=$('#copy');
  cp.addEventListener('click',function(){
    var addr='ansh.vardhan.cer23@iitbhu.ac.in';
    function done(){cp.textContent='Copied';setTimeout(function(){cp.textContent='Copy email'},1800)}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(addr).then(done,old)}else old();
    /* older browsers: copy through a hidden field, else show the address on the button */
    function old(){
      var t=d.createElement('textarea'),ok=false;t.value=addr;t.style.position='fixed';t.style.opacity='0';
      d.body.appendChild(t);t.select();
      try{ok=d.execCommand('copy')}catch(e){}
      d.body.removeChild(t);
      if(ok)done();else cp.textContent=addr;
    }
  });
})();
