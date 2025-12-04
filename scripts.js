// Minimal frontend JS to load services and slots
async function apiPost(url, data) {
  const resp = await fetch(url, {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  return resp.json();
}

async function loadServices() {
  // quick client-side fetch from backend services table (not implemented endpoint)
  const services = [
    {service_id:1, service_name:'Relaxation Massage', duration:60, price:120},
    {service_id:2, service_name:'Deep Tissue Therapy', duration:60, price:150},
    {service_id:3, service_name:'Aromatherapy Session', duration:45, price:90},
    {service_id:4, service_name:'Guided Meditation', duration:30, price:60},
    {service_id:5, service_name:'Couples Therapy', duration:90, price:220}
  ];
  const grid = document.getElementById('service-grid') || document.getElementById('services-list');
  if (!grid) return;
  grid.innerHTML = '';
  services.forEach(s=>{
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<h3>${s.service_name}</h3><p>${s.duration} min • $${s.price}</p><button class="btn btn-secondary" onclick="startBooking(${s.service_id}, '${s.service_name}', ${s.duration}, ${s.price})">Book</button>`;
    grid.appendChild(card);
  });
}

// Booking page wiring
function startBooking(id, name, duration, price) {
  if (document.getElementById('serviceSelect')) {
    const sel = document.getElementById('serviceSelect');
    sel.innerHTML = `<option value="${id}">${name} — ${duration}min</option>`;
    document.getElementById('summary').textContent = `${name} — ${duration}min • $${price}`;
  } else {
    window.location = 'booking.html';
  }
}

async function checkSlots() {
  const therapist_id = document.getElementById('therapistSelect') ? document.getElementById('therapistSelect').value : 3;
  const service_id = document.getElementById('serviceSelect') ? document.getElementById('serviceSelect').value : 1;
  const date = document.getElementById('dateInput').value;
  if (!date) { alert('Select a date'); return; }
  const data = await apiPost('/wellness_booking_system/wellness_booking_system/backend/api/get_slots.php', {therapist_id, date, service_id});
  const container = document.getElementById('slots');
  container.innerHTML = '';
  if (!data.success) { container.textContent = data.message || 'No slots'; return; }
  if (data.slots.length === 0) { container.textContent = 'No available slots.'; return; }
  data.slots.forEach(s=>{
    const btn = document.createElement('button');
    btn.className = 'btn btn-secondary';
    btn.textContent = s.slice(0,5);
    btn.onclick = ()=> selectSlot(s);
    container.appendChild(btn);
  });
}

let selectedSlot = null;
function selectSlot(time) {
  selectedSlot = time;
  document.getElementById('summary').textContent = 'Selected: ' + time;
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadServices();
  const cs = document.getElementById('checkSlots');
  if (cs) cs.addEventListener('click', checkSlots);
  // populate simple therapist list
  const tsel = document.getElementById('therapistSelect');
  if (tsel) {
    tsel.innerHTML = '<option value="3">Dr. Brianna Dagandan</option><option value="4">Dr. Jesslee Diassan</option>';
  }
  // populate services select
  const ssel = document.getElementById('serviceSelect');
  if (ssel) {
    ssel.innerHTML = '<option value="1">Relaxation Massage</option><option value="2">Deep Tissue Therapy</option><option value="3">Aromatherapy Session</option>';
  }
});
