import './work-film-gallery.css';
import './feedback-upgrade.js';
import './work-archive-toolbar.js';
import './futuristic-rhythm.js';

// Run after the legacy opening is composed; reuse the CMS-rendered project links.
requestAnimationFrame(()=>{
  const catalogue=document.querySelector('.work-catalogue');
  if(!catalogue)return;
  const opening=catalogue.querySelector('.work-catalogue-title');
  const grid=catalogue.querySelector('.archive-grid');
  const cards=[...grid.querySelectorAll('.archive-card')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  document.body.classList.add('work-gallery-page');
  opening.className='work-catalogue-title work-editorial-opening';
  const heading=opening.querySelector('h1');
  const description=opening.querySelector('p');
  const copy=document.createElement('div');copy.className='work-editorial-copy';
  const eyebrow=document.createElement('span');eyebrow.textContent='Brandship / Selected work';copy.append(eyebrow,heading,description);
  opening.replaceChildren(copy);
  const items=cards.map(card=>{
    const wrapper=document.createElement('article');wrapper.className='work-gallery-item';
    card.before(wrapper);wrapper.append(card);
    const scope=card.querySelector('p');
    const details=document.createElement('details');details.className='work-project-scope';
    const summary=document.createElement('summary');summary.textContent='Project scope';
    details.append(summary);if(scope)details.append(scope);wrapper.append(details);if(!scope?.textContent.trim())details.hidden=true;
    const arrow=document.createElement('span');arrow.className='work-project-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';card.querySelector('div').append(arrow);
    return {wrapper,card};
  });
  const arrange=()=>{
    items.forEach(({wrapper,card})=>{wrapper.hidden=card.classList.contains('hidden');if(wrapper.hidden)return;
    });
  };
  const filtersObserver=new MutationObserver(arrange);items.forEach(({card})=>filtersObserver.observe(card,{attributes:true,attributeFilter:['class']}));arrange();
  // Observe only card classes, otherwise setting wrapper classes would retrigger itself.
  const motions=new Set();
  const track=animation=>{motions.add(animation);animation.finished.catch(()=>{}).finally(()=>motions.delete(animation));};
  reduced.addEventListener('change',()=>{if(reduced.matches)motions.forEach(animation=>animation.cancel());});
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{if(!isIntersecting)return;observer.unobserve(target);target.classList.add('work-gallery-seen');
      if(reduced.matches)return;
      const image=target.querySelector('figure'),meta=target.querySelector('.archive-card>div');
      track(image.animate([{clipPath:'inset(12% 0 12% 0)',opacity:.45},{clipPath:'inset(0)',opacity:1}],{duration:950,easing:'cubic-bezier(.16,1,.3,1)'}));
      track(meta.animate([{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 0'}],{duration:700,delay:140,easing:'ease-out'}));
    });
  },{threshold:.1});items.forEach(({wrapper})=>observer.observe(wrapper));
  // Keep the existing filter controls and counts; give them a compact sticky home.
  const head=catalogue.querySelector('.work-directory-head'),tools=catalogue.querySelector('.archive-tools');
  let chapter=head.closest('.ink-filter-chapter');
  if(!chapter){chapter=document.createElement('div');chapter.className='ink-filter-chapter ink-dark ink-chapter';head.before(chapter);chapter.append(head);if(tools)chapter.append(tools);}
  chapter.classList.add('work-gallery-filters');
});
