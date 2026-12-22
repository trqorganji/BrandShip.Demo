export function enquiryMailto(recipient,rows) {
  const fullText=['BRANDSHIP / PROJECT ENQUIRY','',...rows.map(([label,value])=>`${label}: ${value}`)].join('\n\n');
  const subject='Project enquiry | Brandship';
  const fullUrl=`mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullText)}`;
  const body=fullUrl.length<=1800?fullText:'Hello Brandship,\n\nI would like to discuss a project. I have prepared my full enquiry using your website. I will paste the copied enquiry below or attach the downloaded brief, along with any proposal files.\n\n';
  return {href:`mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,text:fullText,shortened:fullUrl.length>1800};
}
export function submitFormSubmit({form,payload,recipient,returnUrl}) {
  if(recipient!=='hello@ourbrandship.com')throw new Error('Unknown delivery inbox.');
  const delivery=document.createElement('form');
  delivery.method='POST';delivery.action=`https://formsubmit.co/${recipient}`;delivery.enctype='multipart/form-data';
  delivery.hidden=true;
  const add=(name,value)=>{const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;delivery.append(input);};
  const selectedServices=payload.getAll('services');
  for(const [name,value]of payload){
    if(name==='services')continue;
    if(typeof value==='string')add(name==='contact_website'?'_honey':name,value);
    else if(value.size){
      const input=document.createElement('input');input.type='file';input.name=`attachment_${delivery.querySelectorAll('[type=file]').length+1}`;
      const transfer=new DataTransfer();transfer.items.add(value);input.files=transfer.files;delivery.append(input);
    }
  }
  if(selectedServices.length)add('services',selectedServices.join(', '));
  add('_subject','New project enquiry | Brandship');add('_template','table');add('_url',location.href);
  // FormSubmit performs its own spam check. Do not disable its CAPTCHA.
  add('_next',returnUrl);
  form.after(delivery);HTMLFormElement.prototype.submit.call(delivery);
}
