const jobs = [
 {id:1, company:'TCS', role:'Software Trainee', cgpa:7, departments:['CSBS','CSE','IT']},
 {id:2, company:'Cognizant (CTS)', role:'Data Analyst', cgpa:7.5, departments:['CSBS','CSE','IT','ECE']},
 {id:3, company:'Zoho', role:'Web Developer', cgpa:6.5, departments:['CSBS','CSE','IT']},
 {id:4, company:'Infosys', role:'Systems Engineer', cgpa:8.5, departments:['CSE','ECE','IT','CSBS']},
 {id:5, company:'Accenture', role:'Business Analyst', cgpa:6, departments:['CSBS','CSE','IT','ECE','Other']},
 {id:6, company:'Wipro', role:'Network Trainee', cgpa:7, departments:['ECE','IT','CSE']},
 {id:7, company:'HCLTech', role:'Graduate Engineer', cgpa:7, departments:['CSBS','CSE','IT','ECE']},
 {id:8, company:'Capgemini', role:'Analyst', cgpa:6.5, departments:['CSBS','CSE','IT','ECE']}
];
let applications = [];
try { applications = JSON.parse(localStorage.getItem('placementApplications')) || []; } catch(error) { applications = []; }
let cgpa = 8;
let department = 'CSBS';
const statuses = ['Applied','Shortlisted','Interview','Selected','Rejected'];
function isEligible(job) { return cgpa >= job.cgpa && job.departments.includes(department); }
function save() { try { localStorage.setItem('placementApplications', JSON.stringify(applications)); } catch(error) { document.getElementById('message').textContent = 'Browser storage is unavailable. Changes may not survive a refresh.'; } }
function render() {
 document.getElementById('total').textContent = jobs.length;
 document.getElementById('eligible').textContent = jobs.filter(isEligible).length;
 document.getElementById('count').textContent = applications.length;
 const search = document.getElementById('search').value.toLowerCase();
 document.getElementById('interviews').textContent = applications.filter(a=>a.status==='Interview').length;
 document.getElementById('selected').textContent = applications.filter(a=>a.status==='Selected').length;
 document.getElementById('pipeline').innerHTML = statuses.map(status=>{const n=applications.filter(a=>a.status===status).length;return `<div class="barrow"><span>${status}</span><progress max="${Math.max(1,applications.length)}" value="${n}"></progress><b>${n}</b></div>`}).join('');
 const only = document.getElementById('only').checked;
 const visible = jobs.filter(job => (job.company+' '+job.role).toLowerCase().includes(search) && (!only || isEligible(job)) && (!document.getElementById('role').value || job.role===document.getElementById('role').value));
 document.getElementById('jobs').innerHTML = visible.map(job => {
  const eligible = isEligible(job);
  const applied = applications.some(a => a.id === job.id);
  return `<article class="job"><h3>${job.company}</h3><p>${job.role}</p><p>Sample package: ${[3.6,4,6,3.6,4.5,3.5,4,4.25][job.id-1]} LPA</p><p>Minimum CGPA: ${job.cgpa}</p><p>Departments: ${job.departments.join(', ')}</p><p class="badge ${eligible?'':'no'}">${eligible?'Eligible':'Not eligible'}</p><button onclick="apply(${job.id})" ${!eligible||applied?'disabled':''}>${applied?'Applied':'Add application'}</button></article>`;
 }).join('') || '<p>No matching openings.</p>';
 document.getElementById('applications').innerHTML = applications.map(a => {
  const job = jobs.find(j => j.id === a.id);
  if (!job) return '';
  return `<div class="application"><strong>${job.company} — ${job.role}<small>${a.date || "Date not recorded"}</small></strong><select aria-label="Application status" onchange="updateStatus(${a.id},this.value)">${statuses.map(s=>`<option ${s===a.status?'selected':''}>${s}</option>`).join('')}</select><button class="remove" onclick="removeApplication(${a.id})">Remove</button></div>`;
 }).join('') || '<p>No applications yet.</p>';
}
function apply(id) { const job = jobs.find(j=>j.id===id); if (!job || !isEligible(job) || applications.some(a=>a.id===id)) return; applications.push({id:id,status:'Applied', date:new Date().toISOString().slice(0,10)}); save(); render(); }
function updateStatus(id,status) { const a = applications.find(a=>a.id===id); if(a && statuses.includes(status)) { a.status=status; save(); render(); } }
function removeApplication(id) { applications = applications.filter(a=>a.id!==id); save(); render(); }
document.getElementById('profile').addEventListener('submit',function(event){ event.preventDefault(); cgpa=Number(document.getElementById('cgpa').value); department=document.getElementById('dept').value; render(); });
document.getElementById('search').addEventListener('input',render);
document.getElementById('only').addEventListener('change',render);
render();

document.getElementById('role').innerHTML += [...new Set(jobs.map(j=>j.role))].map(r=>`<option>${r}</option>`).join('');
document.getElementById('role').addEventListener('change',render);
document.getElementById('export').addEventListener('click',()=>{const rows=['Company,Role,Status,Date',...applications.map(a=>{const j=jobs.find(j=>j.id===a.id);return [j.company,j.role,a.status,a.date||''].join(',')})];const url=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));const link=document.createElement('a');link.href=url;link.download='applications.csv';link.click();URL.revokeObjectURL(url);});
