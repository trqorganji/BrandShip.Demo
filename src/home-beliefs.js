// One active belief, shared by scroll, keyboard/pointer selection and the quiet loop.
export function initHomeBeliefs(section, {reduced, compact}) {
  if (!section) return {scroll:()=>{}};
  const copy=section.querySelector('.manifesto-copy');
  const words=[...copy.querySelectorAll('h2 > span')];
  let active=0,visible=false,filmVisible=false,timer=0,lastScrollStep=-1;
  const controls=document.createElement('div');
  controls.className='manifesto-sequence-controls';
  controls.innerHTML='<span class="manifesto-sequence-track" aria-hidden="true"><i></i></span><span class="manifesto-sequence-count" aria-hidden="true">01 / 03</span>';
  copy.querySelector('h2').after(controls);
  const counter=controls.querySelector('.manifesto-sequence-count');
  const buttons=words.map((word,index)=>{
    const button=document.createElement('button');
    button.type='button';button.className='manifesto-word';button.textContent=word.textContent;
    button.addEventListener('click',()=>{activate(index);restart();});
    word.replaceChildren(button);
    return button;
  });
  function activate(index) {
    active=(index+words.length)%words.length;
    section.dataset.activeBelief=words[active].textContent.toLowerCase();
    section.style.setProperty('--belief-index',String(active));
    words.forEach((word,i)=>{
      word.classList.toggle('is-focused',i===active);
      word.style.setProperty('--manifesto-word-focus',i===active?'1':'0');
      buttons[i].setAttribute('aria-pressed',String(i===active));
    });
    counter.textContent=`${String(active+1).padStart(2,'0')} / ${String(words.length).padStart(2,'0')}`;
  }
  function restart() {
    clearTimeout(timer);timer=0;
    const interacting=copy.contains(document.activeElement);
    const running=visible&&!reduced.matches&&!document.hidden&&!interacting;
    section.classList.toggle('is-belief-running',running);
    section.classList.toggle('is-film-moving',filmVisible&&!reduced.matches&&!document.hidden);
    if(running)timer=setTimeout(()=>{activate(active+1);restart();},1500);
  }
  copy.addEventListener('focusin',restart);
  copy.addEventListener('focusout',()=>queueMicrotask(restart));
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.25;restart();},{threshold:.25}).observe(copy);
  const film=section.querySelector('.manifesto-film-stage');
  if(film)new IntersectionObserver(entries=>{filmVisible=entries[0].isIntersecting;restart();},{threshold:.15}).observe(film);
  document.addEventListener('visibilitychange',restart);
  reduced.addEventListener('change',()=>{if(reduced.matches)activate(0);restart();});
  activate(0);
  return {scroll(progress){
    if(compact.matches||reduced.matches)return;
    const step=Math.min(words.length-1,Math.floor(progress*words.length));
    if(step!==lastScrollStep||step!==active){lastScrollStep=step;if(!copy.contains(document.activeElement)){activate(step);restart();}}
  }};
}
