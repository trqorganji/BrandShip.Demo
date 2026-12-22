import {initCaseCinema} from './case-study-cinema.js';
import {caseAssetUrl} from './case-studies-content.mjs';
import './case-study-editorial.css';

const base = import.meta.env.BASE_URL;
const asset = file => caseAssetUrl(file,base);
const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
// Editorial diagrams interpret the draft narrative; they are not client artwork.
const diagrams = {
  masar: ['flow', ['M20 50H260C390 50 360 180 500 180H980', 'M20 180H980', 'M20 310H260C390 310 360 180 500 180H980']],
  'king-salman-gate': ['arrival', ['M150 330V30H850V330', 'M260 330V90H740V330', 'M370 330V150H630V330', 'M500 330V195']],
  'rua-al-haram': ['movement', ['M40 290H230V225H410V160H590V95H770V30H960', 'M40 330H270V265H450V200H630V135H810V70H960']],
  'madina-made': ['belief', ['M240 330V190C240 20 760 20 760 190V330', 'M330 330V200C330 85 670 85 670 200V330', 'M420 330V210C420 155 580 155 580 210V330']],
  'riyadh-schools-group': ['potential', ['M120 300V60H880', 'M280 300V110H880', 'M440 300V160H880', 'M600 300V210H880']],
  qiddiya: ['play', ['M100 280 360 40 480 180 720 60 900 260', 'M160 320 400 100 520 240 760 120 960 320', 'M80 180 280 40']],
  eksab: ['opportunity', ['M160 310V230H280V310', 'M360 310V170H480V310', 'M560 310V100H680V310', 'M760 310V30H880V310']],
  'king-salman-park': ['life', ['M500 340V30', 'M500 250 270 110', 'M500 190 730 50', 'M500 310 180 190', 'M500 310 820 190']],
  'jeddah-central': ['coast', ['M20 100C160 10 300 190 440 100S720 10 980 100', 'M20 180C160 90 300 270 440 180S720 90 980 180', 'M20 260C160 170 300 350 440 260S720 170 980 260']],
  'invest-saudi': ['ambition', ['M180 310 500 30 820 310', 'M320 310 500 150 680 310', 'M500 310V30', 'M80 310H920']]
};

