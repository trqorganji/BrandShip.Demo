export function sanitySettings({projectId,dataset='production',studioUrl}={}) {
  if (!projectId) return null;
  if (!/^[a-z0-9]{3,40}$/.test(projectId) || !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(dataset)) throw new Error('Invalid Sanity project or dataset.');
  let editorUrl = null;
  if (studioUrl) {
    const url = new URL(studioUrl);
    if (url.protocol !== 'https:' || !url.hostname.endsWith('.sanity.studio') || url.username || url.password || url.search || url.hash) throw new Error('Use the HTTPS address of the hosted Sanity Studio.');
    editorUrl = url.href;
  }
  return {projectId,dataset,studioUrl:editorUrl};
}
export const CASE_STUDIES_QUERY = `*[_type == "caseStudy" && published == true && !(_id in path("drafts.**"))] | order(sortOrder asc, name asc) {
  "slug": slug.current, name, sector, filters, published, "featured": coalesce(featured,false),
  "image": coalesce(hero.asset->url,imagePath),imageAlt,
  "logo": coalesce(logo.asset->url,logoPath),
  tagline,statement,summary,challenge,word,response,deliveryTitle,delivery,researchInsight,
  "performanceResults":coalesce(performanceResults[]{value,label,context,source},[]),
  "scope": coalesce(scope,[]),"outcomes": [],
  "gallery": coalesce(gallery[]{"image":coalesce(image.asset->url,imagePath),alt,caption},[])
}`;
export const CAREERS_QUERY = `*[_type == "job" && open == true && !(_id in path("drafts.**"))] | order(sortOrder asc, title asc) {title,team,location,type,requirements,open}`;
export async function querySanity(settings,query,{fetcher=fetch}={}) {
  const url = new URL(`https://${settings.projectId}.api.sanity.io/v2025-02-19/data/query/${settings.dataset}`);
  url.searchParams.set('query',query);
  url.searchParams.set('perspective','published');
  const response=await fetcher(url,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(7000)});
  if (!response.ok) throw new Error('Content service unavailable.');
  const text=await response.text();
  if(text.length>1500000) throw new Error('Content response too large.');
  const data=JSON.parse(text);
  if(!Array.isArray(data.result)) throw new Error('Invalid content response.');
  return data.result;
}
export function validSanityImage(value) {
  if(typeof value!=='string')return false;
  try {
    const url=new URL(value);
    return url.protocol==='https:' && url.hostname==='cdn.sanity.io' && !url.username && !url.password && !url.hash && !url.search && /^\/images\/[a-z0-9]+\/[a-z0-9_-]+\/[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif|gif|svg)$/.test(url.pathname);
  } catch{return false;}
}
