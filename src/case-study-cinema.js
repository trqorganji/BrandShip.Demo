import './case-study-cinema.css';
import {createCaseScenes} from './case-study-scenes.js';

export function initCaseCinema(main){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const backdrop=document.createElement('div');
  backdrop.className='cs-film-backdrop';backdrop.setAttribute('aria-hidden','true');
  const heroImage=main.querySelector('.cs-hero-image');
  if(heroImage){
    const visual=document.createElement('figure');visual.className='cs-opening-visual';
    const image=heroImage.cloneNode(true);image.className='cs-opening-image';image.loading='eager';visual.append(image);
    main.querySelector('.cs-hero').after(visual);
    heroImage.alt='';heroImage.className='cs-hero-image cs-film-backdrop-image';backdrop.append(heroImage);
  }
  const region=document.createElement('div');region.className='cs-credits-scroll';region.tabIndex=0;
  region.setAttribute('role','region');region.setAttribute('aria-label','Case study story');
  const flow=document.createElement('div');flow.className='cs-credits-flow';region.append(flow);
  const chapters=main.querySelector('.cs-chapter-nav');
  while(main.firstChild)flow.append(main.firstChild);
  const footer=document.querySelector('body > footer');if(footer)flow.append(footer);
  const mark=flow.querySelector('.cs-client-mark');
  if(mark){
    const logo=mark.querySelector('img');if(logo)logo.loading='eager';
    const previous=mark.parentElement;
    flow.querySelector('.cs-hero-copy')?.prepend(mark);
    if(!previous.children.length)previous.remove();
  }
  const heroShade=flow.querySelector('.cs-hero-shade');heroShade?.remove();
  const hud=document.createElement('div');hud.className='cs-film-hud';
  if(chapters)hud.append(chapters);
  const controls=document.createElement('div');controls.className='cs-film-controls';
  controls.innerHTML='<button type="button" class="cs-film-play" aria-pressed="false">Play flow <span aria-hidden="true">▷</span></button><span class="cs-film-position" aria-hidden="true">00%</span>';
  hud.append(controls);
  const progress=document.createElement('div');progress.className='cs-film-progress';progress.setAttribute('aria-hidden','true');progress.innerHTML='<i></i>';
  main.append(backdrop,region,hud,progress);
  main.classList.add('cs-cinema');document.body.classList.add('case-cinema-page');
  const scenes=createCaseScenes({main,flow,region,backdrop,reduced});
  const play=controls.querySelector('button');const position=controls.querySelector('.cs-film-position');
  const links=[...main.querySelectorAll('.cs-chapter-nav a')];
  const storyChapters=links.map(link=>flow.querySelector(link.hash)).filter(Boolean);
  let playing=false,autoFrame=0,lastTime=0,renderFrame=0;
  const animations=new Set();
  function stop(){
    const wasPlaying=playing;playing=false;cancelAnimationFrame(autoFrame);autoFrame=0;lastTime=0;
    if(!wasPlaying)return;
    play.setAttribute('aria-pressed','false');play.innerHTML='Play flow <span aria-hidden="true">▷</span>';
  }
  function roll(now){
    if(!playing||document.hidden||reduced.matches){stop();return;}
    const dt=lastTime?Math.min(now-lastTime,50):0;lastTime=now;
    region.scrollTop+=dt*.045;
    if(region.scrollTop>=region.scrollHeight-region.clientHeight-1){stop();return;}
    autoFrame=requestAnimationFrame(roll);
  }
  play.addEventListener('click',()=>{
    if(playing){stop();return;}
    if(reduced.matches)return;
    if(region.scrollTop>=region.scrollHeight-region.clientHeight-1)region.scrollTop=0;
    playing=true;play.setAttribute('aria-pressed','true');play.innerHTML='Pause flow <span aria-hidden="true">Ⅱ</span>';
    autoFrame=requestAnimationFrame(roll);
  });
  const smooth=()=>reduced.matches?'instant':'smooth';
  function jump(hash,updateUrl=true){
    const target=[...flow.querySelectorAll('[id]')].find(node=>`#${node.id}`===hash);
    if(!target)return false;
    stop();
    const top=scenes.targetTop(target) ?? target.getBoundingClientRect().top-region.getBoundingClientRect().top+region.scrollTop-60;
    region.scrollTo({top:Math.max(0,top),behavior:smooth()});
    if(updateUrl)history.replaceState(null,'',hash);
    return true;
  }
  main.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    if(jump(link.hash)){event.preventDefault();}
  }));
  region.addEventListener('click',event=>{
    if(!(event.target instanceof Element)||!event.target.closest('#to-top'))return;
    event.preventDefault();event.stopImmediatePropagation();stop();
    history.replaceState(null,'',`${location.pathname}${location.search}`);
    region.scrollTo({top:0,behavior:smooth()});
  },true);
  function render(){
    renderFrame=0;scenes.paint();
    const fraction=region.scrollTop/Math.max(1,region.scrollHeight-region.clientHeight);
    progress.style.setProperty('--film-progress',String(fraction));
    position.textContent=`${String(Math.round(fraction*100)).padStart(2,'0')}%`;
    const viewportTop=region.getBoundingClientRect().top;
    let current=null;
    storyChapters.forEach(section=>{if(section.getBoundingClientRect().top-viewportTop<region.clientHeight*.48)current=section.id;});
    links.forEach(link=>{if(link.hash===`#${current}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
    const concept=flow.querySelector('.cs-concept');
    if(concept){const rect=concept.getBoundingClientRect();const p=Math.max(0,Math.min(1,(viewportTop+region.clientHeight*.8-rect.top)/Math.max(1,Math.min(rect.height,region.clientHeight)*.8)));concept.style.setProperty('--concept-progress',reduced.matches?'1':String(p));}
  }
  const schedule=()=>{if(!renderFrame)renderFrame=requestAnimationFrame(render);};
  region.addEventListener('scroll',schedule,{passive:true});
  region.addEventListener('pointerdown',stop,{passive:true});
  region.addEventListener('wheel',stop,{passive:true});region.addEventListener('touchstart',stop,{passive:true});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape')stop();
    if(event.target instanceof Element&&event.target.closest('input,textarea,select,[contenteditable=true],.menu,.site-search,.nav'))return;
    if(event.target instanceof Element&&event.target.closest('button')&&[' ','Enter'].includes(event.key))return;
    const keys=['ArrowDown','ArrowUp','PageDown','PageUp',' ','Home','End'];
    if(!keys.includes(event.key))return;
    stop();
    if(event.target===region)return; // Native keyboard scrolling inside the region.
    event.preventDefault();
    const step=event.key.startsWith('Arrow')?72:region.clientHeight*.72;
    if(event.key==='Home'||event.key==='End')region.scrollTo({top:event.key==='Home'?0:region.scrollHeight,behavior:smooth()});
    else region.scrollBy({top:step*(event.key==='ArrowUp'||event.key==='PageUp'||event.key===' '&&event.shiftKey?-1:1),behavior:smooth()});
  });
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting||target.classList.contains('cs-credit-seen'))return;
      target.classList.add('cs-credit-seen');
      if(reduced.matches)return;
      const animation=target.animate([{opacity:.25,translate:'0 28px'},{opacity:1,translate:'0 0'}],{duration:1000,easing:'cubic-bezier(.22,1,.36,1)'});
      animations.add(animation);animation.finished.catch(()=>{}).finally(()=>animations.delete(animation));
    });
  },{root:region,threshold:.12});
  flow.querySelectorAll('.cs-overview,.cs-facts,.cs-challenge,.cs-research,.cs-concept-stage,.cs-strategy,.cs-work-intro,.cs-project-gallery figure,.cs-scope-grid li,.cs-results-grid article,.cs-next-link').forEach(node=>observer.observe(node));
  new ResizeObserver(schedule).observe(flow);
  reduced.addEventListener('change',()=>{stop();if(reduced.matches)animations.forEach(animation=>animation.cancel());schedule();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule();});
  addEventListener('hashchange',()=>jump(location.hash,false));
  addEventListener('resize',()=>{scenes.invalidate();schedule();},{passive:true});
  if(location.hash)(document.fonts?.ready || Promise.resolve()).then(()=>requestAnimationFrame(()=>jump(location.hash,false)));
  schedule();
}
