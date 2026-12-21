import { readFile, access } from 'node:fs/promises';
import { validateCaseStudiesContent } from '../src/case-studies-content.mjs';
const content = JSON.parse(await readFile(new URL('../src/content/case-studies.json', import.meta.url),'utf8'));
const projects = validateCaseStudiesContent(content);
for (const project of projects) {
  for (const path of [project.image, project.logo, ...project.gallery.map(item => item.image)].filter(Boolean)) {
    await access(new URL(`../public/${path.replace(/^\//,'')}`,import.meta.url)).catch(() => { throw new Error(`${project.slug}: missing image ${path}`); });
  }
}
console.log(`Case studies validated: ${projects.length} projects, ${projects.filter(project => project.published).length} published.`);
