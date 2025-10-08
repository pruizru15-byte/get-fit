import { authFetch, API_BASE, getToken, setToken } from './api.js';

// Variables globales para acceso desde funciones window
let currentPage = 1;
let totalPages = 1;
let loadPagos, searchInput, loadPaymentInfo;
let selectCliente, paymentInfo, currentPaymentInfo, msg;

document.addEventListener('DOMContentLoaded', async () => {
  // --- ELEMENTOS DEL DOM ---
  const formSection = document.getElementById('formSection');
  const formPago = document.getElementById('formPago');
  const btnNuevoPago = document.getElementById('btnNuevoPago');
  const btnCancelar = document.getElementById('btnCancelar');
  selectCliente = document.getElementById('id_cliente'); // Variable global
  const btnCargarInfo = document.getElementById('btnCargarInfo');
  paymentInfo = document.getElementById('paymentInfo'); // Variable global
  const montoPagadoInput = document.getElementById('monto_pagado');
  const quedaraDebiendoInput = document.getElementById('quedara_debiendo');
  const searchInput = document.getElementById('q');
  const filtroClienteInput = document.getElementById('filtroCliente');
  const btnBuscar = document.getElementById('btnBuscar');
  const btnLimpiar = document.getElementById('btnLimpiar');
  const tableBody = document.getElementById('rows');
  const paginationDiv = document.getElementById('pagination');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const pageInfo = document.getElementById('pageInfo');
  msg = document.getElementById('msg'); // Variable global

  currentPaymentInfo = null; // Almacena la info del pago actual (variable global)  // Verificar autenticación
  if (!getToken()) {
    window.location.href = 'index.html';
    return;
  }

  // --- FUNCIONES ---

  async function loadClientes() {
    try {
      const res = await authFetch('/clientes/?size=1000&is_active=true'); // Cargar solo clientes activos
      const data = await res.json();
      const clientes = data.data || [];
      
      selectCliente.innerHTML = '<option value="">Seleccionar cliente...</option>';
      clientes.forEach(cliente => {
        const option = document.createElement('option');
        option.value = cliente.id_cliente;
        option.textContent = `${cliente.nombre_completo} - ${cliente.numero_documento}`;
        selectCliente.appendChild(option);
      });
    } catch (error) {
      msg.textContent = 'Error al cargar clientes: ' + error.message;
    }
  }

  // Asignar a variable global para acceso desde editarPago
  loadPaymentInfo = async function() {
    const clienteId = selectCliente.value;
    if (!clienteId) {
      alert('Por favor, selecciona un cliente.');
      return;
    }
    
    try {
      msg.textContent = 'Cargando información...';
      const res = await authFetch(`/pagos/cliente/${clienteId}/info`);
      if (!res.ok) throw new Error((await res.json()).error);

      const data = await res.json();
      currentPaymentInfo = data;
      
      // Llenar campos del formulario
      document.getElementById('membresia_nombre').value = data.membresia.nombre;
      document.getElementById('monto_total').value = `S/ ${data.pago_info.monto_total.toFixed(2)}`;
      document.getElementById('total_pagado').value = `S/ ${data.pago_info.total_pagado.toFixed(2)}`;
      document.getElementById('monto_pendiente').value = `S/ ${data.pago_info.monto_pendiente.toFixed(2)}`;
      document.getElementById('fecha_inicio').value = data.pago_info.fecha_inicio;
      document.getElementById('fecha_fin').value = data.pago_info.fecha_fin;
      document.getElementById('tiempo_restante').value = `${data.pago_info.dias_restantes} días`;
      
      montoPagadoInput.max = data.pago_info.monto_pendiente;
      montoPagadoInput.value = '';
      quedaraDebiendoInput.value = `S/ ${data.pago_info.monto_pendiente.toFixed(2)}`;
      
      paymentInfo.classList.remove('hidden');
      msg.textContent = '';
    } catch (error) {
      msg.textContent = 'Error: ' + error.message;
      paymentInfo.classList.add('hidden');
    }
  };

  // 👇 FUNCIÓN DE RENDERIZADO DE TABLA CORREGIDA 👇
  function renderTabla(pagos) {
    if (!tableBody) return;
    if (pagos.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="8" class="text-center">No se encontraron pagos</td></tr>';
      return;
    }

    tableBody.innerHTML = pagos.map(pago => {
      const estadoClass = pago.monto_pendiente > 0 ? 'text-warning' : 'text-success';
      const estadoBadge = pago.estado === 'Pagado' ? 'success' : pago.estado === 'Pendiente' ? 'warning' : 'danger';
      
      return `
        <tr>
          <td>${pago.id_pago}</td>
          <td>${pago.cliente_nombre || 'N/A'}</td>
          <td>${pago.membresia_nombre || 'N/A'}</td>
          <td>S/ ${pago.monto_total?.toFixed(2) || '0.00'}</td>
          <td>S/ ${pago.monto_pagado?.toFixed(2) || '0.00'}</td>
          <td>S/ ${pago.monto_pendiente?.toFixed(2) || '0.00'}</td>
          <td>${pago.fecha_pago}</td>
          <td>
            <div class="action-buttons">
              <span class="badge badge-${estadoBadge}">${pago.estado}</span>
              ${pago.comprobante ? 
                `<button class="btn btn-info btn-sm" onclick="verComprobante('${pago.comprobante}')">
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M10.5 8.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"/>
                    <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8zm8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/>
                  </svg>
                </button>` : ''
              }
              <button class="btn btn-warning btn-sm" onclick="editarPago(${pago.id_pago})">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708L4.707 15H1v-3.707L12.146.146zM2 12.293l1.146-1.147a.5.5 0 0 1 .708.708L2.707 13H2v-.707z"/>
                </svg>
              </button>
              <button class="btn btn-danger btn-sm" onclick="eliminarPago(${pago.id_pago})">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                  <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                </svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderPagination(total, size, offset, page) {
    const totalItems = total;
    const itemsPerPage = size;
    totalPages = Math.ceil(totalItems / itemsPerPage);
    currentPage = page;

    // Actualizar información de página
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);
    pageInfo.textContent = `Mostrando ${startItem}-${endItem} de ${totalItems} pagos`;

    // Habilitar/deshabilitar botones
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;
  }

  // Función de carga de pagos (asignada a variable global)
  loadPagos = async function(page = 1, search = '') {
    const size = 10;
    const offset = (page - 1) * size;
    const clienteId = filtroClienteInput ? filtroClienteInput.value.trim() : '';
    
    let url = `/pagos/?size=${size}&offset=${offset}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (clienteId) url += `&cliente_id=${encodeURIComponent(clienteId)}`;

    try {
      const res = await authFetch(url);
      if (!res.ok) throw new Error('Error al cargar los pagos');
      
      const data = await res.json();
      renderTabla(data.data || []);
      renderPagination(data.pagination?.total || 0, size, offset, page);
    } catch (error) {
      if (tableBody) {
        tableBody.innerHTML = `<tr><td colspan="8" class="text-center">${error.message}</td></tr>`;
      }
    }
  };

  // --- EVENTOS ---
  btnNuevoPago.onclick = () => formSection.classList.remove('hidden');
  btnCancelar.onclick = () => {
    formSection.classList.add('hidden');
    formPago.reset();
    paymentInfo.classList.add('hidden');
    currentPaymentInfo = null;
  };

  btnCargarInfo.onclick = loadPaymentInfo;

  // Eventos de búsqueda
  btnBuscar.onclick = () => {
    currentPage = 1;
    loadPagos(currentPage, searchInput.value);
  };

  btnLimpiar.onclick = () => {
    searchInput.value = '';
    if (filtroClienteInput) filtroClienteInput.value = '';
    currentPage = 1;
    loadPagos(currentPage, '');
  };

  // Eventos de paginación
  if (prevBtn) {
    prevBtn.onclick = () => {
      if (currentPage > 1) {
        currentPage--;
        loadPagos(currentPage, searchInput.value);
      }
    };
  }

  if (nextBtn) {
    nextBtn.onclick = () => {
      if (currentPage < totalPages) {
        currentPage++;
        loadPagos(currentPage, searchInput.value);
      }
    };
  }

  montoPagadoInput.addEventListener('input', () => {
    if (!currentPaymentInfo) return;
    const montoPagar = parseFloat(montoPagadoInput.value) || 0;
    const pendiente = currentPaymentInfo.pago_info.monto_pendiente;
    const quedara = Math.max(0, pendiente - montoPagar);
    quedaraDebiendoInput.value = `S/ ${quedara.toFixed(2)}`;
  });
  
  formPago.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!currentPaymentInfo) {
      msg.textContent = 'Primero debes cargar la información del cliente';
      return;
    }

    const isEditMode = formPago.dataset.editMode === 'true';
    const editId = formPago.dataset.editId;

    const formData = new FormData();
    formData.append('id_cliente', selectCliente.value);
    formData.append('id_membresia', currentPaymentInfo.membresia.id_membresia);
    formData.append('monto_pagado', montoPagadoInput.value);
    
    const comprobanteFile = document.getElementById('comprobante').files[0];
    if (comprobanteFile) {
      formData.append('comprobante', comprobanteFile);
    }

    try {
      msg.textContent = isEditMode ? 'Actualizando pago...' : 'Registrando pago...';
      
      const url = isEditMode ? `/pagos/${editId}` : '/pagos/';
      const method = isEditMode ? 'PUT' : 'POST';
      
      const res = await authFetch(url, {
        method: method,
        body: formData
      });

      if (res.ok) {
        msg.textContent = isEditMode ? 'Pago actualizado exitosamente' : 'Pago registrado exitosamente';
        formSection.classList.add('hidden');
        formPago.reset();
        paymentInfo.classList.add('hidden');
        currentPaymentInfo = null;
        
        // Limpiar modo edición
        delete formPago.dataset.editMode;
        delete formPago.dataset.editId;
        document.querySelector('#formPago button[type="submit"]').textContent = 'Registrar Pago';
        
        await loadPagos(currentPage, searchInput.value);
      } else {
        const error = await res.json();
        msg.textContent = 'Error: ' + (error.error || 'Error desconocido');
      }
    } catch (error) {
      msg.textContent = 'Error de conexión: ' + error.message;
    }
  });

  searchInput.addEventListener('input', () => {
    clearTimeout(searchInput.debounceTimer);
    searchInput.debounceTimer = setTimeout(() => {
      loadPagos(1, searchInput.value);
    }, 500);
  });

  // Delegación de eventos para botones de la tabla
  tableBody.addEventListener('click', (e) => {
    if (e.target.closest('.btn-info')) {
      const comprobante = e.target.closest('.btn-info').dataset.comprobante;
      if (comprobante) verComprobante(comprobante);
    }
  });


  // --- CARGA INICIAL ---
  await loadClientes();
  await loadPagos();
});

