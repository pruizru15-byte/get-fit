import { authFetch, setToken, getToken, API_BASE } from './api.js';

const token = getToken();
if (!token) {
  alert('Sesión no válida. Inicia sesión.');
  window.location.href = 'index.html';
}

// --- ELEMENTOS DEL DOM ---
const qEl = document.getElementById('q');
const btnBuscar = document.getElementById('btnBuscar');
const btnSalir = document.getElementById('btnSalir');
const rows = document.getElementById('rows');
const pageInfo = document.getElementById('pageInfo');
const prev = document.getElementById('prev');
const next = document.getElementById('next');
const meta = document.getElementById('meta');
const btnNuevo = document.getElementById('btnNuevo');

// --- ELEMENTOS DEL MODAL ---
const clientModal = document.getElementById('clientModal');
const modalTitle = document.getElementById('modalTitle');
const clientForm = document.getElementById('clientForm');
const btnCancel = document.getElementById('btnCancel');
const idClienteInput = document.getElementById('id_cliente');
const membresiaSelect = document.getElementById('id_membresia');

let page = 1, size = 10, search = '';

// --- EVENTOS ---
btnSalir.onclick = () => { setToken(null); window.location.href = 'index.html'; };
btnBuscar.onclick = () => { search = qEl.value.trim(); page = 1; load(); };
qEl.onkeypress = (e) => { if (e.key === 'Enter') { search = qEl.value.trim(); page = 1; load(); } };
prev.onclick = () => { if (page > 1) { page--; load(); } };
next.onclick = () => { page++; load(); };

// --- LÓGICA DEL MODAL ---
const openModal = (mode, client = null) => {
  console.log('Abriendo modal en modo:', mode, 'con cliente:', client);

  clientForm.reset();

  if (mode === 'add') {
    modalTitle.textContent = 'Nuevo Cliente';
    idClienteInput.value = '';
  } else if (mode === 'edit' && client) {
    modalTitle.textContent = 'Editar Cliente';

    // Llenar el formulario con los datos del cliente
    const elementos = {
      id_cliente: document.getElementById('id_cliente'),
      nombre: document.getElementById('nombre'),
      apellido_paterno: document.getElementById('apellido_paterno'),
      apellido_materno: document.getElementById('apellido_materno'),
      tipo_documento: document.getElementById('tipo_documento'),
      numero_documento: document.getElementById('numero_documento'),
      correo: document.getElementById('correo'),
      telefono: document.getElementById('telefono'),
      id_membresia: document.getElementById('id_membresia')
    };

    elementos.id_cliente.value = client.id_cliente;
    elementos.nombre.value = client.nombre;
    elementos.apellido_paterno.value = client.apellido_paterno;
    elementos.apellido_materno.value = client.apellido_materno;
    elementos.tipo_documento.value = client.tipo_documento;
    elementos.numero_documento.value = client.numero_documento;
    elementos.correo.value = client.correo;
    elementos.telefono.value = client.telefono;
    elementos.id_membresia.value = client.id_membresia || '';
  }

  clientModal.classList.add('active');
};

const closeModal = () => {
  clientModal.classList.remove('active');
};

btnNuevo.onclick = () => openModal('add');
btnCancel.onclick = closeModal;
clientModal.onclick = (e) => {
  if (e.target === clientModal) closeModal(); // Cierra el modal si se hace clic fuera del contenido
};

// --- LÓGICA CRUD ---

// Cargar membresías para el select del modal
async function loadMembresias() {
  console.log('Iniciando carga de membresías...');

  // Verificar si hay token
  const token = getToken();
  if (!token) {
    console.error('No hay token de autenticación');
    membresiaSelect.innerHTML = '<option value="">Error: No autenticado</option>';
    return;
  }

  try {
    const res = await authFetch('/membresias/');
    console.log('Respuesta de membresías:', res.status, res.statusText);

    if (!res.ok) {
      if (res.status === 401) {
        console.error('Token expirado o inválido');
        alert('Sesión expirada. Por favor, inicia sesión nuevamente.');
        setToken(null);
        window.location.href = 'index.html';
        return;
      }
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    const membresias = await res.json();
    console.log('Datos de membresías recibidos:', membresias);

    let list = [];
    if (Array.isArray(membresias)) {
      list = membresias;
    } else if (membresias.data && Array.isArray(membresias.data)) {
      list = membresias.data;
    } else if (membresias.membresias && Array.isArray(membresias.membresias)) {
      list = membresias.membresias;
    } else {
      console.warn('Formato de respuesta inesperado:', membresias);
      list = [];
    }

    membresiaSelect.innerHTML = '<option value="">Ninguna</option>';

    if (list.length > 0) {
      const opciones = list.map(m => {
        if (!m.id_membresia || !m.nombre) {
          console.warn('Membresía con datos incompletos:', m);
          return '';
        }
        return `<option value="${m.id_membresia}">${m.nombre} (${m.precio ? '$' + m.precio : 'Sin precio'})</option>`;
      }).filter(Boolean); // Filtrar elementos vacíos

      membresiaSelect.innerHTML += opciones.join('');
      console.log(`✅ ${list.length} membresías cargadas correctamente`);
    } else {
      console.warn('⚠️ No se encontraron membresías en la respuesta');
      membresiaSelect.innerHTML += '<option value="" disabled>No hay membresías disponibles</option>';
    }
  } catch (e) {
    console.error('❌ Error cargando membresías:', e);
    membresiaSelect.innerHTML = '<option value="">Error cargando membresías</option>';
    if (e.message !== 'UNAUTHORIZED') {
      alert('Error al cargar membresías: ' + e.message);
    }
  }
}

// Guardar (Crear o Actualizar)
clientForm.onsubmit = async (e) => {
  e.preventDefault();
  const id = idClienteInput.value;
  const method = id ? 'PUT' : 'POST';
  const url = id ? `/clientes/${id}` : '/clientes/';

  const body = {
    nombre: document.getElementById('nombre').value,
    apellido_paterno: document.getElementById('apellido_paterno').value,
    apellido_materno: document.getElementById('apellido_materno').value,
    tipo_documento: document.getElementById('tipo_documento').value,
    numero_documento: document.getElementById('numero_documento').value,
    correo: document.getElementById('correo').value,
    telefono: document.getElementById('telefono').value,
    id_membresia: document.getElementById('id_membresia').value || null,
  };

  try {
    const res = await authFetch(url, { 
      method, 
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body) 
    });
    if (!res.ok) throw new Error('Error al guardar el cliente');
    closeModal();
    load(); // Recargar la lista de clientes
    alert(`Cliente ${id ? 'actualizado' : 'creado'} con éxito.`);
  } catch (err) {
    console.error(err);
    alert('No se pudo guardar el cliente.');
  }
};

