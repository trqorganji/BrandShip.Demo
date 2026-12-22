import './leadership-motion.css';

const leadership=document.querySelector('.about-leadership');
if(leadership){
  const cards=[...leadership.querySelectorAll('.partnership-grid > .partner-card')];
  const heading=leadership.querySelector(':scope > header');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width:800px)');
  const animations=new Set();
  leadership.classList.add('board-motion');
  cards.forEach((card,index)=>card.style.setProperty('--board-index',String(index)));
  function play(element,frames,options){
    if(!element||reduced.matches)return;
    const animation=element.animate(frames,{easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards',...options});
    animations.add(animation);
    animation.finished.catch(()=>{}).finally(()=>animations.delete(animation));
  }
  function revealCard(card){
    if(card.classList.contains('board-arrived'))return;
    card.classList.add('board-arrived');
    if(reduced.matches)return;
    const index=cards.indexOf(card);
    const delay=(compact.matches?(index===0?0:(index-1)%2):index)*110;
    play(card.querySelector('figure'),[
      {clipPath:'inset(12% 0 0 0)',opacity:.35,translate:'0 28px'},
      {clipPath:'inset(0)',opacity:1,translate:'0 0'}
    ],{duration:1100,delay});
    play(card.querySelector('h3'),[{opacity:.2,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:850,delay:delay+140});
    play(card.querySelector('p'),[{opacity:.2,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:850,delay:delay+220});
  }
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      if(target===heading){
        if(isIntersecting&&!leadership.classList.contains('board-heading-arrived')){
          leadership.classList.add('board-heading-arrived');
          play(heading,[{opacity:.45,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:950});
        }
        return;
      }
      target.classList.toggle('board-visible',isIntersecting);
      if(isIntersecting)revealCard(target);
    });
  },{threshold:.1});
  cards.forEach(card=>observer.observe(card));
  if(heading)observer.observe(heading);
  reduced.addEventListener('change',()=>{
    if(reduced.matches){animations.forEach(animation=>animation.cancel());cards.forEach(card=>card.classList.add('board-arrived'));leadership.classList.add('board-heading-arrived');}
  });
  const updateTab=()=>leadership.classList.toggle('board-tab-hidden',document.hidden);
  document.addEventListener('visibilitychange',updateTab);
  updateTab();
}
