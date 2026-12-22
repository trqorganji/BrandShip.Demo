import './work-film-gallery.css';
import {publishedCases} from './case-studies-data.js';

// Run after the legacy opening is composed; reuse the CMS-rendered project links.
requestAnimationFrame(()=>{
  const catalogue=document.querySelector('.work-catalogue');
  if(!catalogue)return;
  const opening=catalogue.querySelector('.work-catalogue-title');
  const grid=catalogue.querySelector('.archive-grid');
  const cards=[...grid.querySelectorAll('.archive-card')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  document.body.classList.add('work-gallery-page');
  opening.className='work-catalogue-title work-film-opening';
  const heading=opening.querySelector('h1');
  const description=opening.querySelector('p');
  const copy=document.createElement('div');copy.className='work-film-intro';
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
  if(cards.length){
    const stage=document.createElement('div');stage.className='work-film-stage';
    stage.innerHTML='<a class="work-film-preview project-link"><div class="work-film-art"></div><div class="work-film-caption"><span></span><h2></h2><p>Explore case study <b aria-hidden="true">↗</b></p></div></a><div class="work-film-controls"><span class="work-film-counter" aria-hidden="true"></span><button type="button" class="work-film-prev" aria-label="Previous featured project">←</button><button type="button" class="work-film-next" aria-label="Next featured project">→</button></div>';
    opening.append(stage);
    const tabs=document.createElement('div');tabs.className='work-film-choices';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Featured project previews');
    const selected=cards.filter(card=>publishedCases.some(project=>project.slug===card.id&&project.featured));
    const featured=(selected.length?selected:cards).slice(0,3);let active=-1,lastSwipe=0;
    const preview=stage.querySelector('a');const art=stage.querySelector('.work-film-art');
    const status=document.createElement('span');status.className='sr-only';status.setAttribute('role','status');stage.append(status);
    const buttons=featured.map((card,i)=>{
      const button=document.createElement('button');button.type='button';button.setAttribute('aria-pressed','false');button.setAttribute('aria-controls','work-featured-preview');
      button.innerHTML=`<small>${String(i+1).padStart(2,'0')}</small><span>${escape(card.querySelector('h2').textContent)}</span><b aria-hidden="true">↗</b>`;
      button.addEventListener('click',()=>show(i));tabs.append(button);return button;
    });
    preview.id='work-featured-preview';
    function show(index){
      index=(index+featured.length)%featured.length;if(index===active)return;active=index;
      const card=featured[index],source=card.querySelector('img');
      const img=source.cloneNode(true);img.loading='eager';img.decoding='async';img.className='work-film-image';
      const previous=art.lastElementChild;art.append(img);
      if(previous){
        if(reduced.matches)previous.remove();
        else{const a=img.animate([{opacity:0,transform:'scale(1.045)'},{opacity:1,transform:'scale(1)'}],{duration:650,easing:'cubic-bezier(.2,.7,.2,1)'});a.finished.catch(()=>{}).finally(()=>{[...art.children].filter(child=>child!==art.lastElementChild).forEach(child=>child.remove());});}
      }
      preview.href=card.href;preview.setAttribute('aria-label',`View ${card.querySelector('h2').textContent} case study`);
      stage.querySelector('.work-film-caption h2').textContent=card.querySelector('h2').textContent;
      stage.querySelector('.work-film-caption>span').textContent=card.querySelector('div>span').textContent;
      stage.querySelector('.work-film-counter').textContent=`${String(index+1).padStart(2,'0')} / ${String(featured.length).padStart(2,'0')}`;
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      status.textContent=card.querySelector('h2').textContent;
    }
    stage.querySelector('.work-film-prev').addEventListener('click',()=>show(active-1));
    stage.querySelector('.work-film-next').addEventListener('click',()=>show(active+1));
    if(featured.length===1)stage.querySelector('.work-film-controls').hidden=true;
    let touch=null;
    stage.addEventListener('touchstart',event=>{touch=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;},{passive:true});
    stage.addEventListener('touchend',event=>{if(!touch)return;const dx=event.changedTouches[0].clientX-touch.x,dy=event.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4){lastSwipe=Date.now();preview.dataset.swipeTime=String(lastSwipe);show(active+(dx<0?1:-1));}},{passive:true});
    preview.addEventListener('click',event=>{if(Date.now()-lastSwipe<450)event.preventDefault();},true);
    opening.append(tabs);show(0);
  }
  const arrange=()=>{
    let index=0;
    items.forEach(({wrapper,card})=>{wrapper.hidden=card.classList.contains('hidden');if(wrapper.hidden)return;
      wrapper.classList.toggle('work-gallery-wide',index%3===0);wrapper.style.setProperty('--gallery-order',String(index++));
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
  if(!chapter){chapter=document.createElement('div');chapter.className='ink-filter-chapter ink-dark ink-chapter';head.before(chapter);chapter.append(head,tools);}
  chapter.classList.add('work-gallery-filters');
  let navigating=false;
  document.addEventListener('click',event=>{
    const link=event.target instanceof Element?event.target.closest('.work-gallery-page a.project-link'):null;
    if(!link||event.defaultPrevented||reduced.matches||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==='_blank'||link.hasAttribute('download'))return;
    const source=link.querySelector('.work-film-image:last-child,figure img');if(!source?.complete||!source.naturalWidth)return;
    const target=new URL(link.href,location.href);if(target.origin!==location.origin)return;
    if(link.classList.contains('work-film-preview')&&Date.now()-Number(link.dataset.swipeTime||0)<450){event.preventDefault();return;}
    event.preventDefault();if(navigating)return;navigating=true;
    const box=source.getBoundingClientRect();const flight=source.cloneNode(true);flight.className='work-gallery-flight';flight.alt='';flight.setAttribute('aria-hidden','true');
    Object.assign(flight.style,{left:`${box.left}px`,top:`${box.top}px`,width:`${box.width}px`,height:`${box.height}px`});document.body.append(flight);
    const animation=flight.animate([{left:`${box.left}px`,top:`${box.top}px`,width:`${box.width}px`,height:`${box.height}px`,filter:'brightness(1)'},{left:'0px',top:'0px',width:`${innerWidth}px`,height:`${innerHeight}px`,filter:'brightness(.3)'}],{duration:620,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});
    const fallback=setTimeout(()=>location.assign(target.href),900);
    animation.finished.then(()=>{clearTimeout(fallback);location.assign(target.href);}).catch(()=>{clearTimeout(fallback);location.assign(target.href);});
  },true); // Capture before the existing generic page transition.
  addEventListener('pageshow',()=>{navigating=false;document.querySelectorAll('.work-gallery-flight').forEach(node=>node.remove());});
});
