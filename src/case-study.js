import { renderCaseStudy } from './case-study-editorial.js';
import { publishedCases, caseContentUnavailable } from './case-studies-data.js';

const requested = new URLSearchParams(location.search).get('project');
const project = requested ? publishedCases.find(item => item.slug === requested) : publishedCases[0];
if (!project) {
  document.title = 'Project unavailable | Brandship';
  const main = document.querySelector('#main');
  main.className = 'cs-loading';
  main.removeAttribute('aria-busy');
  main.innerHTML = `<h1>${caseContentUnavailable ? 'Projects temporarily unavailable' : 'Project unavailable'}</h1><p>${caseContentUnavailable ? 'Please refresh or contact us.' : 'This project is not currently published.'}</p><a href="${import.meta.env.BASE_URL}work.html">Explore our work</a>`;
} else {
  const index = publishedCases.indexOf(project);
  const next = publishedCases.length > 1 ? publishedCases[(index + 1) % publishedCases.length] : null;
  renderCaseStudy({ key: project.slug, data: project, nextKey: next?.slug, next, index: index + 1, total: publishedCases.length });
}