export function renderCaseStudy({ key, data, nextKey, next, index, total }) {
  const main = document.querySelector('#main');
  const [motif, paths] = diagrams[key] || ['custom', []];
  const hasBrief = Boolean(data.statement || data.summary || data.challenge);
  const hasIdea = Boolean(data.word || data.response);
  const hasWork = Boolean(data.deliveryTitle || data.delivery || data.logo || data.gallery.length);
  const chapters = [hasBrief && ['brief','The brief'],hasIdea && ['idea','The idea'],hasWork && ['work','The work'],data.scope.length && ['scope','Scope of work']].filter(Boolean);
  const label = id => { const i = chapters.findIndex(item => item[0] === id); return `${String(i + 1).padStart(2,'0')} / ${chapters[i][1]}`; };
  document.title = `${data.name} | Brandship`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', `${data.name}${data.tagline ? `: ${data.tagline}` : ''}. Explore Brandship’s work.`);
  main.className = 'cs-project';
  main.dataset.project = key;
  main.innerHTML = `
    <section class="cs-hero" aria-labelledby="cs-project-title">
      <img class="cs-hero-image" src="${asset(data.image)}" alt="${escape(data.imageAlt)}" fetchpriority="high" decoding="async">
      <div class="cs-hero-shade"></div>
      <div class="cs-hero-top"><a href="${base}work.html">All work <span aria-hidden="true">/</span></a><span>Case ${String(index).padStart(2,'0')} / ${String(total).padStart(2,'0')}</span></div>
      <div class="cs-hero-copy"><span class="cs-eyebrow">${escape(data.sector)}</span><h1 id="cs-project-title">${escape(data.name)}</h1>${data.tagline ? `<p>${escape(data.tagline)}</p>` : ''}</div>
      ${chapters.length ? `<a class="cs-hero-discover" href="#cs-${chapters[0][0]}">Discover the story <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16m-7-7 7 7 7-7"/></svg></a>` : ''}
    </section>
    ${chapters.length ? `<nav class="cs-chapter-nav" aria-label="Project chapters"><div><span class="cs-nav-project">${escape(data.name)}</span>${chapters.map(([id,title],i)=>`<a href="#cs-${id}"><small>${String(i+1).padStart(2,'0')}</small>${title}</a>`).join('')}</div></nav>` : ''}
    ${hasBrief ? `<section id="cs-brief" class="cs-brief cs-shell" aria-labelledby="cs-brief-title">
      <div class="cs-section-heading"><span class="cs-eyebrow">${label('brief')}</span></div>
      <div class="cs-overview"><h2 id="cs-brief-title">${escape(data.statement || data.name)}<span class="cs-blue-stop">.</span></h2>${data.summary ? `<p>${escape(data.summary)}</p>` : ''}</div>
      <dl class="cs-facts"><div><dt>Client / project</dt><dd>${escape(data.name)}</dd></div><div><dt>Sector</dt><dd>${escape(data.sector)}</dd></div>${data.scope.length ? `<div><dt>Practice</dt><dd>${escape(data.scope.slice(0,2).join(' · '))}</dd></div>` : ''}</dl>
      ${data.challenge ? `<div class="cs-challenge"><span class="cs-eyebrow">The challenge</span><h3>${escape(data.challenge)}</h3></div>` : ''}
    </section>` : ''}
    <section class="cs-research cs-shell" aria-labelledby="cs-research-title"><span class="cs-eyebrow">Research insight</span><h2 id="cs-research-title">The finding behind the direction<span class="cs-blue-stop">.</span></h2>${data.researchInsight ? `<p>${escape(data.researchInsight)}</p>` : '<p class="cs-sample-label">Sample content · awaiting project research</p><p>A project-specific finding and its supporting evidence will be added here.</p>'}</section>
    ${hasIdea ? `<section id="cs-idea" class="cs-concept" aria-labelledby="cs-idea-title" data-motif="${motif}">
      <div class="cs-shell"><div class="cs-section-heading"><span class="cs-eyebrow">${label('idea')}</span></div>
      <div class="cs-concept-stage">${data.word ? `<span class="cs-concept-watermark" aria-hidden="true">${escape(data.word)}</span>` : ''}${paths.length ? `<svg class="cs-concept-diagram" viewBox="0 0 1000 360" aria-hidden="true"><g class="cs-diagram-guides">${paths.map(d=>`<path d="${d}"/>`).join('')}</g><g class="cs-diagram-draw">${paths.map((d,i)=>`<path d="${d}" pathLength="1" style="--path-order:${i}"/>`).join('')}</g></svg>` : ''}<h2 id="cs-idea-title">${escape(data.word || 'Brand direction')}<span>.</span></h2></div>
      ${data.response ? `<div class="cs-strategy"><span class="cs-eyebrow">Brandship’s direction</span><p>${escape(data.response)}</p></div>` : ''}</div>
    </section>` : ''}
    ${hasWork ? `<section id="cs-work" class="cs-work cs-shell" aria-label="The work">
      <div class="cs-section-heading"><span class="cs-eyebrow">${label('work')}</span></div>
      ${data.deliveryTitle || data.delivery ? `<div class="cs-work-intro">${data.deliveryTitle ? `<h2>${escape(data.deliveryTitle)}</h2>` : ''}${data.delivery ? `<p>${escape(data.delivery)}</p>` : ''}</div>` : ''}
      ${data.logo ? `<div class="cs-work-gallery"><figure class="cs-client-mark"><div><img src="${asset(data.logo)}" alt="${escape(data.name)} client mark" loading="lazy" decoding="async"></div></figure></div>` : ''}
      ${data.gallery.length ? `<div class="cs-project-gallery">${data.gallery.map(item=>`<figure><img src="${asset(item.image)}" alt="${escape(item.alt)}" loading="lazy" decoding="async">${item.caption ? `<figcaption>${escape(item.caption)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
    </section>` : ''}
    ${data.scope.length ? `<section id="cs-scope" class="cs-scope cs-shell" aria-labelledby="cs-scope-title"><div class="cs-section-heading"><h2 id="cs-scope-title">Scope of work<span class="cs-blue-stop">.</span></h2></div><div class="cs-scope-grid"><ol>${data.scope.map((item,i)=>`<li><span>${String(i+1).padStart(2,'0')}</span>${escape(item)}</li>`).join('')}</ol></div></section>` : ''}
    <section class="cs-results cs-shell" aria-labelledby="cs-results-title"><div class="cs-section-heading"><h2 id="cs-results-title">Project results<span class="cs-blue-stop">.</span></h2></div><div class="cs-results-grid">${data.performanceResults?.length ? data.performanceResults.map(item=>`<article><strong>${escape(item.value)}</strong><h3>${escape(item.label)}</h3>${item.context ? `<p>${escape(item.context)}</p>` : ''}${item.source ? `<small>Source: ${escape(item.source)}</small>` : ''}</article>`).join('') : '<article><span class="cs-sample-label">Illustrative result · sample only</span><strong>35%</strong><h3>Example performance measure</h3><p>This number demonstrates the layout. It is not a verified result for this client. Approved measures and sources will replace it.</p></article>'}</div></section>
    ${next ? `<section class="cs-next cs-shell" aria-label="Next project"><div class="cs-next-top"><span class="cs-eyebrow">Continue exploring</span><a href="${base}work.html">View all work ${arrow}</a></div><a class="cs-next-link" href="${base}case-study.html?project=${nextKey}"><img src="${asset(next.image)}" alt="" loading="lazy" decoding="async"><div><span>Next case study / ${escape(next.sector)}</span><h2>${escape(next.name)}</h2></div>${arrow}</a></section>` : ''}`;
  main.removeAttribute('aria-busy');
  initCaseCinema(main);
}
