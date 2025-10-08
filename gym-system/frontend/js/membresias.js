// Membresias module
import { authFetch, setToken, getToken } from './api.js';

const token = getToken();
if (!token) { alert('Sesión no válida. Inicia sesión.'); window.location.href = 'index.html'; }

const btnSalir   = document.getElementById('btnSalir');
const form       = document.getElementById('formMemb');
const inpNombre  = document.getElementById('nombre');
const inpDur     = document.getElementById('duracion');
const inpPrecio  = document.getElementById('precio');
const btnSubmit  = document.getElementById('btnSubmit');
const btnCancel  = document.getElementById('btnCancel');
const formTitle  = document.getElementById('formTitle');
const msg        = document.getElementById('msg');

const filtro     = document.getElementById('filtro');
const btnBuscar  = document.getElementById('btnBuscar');
const btnLimpiar = document.getElementById('btnLimpiar');
const rows       = document.getElementById('rows');

btnSalir.onclick = () => { setToken(null); window.location.href = 'index.html'; };

let editingId = null;
let cache = [];

btnBuscar.onclick  = () => render();
btnLimpiar.onclick = () => { filtro.value = ''; render(); };

function toNumber(v){ const n = Number(v); return Number.isFinite(n) ? n : 0; }

function setCreateMode(){
  editingId = null;
  formTitle.textContent = 'Nueva membresía';
  btnSubmit.textContent = 'Crear';
  btnCancel.style.display = 'none';
  form.reset();
}

function setEditMode(m){
  editingId = m.id_membresia;
  formTitle.textContent = `Editar membresía #${m.id_membresia}`;
  btnSubmit.textContent = 'Guardar';
  btnCancel.style.display = 'inline-block';
  inpNombre.value = m.nombre;
  inpDur.value = m.duracion_dias;
  inpPrecio.value = m.precio;
}

btnCancel.onclick = setCreateMode;

async function load(){
  rows.innerHTML = `<tr><td colspan="5">Cargando...</td></tr>`;
  try{
    const r = await authFetch('/membresias/');
    const data = await r.json();
    cache = Array.isArray(data) ? data : (data.data || []);
    render();
  }catch(e){
    rows.innerHTML = `<tr><td colspan="5">Error cargando</td></tr>`;
    console.error(e);
  }
}

function render(){
  const q = (filtro.value || '').toLowerCase();
  const list = q ? cache.filter(m => (m.nombre || '').toLowerCase().includes(q)) : cache;

  rows.innerHTML = list.length
    ? list.map(m => `
      <tr>
        <td>${m.id_membresia}</td>
        <td>${m.nombre}</td>
        <td>${m.duracion_dias}</td>
        <td>S/ ${Number(m.precio).toFixed(2)}</td>
        <td class="actions">
          <button class="btn warn"   data-edit="${m.id_membresia}">Editar</button>
          <button class="btn danger" data-del="${m.id_membresia}">Eliminar</button>
        </td>
      </tr>`).join('')
    : `<tr><td colspan="5">Sin resultados</td></tr>`;

  // bindings
  document.querySelectorAll('[data-edit]').forEach(b=>{
    b.onclick = () => {
      const id = Number(b.getAttribute('data-edit'));
      const m = cache.find(x => x.id_membresia === id);
      if (m) setEditMode(m);
    };
  });

  document.querySelectorAll('[data-del]').forEach(b=>{
    b.onclick = async () => {
      const id = Number(b.getAttribute('data-del'));
      if (!confirm('¿Eliminar esta membresía?')) return;
      try{
        const r = await authFetch(`/membresias/${id}`, { method:'DELETE' });
        if (!r.ok) {
          // Posible FK con clientes
          const err = await r.json().catch(()=>({}));
          alert(err.message || 'No se pudo eliminar (puede estar asignada a clientes).');
          return;
        }
        await load();
      }catch(e){
        alert('Error eliminando');
      }
    };
  });
}

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  msg.textContent = 'Guardando...';

  const nombre = inpNombre.value.trim();
  const dur = toNumber(inpDur.value);
  const precio = toNumber(inpPrecio.value);

  if(!nombre){ msg.textContent = 'Nombre requerido'; return; }
  if(!(dur > 0)){ msg.textContent = 'Duración inválida'; return; }
  if(!(precio >= 0)){ msg.textContent = 'Precio inválido'; return; }

  try{
    let r;
    if (editingId) {
      r = await authFetch(`/membresias/${editingId}`, {
        method:'PUT',
        body: JSON.stringify({ nombre, duracion_dias: dur, precio })
      });
    } else {
      r = await authFetch('/membresias/', {
        method:'POST',
        body: JSON.stringify({ nombre, duracion_dias: dur, precio })
      });
    }
    if (!r.ok) {
      const err = await r.json().catch(()=>({}));
      msg.textContent = err.message || 'No se pudo guardar';
      return;
    }
    setCreateMode();
    msg.textContent = 'Guardado ✓';
    await load();
    setTimeout(()=> msg.textContent = '', 1200);
  }catch(e){
    console.error(e);
    msg.textContent = 'Error de conexión';
  }
});

setCreateMode();
load();
