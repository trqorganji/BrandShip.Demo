import content from './content/case-studies.json';
import { validateCaseStudiesContent } from './case-studies-content.mjs';
import {contentSettings} from './sanity-settings.js';
import {querySanity,CASE_STUDIES_QUERY} from './sanity-content.mjs';

// Read Sanity on content pages only. The snapshot keeps the site working during setup.
let projects=content.projects;
export let caseContentUnavailable=false;
const route=location.pathname.split('/').pop();
if(contentSettings && ['', 'index.html','work.html','case-study.html'].includes(route)) {
  try {projects=await querySanity(contentSettings,CASE_STUDIES_QUERY);}
  catch {projects=[];caseContentUnavailable=true;}
}
let validProjects=[];
try {validProjects=validateCaseStudiesContent({version:1,projects});}
catch {caseContentUnavailable=true;}
export const publishedCases=validProjects.filter(project=>project.published);
