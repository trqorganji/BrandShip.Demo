import { publishedCases, caseContentUnavailable } from './case-studies-data.js';
import { caseAssetUrl } from './case-studies-content.mjs';
const base = import.meta.env.BASE_URL;
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
const url = project => `${base}case-study.html?project=${encodeURIComponent(project.slug)}`;
const archive = document.querySelector('.archive-grid');
if (archive) {
  archive.innerHTML = publishedCases.map(project => `<a class="archive-card project-link" id="${project.slug}" data-sector="${project.filters.join(' ')}" href="${url(project)}"><figure><img src="${escape(caseAssetUrl(project.image,base))}" alt="${escape(project.imageAlt)}" loading="lazy"></figure><div><h2>${escape(project.name)}</h2><span>${escape(project.sector)}</span><p>${escape(project.scope.join(' · '))}</p></div></a>`).join('');
}
const featured = document.querySelector('.home-projects');
if (featured) {
  const projects = publishedCases.filter(project => project.featured);
  featured.innerHTML = projects.map(project => `<a class="home-project" href="${url(project)}"><div class="home-image"><img src="${escape(caseAssetUrl(project.image,base))}" alt="${escape(project.imageAlt)}" loading="lazy" width="800" height="600"></div><h3>${escape(project.name)}${arrow}</h3><p>${escape(project.scope.join(', '))}</p></a>`).join('');
  if (!projects.length) featured.closest('.home-selected').hidden = true;
}

if(caseContentUnavailable) {
  document.body.classList.add('case-content-unavailable');
  const showNotice=()=>{
    const target=document.querySelector('.work-directory-head, .home-section-head');
    if(!target)return;
    const notice=document.createElement('p');
    notice.setAttribute('role','status');
    notice.textContent='Projects are temporarily unavailable. Please refresh or contact us.';
    target.append(notice);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showNotice,{once:true});
  else showNotice();
}
