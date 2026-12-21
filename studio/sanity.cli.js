import settings from '../src/content/cms-settings.json' with {type:'json'};
import {defineCliConfig} from 'sanity/cli';
export default defineCliConfig({
  api:{projectId:(process.env.SANITY_STUDIO_PROJECT_ID || settings.projectId),dataset:process.env.SANITY_STUDIO_DATASET || settings.dataset},
  studioHost:process.env.SANITY_STUDIO_HOST || 'brandship-team-6wcaefzi',
  deployment:{autoUpdates:true,appId:'ralkznm2ehrk20l9c1pwbv2j'}
});
