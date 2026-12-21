import './careers-admin.css';
import {contentSettings} from './sanity-settings.js';
const button=document.querySelector('#hr-open-editor');
const status=document.querySelector('#hr-connection-status');
const studioUrl=contentSettings?.studioUrl;
status.textContent=studioUrl
  ? 'Sign in with your invited email or Google account. Only Brandship team members can edit or publish.'
  : 'The Brandship editor is being connected. Your existing website content is still available.';
button.disabled=!studioUrl;
document.body.dataset.cmsState=studioUrl?'configured':'setup-required';
button.addEventListener('click',()=>{if(studioUrl)location.assign(studioUrl);});
