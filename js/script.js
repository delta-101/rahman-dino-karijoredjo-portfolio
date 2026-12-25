'use strict';
document.documentElement.classList.add('js');
const menu = document.querySelector('.menu-button');
const nav = document.getElementById('nav');
const links = [...nav.querySelectorAll('a')];
const mobile = matchMedia('(max-width: 1050px)');
function closeMenu(focus = false) {
  nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Menu openen');
  if (focus) menu.focus();
}
menu.addEventListener('click',()=>{
  if (nav.classList.contains('open')) closeMenu();
  else { nav.classList.add('open'); menu.setAttribute('aria-expanded','true'); menu.setAttribute('aria-label','Menu sluiten'); }
});
links.forEach(link=>link.addEventListener('click',()=>closeMenu()));
document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')) closeMenu(true);});
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu();});
mobile.addEventListener('change',()=>closeMenu());
const sections=links.map(l=>document.querySelector(l.getAttribute('href')));
const progress=document.getElementById('progress');
let ticking=false;
function updateScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  progress.style.width=`${max>0?Math.min(100,Math.max(0,scrollY/max*100)):0}%`;
  let active=sections[0];
  for(const section of sections){if(section.getBoundingClientRect().top<=Math.min(200,innerHeight*.3))active=section;}
  if(max>0 && scrollY>=max-5)active=sections.at(-1);
  links.forEach(l=>{if(l.hash==='#'+active.id)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');});
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}},{passive:true});
addEventListener('resize',updateScroll);updateScroll();
document.getElementById('year').textContent=new Date().getFullYear();
// De lokale HTML-grafiek werkt zonder externe scripts. Chart.js is een optionele, expliciete online weergave.
const bars=[...document.querySelectorAll('.bar-item')];
const years=bars.map(b=>b.dataset.year);
const values=bars.map(b=>Number(b.dataset.count));
const selection=document.getElementById('chart-selection');
const fallback=document.getElementById('fallback-chart');
const canvasWrap=document.getElementById('canvas-wrap');
const enhance=document.getElementById('enhance-chart');
const help=document.getElementById('chart-help');
let chart=null;
function selectYear(index){
  bars.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  selection.textContent=`${years[index]} · ${values[index]} registraties`;
}
bars.forEach((b,i)=>b.addEventListener('click',()=>selectYear(i)));
enhance.hidden=false;
function showLocal(){
  canvasWrap.hidden=true;fallback.hidden=false;enhance.textContent='Chart.js-weergave';help.textContent='Selecteer een jaar om het aantal registraties te bekijken.';
}
function loadChart(){
  if(window.Chart)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/chart.js@4.4.8/dist/chart.umd.min.js';
    script.referrerPolicy='no-referrer';
    let settled=false;
    const timer=setTimeout(()=>finish(false),6000);
    function finish(ok){if(settled)return;settled=true;clearTimeout(timer);if(ok&&window.Chart)resolve();else{script.remove();reject(new Error('Chart.js niet beschikbaar'));}}
    script.onload=()=>finish(true);script.onerror=()=>finish(false);document.head.append(script);
  });
}
enhance.addEventListener('click',async()=>{
  if(!canvasWrap.hidden){showLocal();return;}
  enhance.disabled=true;enhance.textContent='Grafiek laden…';
  try{
    await loadChart();
    canvasWrap.hidden=false;fallback.hidden=true;
    if(!chart){
      chart=new window.Chart(document.getElementById('education-chart'),{type:'bar',data:{labels:years,datasets:[{label:'Registraties',data:values,backgroundColor:'#5c9df4',hoverBackgroundColor:'#b5d8ff',borderRadius:5,borderSkipped:false}]},options:{responsive:true,maintainAspectRatio:false,animation:matchMedia('(prefers-reduced-motion: reduce)').matches?false:{duration:450},plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>`${ctx.parsed.y} registraties`}}},scales:{x:{ticks:{color:'#afbed1',autoSkip:false,maxRotation:45,minRotation:0},grid:{display:false}},y:{beginAtZero:true,suggestedMax:250,ticks:{stepSize:50,color:'#afbed1'},grid:{color:'#2a3b52'}}},onClick:(_,items)=>{if(items.length)selectYear(items[0].index);}}});
    }else chart.resize();
    enhance.textContent='Lokale weergave';help.textContent='Beweeg over een staaf of tik erop. Gebruik de tabel hieronder voor alle jaarcijfers.';
  }catch(err){showLocal();help.textContent='Chart.js is niet bereikbaar. De lokale interactieve grafiek blijft beschikbaar.';}
  finally{enhance.disabled=false;}
});
// Contactgegevens komen alleen uit het door de eigenaar ingevulde configuratiebestand.
const contact=window.PORTFOLIO_CONTACT||{};
const contactLinks=document.getElementById('contact-links');
const verified=[];
if(typeof contact.email==='string'&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact.email))verified.push(['E-mail','mailto:'+contact.email]);
for(const [key,label] of [['linkedin','LinkedIn'],['website','Website'],['github','GitHub']]){
  try{const url=new URL(contact[key]);if(url.protocol==='https:'&& !url.username&&!url.password)verified.push([label,url.href]);}catch{}
}
if(verified.length){contactLinks.replaceChildren();for(const [label,href] of verified){const a=document.createElement('a');a.className='button secondary';a.textContent=label;a.href=href;if(href.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer';}contactLinks.append(a);}}
