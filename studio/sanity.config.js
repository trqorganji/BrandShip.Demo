import settings from '../src/content/cms-settings.json' with {type:'json'};
import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {schemaTypes} from './schemaTypes/index.js';
const projectId=(process.env.SANITY_STUDIO_PROJECT_ID || settings.projectId);
if(!projectId)throw new Error('Set SANITY_STUDIO_PROJECT_ID in studio/.env first.');
export default defineConfig({
  name:'brandship',title:'Brandship',projectId,
  dataset:process.env.SANITY_STUDIO_DATASET || settings.dataset,
  plugins:[structureTool({title:'Website content'})],
  auth:{providers:[
    {name:'google',title:'Continue with Google',url:'https://api.sanity.io/v1/auth/login/google'},
    {name:'sanity',title:'Email / password',url:'https://api.sanity.io/v1/auth/login/sanity'}
  ]},
  schema:{types:schemaTypes}
});