// Funciones globales para acciones de la tabla
window.verComprobante = function(nombreArchivo) {
  const modal = document.getElementById('comprobanteModal');
  const modalContent = document.getElementById('modalContent');
  const btnCerrarModal = document.getElementById('btnCerrarModal');
  
  if (modal && modalContent) {
    modalContent.innerHTML = `
      <div class="comprobante-viewer">
        <img src="${API_BASE.replace('/api', '')}/static/uploads/comprobantes/${nombreArchivo}" 
             alt="Comprobante de pago" 
             style="max-width: 100%; height: auto; border-radius: 0.5rem;">
      </div>
    `;
    modal.style.display = 'flex';
    
    // Evento para cerrar modal
    btnCerrarModal.onclick = () => modal.style.display = 'none';
    modal.onclick = (e) => {
      if (e.target === modal) modal.style.display = 'none';
    };
  }
};

window.editarPago = async function(idPago) {
  try {
    // Obtener datos del pago
    const res = await authFetch(`/pagos/${idPago}`);
    if (!res.ok) throw new Error('Error al obtener datos del pago');
    
    const pago = await res.json();
    
    // Prellenar formulario
    document.getElementById('id_cliente').value = pago.id_cliente;
    await loadPaymentInfo();
    document.getElementById('monto_pagado').value = pago.monto_pagado;
    
    // Mostrar formulario en modo edición
    document.getElementById('formSection').classList.remove('hidden');
    document.querySelector('#formPago button[type="submit"]').textContent = 'Actualizar Pago';
    
    // Cambiar el evento del formulario temporalmente
    const form = document.getElementById('formPago');
    form.dataset.editMode = 'true';
    form.dataset.editId = idPago;
    
  } catch (error) {
    alert('Error al cargar datos del pago: ' + error.message);
  }
};

window.eliminarPago = async function(idPago) {
  if (!confirm('¿Estás seguro de que deseas eliminar este pago?')) return;
  
  try {
    const res = await authFetch(`/pagos/${idPago}`, {
      method: 'DELETE'
    });
    
    if (res.ok) {
      alert('Pago eliminado exitosamente');
      await loadPagos(currentPage, document.getElementById('q').value);
    } else {
      const error = await res.json();
      alert('Error al eliminar: ' + (error.error || 'Error desconocido'));
    }
  } catch (error) {
    alert('Error de conexión: ' + error.message);
  }
};