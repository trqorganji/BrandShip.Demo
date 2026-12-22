import {validSanityImage} from './sanity-content.mjs';
export const CASE_SECTORS = ['real-estate', 'government', 'hospitality', 'retail', 'other'];
const requiredText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max && !/[\x00-\x08\x0b-\x1f\x7f]/.test(value);
const optionalText = (value, max) => value == null || value === '' || requiredText(value, max);
export function validCaseImage(value) {
  return validSanityImage(value) || typeof value === 'string' && /^\/?assets\/[a-zA-Z0-9_./ -]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i.test(value) && !value.split('/').some(part => part === '.' || part === '..');
}
export function caseAssetUrl(path, base = '/') {
  if (!validCaseImage(path)) throw new Error('Use a site asset or Sanity image.');
  if (validSanityImage(path)) return path;
  return `${base}${path.replace(/^\//, '')}`;
}
export function validateCaseStudiesContent(content) {
  if (content?.version !== 1 || !Array.isArray(content.projects) || content.projects.length > 100) throw new Error('Case studies must contain version 1 and at most 100 projects.');
  const slugs = new Set();
  return content.projects.map(project => {
    if (!project || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug || '') || project.slug.length > 80 || slugs.has(project.slug)) throw new Error('Every project needs a unique lowercase slug using letters, numbers and hyphens.');
    slugs.add(project.slug);
    if (!requiredText(project.name, 160) || typeof project.published !== 'boolean' || typeof project.featured !== 'boolean') throw new Error(`${project.slug}: add a name and publication/featured switches.`);
    if (!Array.isArray(project.filters) || !project.filters.length || !project.filters.every(filter => CASE_SECTORS.includes(filter))) throw new Error(`${project.slug}: select at least one valid sector filter.`);
    if (!requiredText(project.sector, 120) || !validCaseImage(project.image) || !requiredText(project.imageAlt, 250) || (project.logo && !validCaseImage(project.logo))) throw new Error(`${project.slug}: provide a sector, hero image and image description.`);
    for (const [field,max] of Object.entries({tagline:300,statement:500,summary:5000,challenge:3000,response:5000,deliveryTitle:500,delivery:5000,word:60,researchInsight:3000})) {
      if (!optionalText(project[field],max)) throw new Error(`${project.slug}: ${field} is too long or contains invalid text.`);
    }
    for (const field of ['scope','outcomes']) {
      if (project[field] != null && (!Array.isArray(project[field]) || project[field].length > 20 || !project[field].every(item => requiredText(item,300)))) throw new Error(`${project.slug}: ${field} must contain at most 20 nonempty text entries.`);
    }
    if (project.gallery != null && (!Array.isArray(project.gallery) || project.gallery.length > 20 || !project.gallery.every(item => validCaseImage(item.image) && requiredText(item.alt,250) && optionalText(item.caption,500)))) throw new Error(`${project.slug}: gallery images need an image and description (at most 20 images).`);
    if(project.performanceResults!=null && (!Array.isArray(project.performanceResults)||project.performanceResults.length>6||!project.performanceResults.every(item=>requiredText(item.value,40)&&requiredText(item.label,120)&&optionalText(item.context,1000)&&optionalText(item.source,300))))throw new Error(`${project.slug}: add a metric value, label and supporting context (up to six results).`);
    return {...project,scope:project.scope || [],outcomes:project.outcomes || [],gallery:project.gallery || [],performanceResults:project.performanceResults || []};
  });
}
