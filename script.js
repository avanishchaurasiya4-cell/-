// script.js — world clock
const commonTimezones = [
  'local',
  'UTC',
  'Asia/Kolkata',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
  'Australia/Sydney'
];

const tzSelect = document.getElementById('tz-select');
const addBtn = document.getElementById('add-btn');
const clocksEl = document.getElementById('clocks');
const customInput = document.getElementById('custom-tz');
const clearBtn = document.getElementById('clear-btn');

function getLocalTZ() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'local' }
  catch(e){ return 'local' }
}

function populateSelect(){
  const local = getLocalTZ();
  const list = Array.from(new Set([local, ...commonTimezones]));
  tzSelect.innerHTML = '';
  list.forEach(tz => {
    const opt = document.createElement('option');
    opt.value = tz;
    opt.textContent = tz;
    tzSelect.appendChild(opt);
  });
}

function formatTime(date, tz){
  if(tz === 'local'){
    return date.toLocaleTimeString();
  }
  try{
    return date.toLocaleTimeString('en-GB', {hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit', timeZone:tz, timeZoneName:'short'});
  }catch(e){
    return 'Invalid TZ';
  }
}

function formatLong(date, tz){
  if(tz === 'local') return date.toLocaleString();
  try{
    return date.toLocaleString('en-GB', {hour12:false, year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', timeZone:tz});
  }catch(e){
    return 'Invalid TZ';
  }
}

function createClockCard(tz){
  const card = document.createElement('article');
  card.className = 'clock';
  card.dataset.tz = tz;

  const title = document.createElement('div');
  title.className = 'tz';
  title.textContent = tz;

  const time = document.createElement('div');
  time.className = 'time';
  time.textContent = '—';

  const long = document.createElement('div');
  long.className = 'offset';
  long.textContent = '';

  const remove = document.createElement('button');
  remove.textContent = 'Remove';
  remove.style.marginTop = '8px';
  remove.onclick = () => { card.remove(); saveClocks(); };

  card.appendChild(title);
  card.appendChild(time);
  card.appendChild(long);
  card.appendChild(remove);

  clocksEl.appendChild(card);
  return card;
}

function updateClocks(){
  const now = new Date();
  document.querySelectorAll('.clock').forEach(card => {
    const tz = card.dataset.tz;
    const timeEl = card.querySelector('.time');
    const longEl = card.querySelector('.offset');
    timeEl.textContent = formatTime(now, tz);
    longEl.textContent = formatLong(now, tz);
  });
}

function saveClocks(){
  const zones = Array.from(document.querySelectorAll('.clock')).map(c => c.dataset.tz);
  localStorage.setItem('world-clocks', JSON.stringify(zones));
}

function loadClocks(){
  const saved = JSON.parse(localStorage.getItem('world-clocks') || 'null');
  if(saved && Array.isArray(saved) && saved.length){
    saved.forEach(tz => createClockCard(tz));
  } else {
    // add some defaults
    ['local','Asia/Kolkata','UTC','America/New_York'].forEach(tz => createClockCard(tz));
  }
}

addBtn.addEventListener('click', () => {
  const val = (customInput.value || tzSelect.value || '').trim();
  if(!val) return;
  // avoid duplicates
  if(Array.from(document.querySelectorAll('.clock')).some(c => c.dataset.tz === val)){
    alert('Clock for this timezone already added');
    return;
  }
  createClockCard(val);
  customInput.value = '';
  saveClocks();
});

clearBtn.addEventListener('click', () => {
  if(!confirm('Remove all clocks?')) return;
  clocksEl.innerHTML = '';
  saveClocks();
});

populateSelect();
loadClocks();
updateClocks();
setInterval(updateClocks, 1000);

// allow pressing Enter in custom input to add
customInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter') addBtn.click();
});
