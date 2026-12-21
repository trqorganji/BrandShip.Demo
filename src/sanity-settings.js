import {sanitySettings} from './sanity-content.mjs';
import defaults from './content/cms-settings.json';
export const contentSettings=sanitySettings({
  projectId:import.meta.env.VITE_SANITY_PROJECT_ID || (defaults.enabled ? defaults.projectId : undefined),
  dataset:import.meta.env.VITE_SANITY_DATASET || defaults.dataset,
  studioUrl:import.meta.env.VITE_SANITY_STUDIO_URL || defaults.studioUrl
});
