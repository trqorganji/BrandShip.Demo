import {defineType,defineField,defineArrayMember} from 'sanity';
import {CASE_SECTORS} from '../../src/case-studies-content.mjs';
import {CAREER_TEAMS,EMPLOYMENT_TYPES,validateCareersContent} from '../../src/careers-content.mjs';
const field=(name,title,type='string',max=500,required=false,group='story')=>defineField({name,title,type,group,validation:R=>required?R.required().max(max):R.max(max)});
const list=(name,title,group='work')=>defineField({name,title,type:'array',group,of:[defineArrayMember({type:'string',validation:R=>R.required().min(1).max(300)})],validation:R=>R.max(20)});
const legacyImage=(name,title)=>defineField({name,title,type:'string',group:'images',readOnly:true,hidden:({value})=>!value,description:'Existing website image. Upload a new image above to replace it.'});
const caseStudy=defineType({
 name:'caseStudy',title:'Case Studies',type:'document',
 groups:[{name:'details',title:'Project details',default:true},{name:'story',title:'The story'},{name:'work',title:'The work'},{name:'images',title:'Images'}],
 initialValue:{published:false,featured:false,sortOrder:10,filters:['other'],scope:[],gallery:[]},
 orderings:[{title:'Display order',name:'displayOrder',by:[{field:'sortOrder',direction:'asc'},{field:'name',direction:'asc'}]}],
 preview:{select:{title:'name',subtitle:'sector',media:'hero'}},
 fields:[
  field('name','Project / client name','string',160,true,'details'),
  defineField({name:'slug',title:'Project URL',type:'slug',group:'details',options:{source:'name',maxLength:80},description:'Keep existing URLs unchanged. Use Generate for a new project.',validation:R=>R.required().custom(v=>v?.current && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.current)&&v.current.length<=80?true:'Use lowercase letters, numbers and hyphens (up to 80 characters).')}),
  defineField({name:'published',title:'Visible on the website',type:'boolean',group:'details',description:'Switch on and Publish to show it. Switch off and Publish to hide it.',validation:R=>R.required()}),
  defineField({name:'featured',title:'Feature on Home',type:'boolean',group:'details',validation:R=>R.required()}),
  defineField({name:'sortOrder',title:'Display order',type:'number',group:'details',description:'Lower numbers appear first.',validation:R=>R.required().integer().min(0).max(9999)}),
  field('sector','Sector label','string',120,true,'details'),
  defineField({name:'filters',title:'Our Work sector filters',type:'array',group:'details',of:[{type:'string'}],options:{list:CASE_SECTORS.map(value=>({title:({'real-estate':'Real Estate & Development',government:'Government & Public Sector',hospitality:'Hospitality & Tourism',retail:'Retail & Consumer',other:'Other Sectors'})[value],value}))},validation:R=>R.required().min(1).unique()}),
  defineField({name:'hero',title:'Main project image',type:'image',group:'images',options:{hotspot:true},validation:R=>R.custom((v,c)=>v?.asset || c.document?.imagePath?true:'Upload the main image.')}),
  field('imageAlt','Main image description','string',250,true,'images'),legacyImage('imagePath','Current main image'),
  defineField({name:'logo',title:'Client logo',type:'image',group:'images'}),legacyImage('logoPath','Current client logo'),
  field('tagline','Short introduction','string',300),field('statement','Brief headline','string',500),field('summary','The brief','text',5000),field('challenge','The challenge','text',3000),field('word','Defining idea','string',60),field('response','Brandship’s direction','text',5000),
  field('researchInsight','Research finding','text',3000),
  defineField({name:'performanceResults',title:'Verified project results',type:'array',group:'work',description:'Use measured results with supporting context. The website shows an explicitly labelled sample when no results are supplied.',validation:R=>R.max(6),of:[defineArrayMember({name:'performanceResult',type:'object',fields:[
    defineField({name:'value',title:'Result / value',type:'string',validation:R=>R.required().min(1).max(40)}),
    defineField({name:'label',title:'What was measured',type:'string',validation:R=>R.required().min(1).max(120)}),
    defineField({name:'context',title:'Supporting context',type:'text',validation:R=>R.max(1000)}),
    defineField({name:'source',title:'Evidence / source',type:'string',validation:R=>R.max(300)})
  ],preview:{select:{title:'label',subtitle:'value'}}})]}),
  field('deliveryTitle','Work headline','string',500,false,'work'),field('delivery','What Brandship delivered','text',5000,false,'work'),list('scope','Scope of work'),
  defineField({name:'gallery',title:'Project gallery',type:'array',group:'images',validation:R=>R.max(20),of:[defineArrayMember({name:'galleryImage',title:'Project image',type:'object',fields:[
    defineField({name:'image',title:'Image',type:'image',validation:R=>R.required()}),
    defineField({name:'alt',title:'Image description',type:'string',validation:R=>R.required().min(1).max(250)}),
    defineField({name:'caption',title:'Caption',type:'string',validation:R=>R.max(500)})
  ],preview:{select:{title:'alt',media:'image'}}})]})
 ]
});
const job=defineType({
 name:'job',title:'Careers',type:'document',validation:R=>R.custom(value=>{try{validateCareersContent({version:1,jobs:[value]});return true;}catch(error){return error.message;}}),initialValue:{open:false,sortOrder:10},
 preview:{select:{title:'title',subtitle:'team'}},
 fields:[
  defineField({name:'title',title:'Role title',type:'string',validation:R=>R.required().max(80)}),
  defineField({name:'team',title:'Team',type:'string',options:{list:CAREER_TEAMS},validation:R=>R.required()}),
  defineField({name:'location',title:'Location / working arrangement',type:'string',validation:R=>R.required().max(80)}),
  defineField({name:'type',title:'Employment type',type:'string',options:{list:EMPLOYMENT_TYPES},validation:R=>R.required()}),
  defineField({name:'requirements',title:'Brief requirements',type:'array',of:[{type:'string',validation:R=>R.required().max(140)}],validation:R=>R.required().min(1).max(4)}),
  defineField({name:'open',title:'Accepting applications',type:'boolean',validation:R=>R.required()}),
  defineField({name:'sortOrder',title:'Display order',type:'number',validation:R=>R.integer().min(0).max(9999)})
 ]
});
export const schemaTypes=[caseStudy,job];