// Editar y Eliminar (delegación de eventos)
rows.onclick = async (e) => {
  let btn = e.target;
  while (btn && btn.tagName !== 'BUTTON' && btn !== rows) {
    btn = btn.parentElement;
  }

  if (!btn || btn.tagName !== 'BUTTON') {
    return;
  }

  const id = btn.dataset.id;

  if (!id) {
    return;
  }

  if (btn.classList.contains('edit-btn')) {
    try {
      const res = await authFetch(`/clientes/${id}`);
      if (!res.ok) {
        if (res.status === 401) {
          alert('Sesión expirada. Por favor, inicia sesión nuevamente.');
          setToken(null);
          window.location.href = 'index.html';
          return;
        } else if (res.status === 404) {
          throw new Error('Cliente no encontrado');
        } else {
          throw new Error(`HTTP ${res.status}: Error del servidor`);
        }
      }
      const client = await res.json();
      openModal('edit', client);
    } catch (err) {
      console.error('Error al editar:', err);
      alert('No se pudieron cargar los datos del cliente: ' + err.message);
    }

  } else if (btn.classList.contains('delete-btn')) {
    try {
      const res1 = await authFetch(`/clientes/${id}`, { method: 'DELETE' });
      const data1 = await res1.json();

      if (data1.success === false && data1.instrucciones) {
        const cliente = data1.cliente;
        const confirmMessage = `¿Estás seguro de que quieres eliminar al cliente?

Datos del cliente:
• Nombre: ${cliente.nombre_completo}
• Documento: ${cliente.numero_documento}
• Email: ${cliente.correo || 'No registrado'}
• Teléfono: ${cliente.telefono || 'No registrado'}

Esta acción no se puede deshacer.`;
        
        if (confirm(confirmMessage)) {
          const res2 = await authFetch(`/clientes/${id}?confirmar=true`, { method: 'DELETE' });
          const data2 = await res2.json();

          if (data2.success) {
            load(); // Recargar la lista
            alert(data2.message || 'Cliente eliminado con éxito.');
          } else {
            alert(data2.message || 'No se pudo eliminar el cliente.');
          }
        }
      } else if (data1.success) {
        load();
        alert(data1.message || 'Cliente eliminado con éxito.');
      } else {
        alert(data1.message || 'Error al procesar la eliminación.');
      }
    } catch (err) {
      console.error('Error al eliminar:', err);
      alert('No se pudo eliminar el cliente. Error de conexión.');
    }
  }
};

// Cargar lista de clientes
async function load() {
  rows.innerHTML = `<tr><td colspan="7">Cargando...</td></tr>`;
  try {
    const url = `/clientes/?page=${page}&size=${size}&search=${encodeURIComponent(search)}`;
    const res = await authFetch(url);
    const data = await res.json();

    const list = Array.isArray(data) ? data : (data.data || []);
    const total = data.total ?? list.length;
    const pages = data.pages ?? 1;

    rows.innerHTML = list.length
      ? list.map(c => `
        <tr>
          <td>${c.id_cliente}</td>
          <td>${c.tipo_documento} - ${c.numero_documento}</td>
          <td>${c.nombre} ${c.apellido_paterno} ${c.apellido_materno}</td>
          <td>${c.correo || ''}</td>
          <td>${c.telefono || ''}</td>
          <td>${c.nombre_membresia || 'Ninguna'}</td>
          <td class="actions-cell">
            <button class="btn icon edit-btn" data-id="${c.id_cliente}" title="Editar">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z"/></svg>
            </button>
            <button class="btn icon danger delete-btn" data-id="${c.id_cliente}" title="Eliminar">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>
            </button>
          </td>
        </tr>`).join('')
      : `<tr><td colspan="7">Sin resultados</td></tr>`;

    pageInfo.textContent = Array.isArray(data) ? `Total: ${total}` : `Página ${page} de ${pages}`;
    meta.textContent = search ? `Mostrando resultados para: "${search}"` : '';
    prev.disabled = page <= 1;
    next.disabled = page >= pages;
    console.log('Clientes cargados exitosamente');
  } catch (e) {
    console.error('Error en load():', e);
    if (e.message === 'UNAUTHORIZED') {
      alert('Tu sesión ha expirado.');
      setToken(null);
      window.location.href = 'index.html';
      return;
    }
    rows.innerHTML = `<tr><td colspan="7">Error cargando clientes</td></tr>`;
  }
}

// --- INICIALIZACIÓN ---
loadMembresias();
load();
