"use strict";
const states = Object.fromEntries(`AN Andaman & Nicobar Islands|AP Andhra Pradesh|AR Arunachal Pradesh|AS Assam|BR Bihar|CG Chhattisgarh|CT Chhattisgarh|CH Chandigarh|DC Delhi (RoC Delhi-II)|DD Daman & Diu|DL Delhi|DN Dadra & Nagar Haveli|GA Goa|GJ Gujarat|HP Himachal Pradesh|HR Haryana|JH Jharkhand|JK Jammu & Kashmir|KA Karnataka|KL Kerala|LD Lakshadweep|LH Ladakh|ME Maharashtra (Nagpur)|MH Maharashtra|PN Maharashtra (Pune)|MR Maharashtra (Mumbai-II)|ML Meghalaya|MN Manipur|MP Madhya Pradesh|MZ Mizoram|NL Nagaland|OD Odisha|OR Odisha|PB Punjab|PY Puducherry|RJ Rajasthan|SK Sikkim|TN Tamil Nadu|TZ Tamil Nadu (Coimbatore)|TR Tripura|TS Telangana|TG Telangana|UP Uttar Pradesh|UW Uttar Pradesh (Noida)|UT Uttarakhand|UR Uttarakhand|WB West Bengal|WR West Bengal (Kolkata-II)`.split('|').map(s=>[s.slice(0,2),s.slice(3)]));
const owners = {PTC:'Private Company',PLC:'Public Company',OPC:'One Person Company',NPL:'Not-for-Profit / Section 8 Company',GOI:'Central Government Company',SGC:'State Government Company',FTC:'Private Foreign Subsidiary',FLC:'Public Foreign Subsidiary / Financial Leasing Company',GAP:'Public Company Limited by Guarantee',GAT:'Private Company Limited by Guarantee',ULL:'Unlimited Public Company',ULT:'Unlimited Private Company'};
const byId = id => document.getElementById(id);
let results = [];
function check(id,line) {
  const errors = [];
  const clean = id.trim();
  const looksCin = /^[LU][\s/_-]*[0-9]/i.test(clean) || /^[A-Z0-9][0-9]{5}/i.test(clean) || clean.length >= 17 && /[0-9]{4}[A-Z]{3}/i.test(clean);
  const looksLlp = /^[^-\s/_]{1,8}[-\s/_]/.test(clean) || /^[a-z]{2,5}[0-9]/i.test(clean) || clean.length === 8;
  const shortLlp = /^[^-]{1,4}-[^-]{0,6}$/.test(clean);
  const type = shortLlp ? 'LLPIN' : looksCin ? 'CIN' : looksLlp ? 'LLPIN' : clean.length === 21 ? 'CIN' : 'Unknown';
  if (type === 'Unknown') {
    return {id,line,type,ownership:'—',industry:'—',registration:'—',errors:['Unrecognized identifier. Expected a 21-character CIN or an LLPIN such as AAB-1234.']};
  }
  const isLlp = type === 'LLPIN';
  let ownership = isLlp ? 'Limited Liability Partnership' : 'Company';
  let industry = '—', registration = '—';
  if(/[a-z]/.test(id)) errors.push('Lowercase letters must be uppercase.');
  if(/\s/.test(id)) errors.push('Whitespace is not allowed.');
  if(isLlp) {
    const parts = clean.match(/^([^-\s/_]*)[-\s/_](.*)$/);
    const prefix = parts ? parts[1] : clean.slice(0,3);
    const number = parts ? parts[2] : clean.slice(3);
    if(clean[3] !== '-' || clean.split('-').length !== 2) errors.push('Expected one hyphen at position 4.');
    if(prefix.length !== 3) errors.push('Prefix has '+prefix.length+' characters. Expected 3.');
    if(/[^a-z]/i.test(prefix)) errors.push('Prefix "'+prefix+'" must contain letters A–Z only.');
    if(number.length !== 4) errors.push('Numeric block has '+number.length+' characters. Expected 4.');
    if(/[^0-9]/.test(number)) errors.push('Numeric block "'+number+'" must contain digits 0–9 only.');
    if(number === '0000') errors.push('Numeric block cannot be 0000.');
    if(/^\d{4}$/.test(number)) registration = number;
  } else {
    if(/[^a-z\d\s]/i.test(id)) errors.push('CIN contains a delimiter or symbol. Only letters and digits are allowed.');
    if(id.length !== 21) errors.push('Length is '+id.length+' characters. Expected 21.');
    const [listing,activity,state,year,owner,serial] = [id[0],id.slice(1,6),id.slice(6,8).toUpperCase(),id.slice(8,12),id.slice(12,15).toUpperCase(),id.slice(15)];
    if(!/^[LU]$/i.test(listing)) errors.push('Position 1 must be L or U.');
    if(!/[\s/_-]/.test(id)) {
      if(!/^\d{5}$/.test(activity)) errors.push('Industry code "'+activity+'" at positions 2–6 must contain five digits.');
      else {industry=activity;if(activity==='00000') errors.push('Industry code cannot be 00000.');}
      if(!/^[a-z]{2}$/i.test(state)) errors.push('State code "'+state+'" at positions 7–8 must contain two letters.');
      else if(!states[state.toUpperCase()]) errors.push('Unknown state code "'+state+'".');
      const current = new Date().getFullYear();
      if(!/^\d{4}$/.test(year)) errors.push('Year "'+year+'" at positions 9–12 must contain four digits.');
      else if(+year>current) errors.push('Future incorporation year ('+year+' > '+current+').');
      else if(+year<1900) errors.push('Incorporation year '+year+' precedes the 1900 cutoff.');
      if(!/^[a-z]{3}$/i.test(owner)) errors.push('Company type "'+owner+'" at positions 13–15 must contain three letters.');
      else if(owner==='LLP') errors.push('LLPs use an LLPIN. LLP is invalid inside a CIN.');
      else if(!owners[owner.toUpperCase()]) errors.push('Unknown company type "'+owner+'".');
      if(listing.toUpperCase()==='L' && owners[owner] && owner!=='PLC') errors.push('Listing contradiction. L cannot pair with '+owner+'.');
      if(!/^\d{6}$/.test(serial)) errors.push('Registration code "'+serial+'" at positions 16–21 must contain six digits.');
      else {registration=serial;if(serial==='000000') errors.push('Registration code cannot be 000000.');}
      if(owners[owner] && states[state] && /^\d{4}$/.test(year) && /^[LU]$/.test(listing)) ownership=(listing==='L'?'Listed ':'Unlisted ')+owners[owner]+' ('+state+', '+year+') · '+states[state];
    }
  }
  return {id,line,type,errors,ownership,industry,registration};
}
function element(tag,content,cls){
  const e=document.createElement(tag); e.textContent=content; if(cls)e.className=cls; return e;
}
function validate(){
  results=byId('ids').value.split(/\r?\n/).map((id,i)=>id.trim().length?check(id,i+1):null).filter(Boolean);
  const rows=document.createDocumentFragment();
  for(const r of results){
    const tr=document.createElement('tr');
    tr.title='Line '+r.line;
    tr.append(element('td',r.id));
    for(const [value,cls] of [[r.type,r.type.toLowerCase()],[r.errors.length?'Invalid':'Valid',r.errors.length?'bad':'good']]){
      const td=element('td','');td.append(element('span',value,'pill '+cls));tr.append(td);
    }
    const info=element('td',r.ownership);
    if(r.errors.length) info.append(element('span','Line '+r.line+' · '+r.errors.join(' '),'error'));
    tr.append(info,element('td',r.industry),element('td',r.registration));rows.append(tr);
  }
  byId('rows').replaceChildren(rows);
  const valid=results.filter(r=>!r.errors.length).length;
  for(const [id,n] of Object.entries({total:results.length,count:results.length,valid,invalid:results.length-valid})) byId(id).textContent=n;
  byId('shown').textContent='Showing '+results.length+' of '+results.length+' entries';
  byId('empty').textContent='Paste identifiers above and select Validate IDs.';
  byId('empty').hidden=!!results.length;
  byId('csv').disabled=byId('pdf').disabled=!results.length;
}
const headers=['Identifiers','Type','Status','Ownership / company type','Industry code','Registration code'];
function reportRows(){return results.map(r=>[r.id,r.type,r.errors.length?'Invalid — line '+r.line+': '+r.errors.join(' '):'Valid',r.ownership,r.industry,r.registration]);}
byId('csv').onclick=()=>{
  const quote=value=>'"'+(/^[\s]*[=+@-]|^[\t\r]/.test(value)?"'":'')+value.replaceAll('"','""')+'"';
  const csv=[headers,...reportRows()].map(row=>row.map(quote).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  const a=element('a','');a.href=url;a.download='identifier-report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
byId('pdf').onclick=()=>{
  const doc=new window.jspdf.jsPDF({orientation:'landscape'});
  doc.setFontSize(17);doc.text('CIN & LLPIN Validation Report',14,18);
  doc.setFontSize(10);doc.text(results.length+' checked   /   '+byId('valid').textContent+' valid   /   '+byId('invalid').textContent+' invalid',14,26);
  doc.autoTable({startY:32,head:[headers],body:reportRows(),theme:'grid',styles:{fontSize:9,cellPadding:3},headStyles:{fillColor:[46,66,86]},columnStyles:{0:{cellWidth:48},1:{cellWidth:18},2:{cellWidth:66},4:{cellWidth:26},5:{cellWidth:28}}});
  doc.save('identifier-report.pdf');
};
byId('ids').oninput=()=>{
  results=[];
  byId('rows').replaceChildren();
  for(const id of ['total','valid','invalid','count']) byId(id).textContent='0';
  byId('shown').textContent='0 checked';
  byId('empty').hidden=false;
  byId('empty').textContent='Select Validate IDs to check the current list.';
  byId('csv').disabled=byId('pdf').disabled=true;
};
byId('validate').onclick=validate;
byId('clear').onclick=()=>{byId('ids').value='';validate();byId('ids').focus();};
validate();
