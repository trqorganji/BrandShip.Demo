/* Scene choreography shares the reader's native scroll clock. No wheel interception. */
export function createCaseScenes({main,flow,region,backdrop,reduced}){
  const atmosphere=document.createElement('div');
  atmosphere.className='cs-scene-atmosphere';atmosphere.setAttribute('aria-hidden','true');
  atmosphere.innerHTML='<i class="cs-scene-orbit"></i><i class="cs-scene-orbit cs-scene-orbit-second"></i><i class="cs-scene-glow"></i>';
  backdrop.append(atmosphere);
  const definitions=[['.cs-hero','Opening'],['.cs-opening-visual','First look'],['.cs-brief','The brief'],['.cs-research','The insight'],['.cs-concept','The idea'],['.cs-work','The work'],['.cs-scope','The craft'],['.cs-results','The impact'],['.cs-next','Next story']];
  const scenes=definitions.flatMap(([selector,label])=>{
    const content=flow.querySelector(selector);if(!content)return [];
    const scene=document.createElement('div');scene.className='cs-scene';scene.dataset.scene=label;
    const stage=document.createElement('div');stage.className='cs-scene-stage';
    content.before(scene);scene.append(stage);stage.append(content);
    const art=selector==='.cs-opening-visual';
    scene.classList.toggle('cs-scene-art',art);
    scene.classList.toggle('cs-scene-opening',selector==='.cs-hero');
    // Existing headings remain the accessible chapter names; the oversized slate is decorative.
    if(!['.cs-hero','.cs-opening-visual'].includes(selector)){
      const slate=document.createElement('div');slate.className='cs-scene-slate';slate.setAttribute('aria-hidden','true');
      const number=document.createElement('span');number.textContent=String(definitions.findIndex(item=>item[0]===selector)-1).padStart(2,'0');
      const title=document.createElement('span');title.textContent=label;slate.append(number,title);scene.prepend(slate);
    }
    return [{scene,stage,content,art,top:0,height:0}];
  });
  const readout=document.createElement('span');readout.className='cs-scene-readout';readout.setAttribute('aria-hidden','true');main.append(readout);
  const title=flow.querySelector('.cs-hero h1');
  if(title){
    const words=title.textContent.split(/(\s+)/);title.textContent='';
    words.forEach(word=>{if(!word.trim()){title.append(document.createTextNode(word));return;}
      const span=document.createElement('span');span.className='cs-title-word';span.textContent=word;title.append(span);
    });
  }
  let metricsDirty=true;
  const motion=new Set();
  const intro=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return;intro.unobserve(target);
      if(reduced.matches)return;
      const elements=target.matches('.cs-hero-copy')?[...target.querySelectorAll('.cs-client-mark,.cs-eyebrow,.cs-title-word,p')]:[target];
      elements.forEach((element,i)=>{
        const animation=element.animate([{opacity:0,transform:'translateY(30px) scale(.97)',filter:'blur(7px)'},{opacity:1,transform:'translateY(0) scale(1)',filter:'blur(0)'}],{duration:1100,delay:i*85,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
        motion.add(animation);animation.finished.catch(()=>{}).finally(()=>motion.delete(animation));
      });
    });
  },{root:region,threshold:.15});
  flow.querySelectorAll('.cs-hero-copy,.cs-overview h2,.cs-concept h2,.cs-work-intro h2,.cs-next-link h2').forEach(el=>intro.observe(el));
  function measure(){
    const viewport=region.clientHeight;
    scenes.forEach(item=>{
      item.scene.classList.remove('cs-scene-held');item.scene.style.removeProperty('--scene-height');
      const height=item.stage.offsetHeight;
      // Hold only artwork and compact scenes. Long copy always remains fully scrollable.
      const hold=!reduced.matches&&!item.scene.classList.contains('cs-scene-opening')&&height<viewport-170&&viewport>560;
      item.scene.classList.toggle('cs-scene-held',hold);
      if(hold)item.scene.style.setProperty('--scene-height',`${item.stage.offsetTop+height+Math.min(240,viewport*.3)+55}px`);
    });
    const rootTop=region.getBoundingClientRect().top;
    scenes.forEach(item=>{item.top=item.scene.getBoundingClientRect().top-rootTop+region.scrollTop;item.height=item.scene.offsetHeight;});
    metricsDirty=false;
  }
  const clamp=value=>Math.max(0,Math.min(1,value));
  const ease=value=>1-Math.pow(1-clamp(value),3);
  function paint(){
    if(metricsDirty)measure();
    const viewport=region.clientHeight,scroll=region.scrollTop;
    let active=scenes[0],nearest=Infinity;
    scenes.forEach(item=>{
      const y=item.top-scroll;
      const distance=Math.abs(y+Math.min(item.height,viewport)*.5-viewport*.45);
      if(distance<nearest){active=item;nearest=distance;}
      const entering=ease((viewport*.9-y)/(viewport*.6));
      const leaving=clamp((-y-item.height+viewport*.42)/(viewport*.42));
      const visible=y<viewport&&y+item.height>0;
      item.scene.classList.toggle('cs-scene-in-view',visible);
      // Focus remains at full opacity while reading; only the viewport edges dissolve.
      const focus=reduced.matches?1:entering*(1-leaving*.65);
      item.scene.style.setProperty('--scene-focus',focus.toFixed(3));
      item.scene.style.setProperty('--scene-rise',`${reduced.matches?0:(1-entering)*46-leaving*20}px`);
      item.scene.style.setProperty('--scene-scale',String(reduced.matches?1:.965+focus*.035));
      item.scene.style.setProperty('--scene-cut',`${reduced.matches?0:(1-entering)*8}%`);
      item.scene.style.setProperty('--slate-shift',`${reduced.matches?0:Math.max(-40,Math.min(40,-y*.11))}px`);
    });
    scenes.forEach(item=>item.scene.classList.toggle('cs-scene-current',item===active));
    if(active){const text=`${String(scenes.indexOf(active)+1).padStart(2,'0')} / ${String(scenes.length).padStart(2,'0')} — ${active.scene.dataset.scene}`;if(readout.textContent!==text)readout.textContent=text;}
    const fraction=scroll/Math.max(1,region.scrollHeight-viewport);
    atmosphere.style.setProperty('--scene-light',String(reduced.matches?.18:.18+Math.sin(fraction*Math.PI)*.16));
  }
  const resize=new ResizeObserver(()=>{metricsDirty=true;});
  scenes.forEach(({stage})=>resize.observe(stage));
  reduced.addEventListener('change',()=>{metricsDirty=true;motion.forEach(animation=>animation.cancel());});
  return {paint,invalidate(){metricsDirty=true;},targetTop(target){
    if(metricsDirty)measure();
    const item=scenes.find(item=>item.content===target);
    return item?item.top+40:null;
  }};
}
