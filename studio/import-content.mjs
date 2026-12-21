import {getCliClient} from 'sanity/cli';
import {createReadStream} from 'node:fs';
import {readFile as read} from 'node:fs/promises';
import {basename} from 'node:path';
import {validateCaseStudiesContent} from '../src/case-studies-content.mjs';
import {validateCareersContent} from '../src/careers-content.mjs';
const client=getCliClient({apiVersion:'2025-02-19'});
const source=JSON.parse(await read(new URL('../src/content/case-studies.json',import.meta.url),'utf8'));
const careers=JSON.parse(await read(new URL('../public/content/careers.json',import.meta.url),'utf8'));
const existing=new Set(await client.fetch('*[_type in ["caseStudy","job"]]._id'));
const images=new Map();
async function upload(path){
 if(!path)return undefined;
 if(images.has(path))return images.get(path);
 const asset=await client.assets.upload('image',createReadStream(new URL(`../public/${path.replace(/^\//,'')}`,import.meta.url)),{filename:basename(path)});
 const image={_type:'image',asset:{_type:'reference',_ref:asset._id}};
 images.set(path,image);return image;
}
let imported=0;
for(const [i,project]of validateCaseStudiesContent(source).entries()){
 const _id=`case-study-${project.slug}`;
 if(existing.has(_id)){console.log(`Kept existing ${project.name}`);continue;}
 const {image,logo,slug,gallery,outcomes,...fields}=project;
 const document={_id,_type:'caseStudy',...fields,slug:{_type:'slug',current:slug},sortOrder:(i+1)*10,hero:await upload(image),gallery:[]};
 if(logo)document.logo=await upload(logo);
 for(const [j,item] of gallery.entries())document.gallery.push({_type:'galleryImage',_key:`image${j}`,image:await upload(item.image),alt:item.alt,caption:item.caption || ''});
 await client.createIfNotExists(document);imported++;console.log(`Imported ${project.name}`);
}
for(const [i,job]of validateCareersContent(careers).entries()){
 const _id=`job-${i+1}`;if(existing.has(_id))continue;
 await client.createIfNotExists({_id,_type:'job',...job,sortOrder:(i+1)*10});imported++;
}
console.log(`Imported ${imported} new documents. Existing documents were not replaced.`);
