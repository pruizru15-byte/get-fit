// Reportes module
import { authFetch, setToken, getToken } from './api.js';

const token = getToken();
if (!token) { alert('Sesión no válida. Inicia sesión.'); window.location.href = 'index.html'; }

document.getElementById('btnSalir').onclick = () => { setToken(null); window.location.href = 'index.html'; };

// Botón actualizar reportes
document.getElementById('btnActualizar').onclick = async () => {
  await loadAllReports();
};

// Botón diagnóstico Chart.js
document.getElementById('btnDiagnostico').onclick = () => {
  const totalInstances = Object.keys(Chart.instances || {}).length;
  const localInstances = Object.keys(chartInstances).length;
  const info = `Instancias globales: ${totalInstances}, Locales: ${localInstances}`;
  
  document.getElementById('diagnosticoInfo').textContent = info;
  
  console.log('=== DIAGNÓSTICO CHART.JS ===');
  console.log(`Total instancias globales: ${totalInstances}`);
  console.log(`Total instancias locales: ${localInstances}`);
  console.log('Instancias globales:', Chart.instances);
  console.log('Instancias locales:', chartInstances);
  console.log('================================');
};

const FMT = new Intl.NumberFormat('es-PE', { style:'currency', currency:'PEN' });

// Almacenar referencias a los gráficos para poder destruirlos
const chartInstances = {};

// Función para recrear un canvas completamente
function recreateCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  
  const parent = canvas.parentNode;
  
  // Eliminar completamente el canvas anterior
  parent.removeChild(canvas);
  
  // Crear un nuevo canvas desde cero
  const newCanvas = document.createElement('canvas');
  newCanvas.id = canvasId;
  newCanvas.height = 140;
  newCanvas.width = 400;
  newCanvas.style.maxHeight = '140px';
  
  // Agregar el nuevo canvas
  parent.appendChild(newCanvas);
  
  // Forzar limpieza del contexto
  const ctx = newCanvas.getContext('2d');
  ctx.clearRect(0, 0, newCanvas.width, newCanvas.height);
  
  return newCanvas;
}

// Helpers Chart.js - versión más agresiva
function makeChart(canvasId, type, labels, datasetLabel, data) {
  console.log(`Creando gráfico ${type} para ${canvasId}`);
  
  // Paso 1: Destruir CUALQUIER instancia existente de Chart.js en todo el documento
  Object.values(Chart.instances || {}).forEach(chart => {
    if (chart && chart.canvas && chart.canvas.id === canvasId) {
      console.log(`Destruyendo instancia existente de ${canvasId}`);
      chart.destroy();
    }
  });
  
  // Paso 2: Limpiar nuestro registro local
  if (chartInstances[canvasId]) {
    console.log(`Destruyendo referencia local de ${canvasId}`);
    try {
      chartInstances[canvasId].destroy();
    } catch (e) {
      console.warn(`Error destruyendo ${canvasId}:`, e);
    }
    delete chartInstances[canvasId];
  }
  
  // Paso 3: Recrear completamente el canvas
  const canvas = recreateCanvas(canvasId);
  if (!canvas) {
    console.error(`No se pudo recrear canvas ${canvasId}`);
    return null;
  }
  
  // Paso 4: Esperar un tick del navegador
  setTimeout(() => {
    const ctx = canvas.getContext('2d');
    
    // Configuración específica para gráficos de barras
    const config = {
      type,
      data: {
        labels,
        datasets: [{
          label: datasetLabel,
          data,
          backgroundColor: type === 'pie' || type === 'doughnut' ? [
            '#ff6384', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff', '#ff9f40',
            '#ff9999', '#66b3ff', '#99ff99', '#ffcc99'
          ] : '#36a2eb',
          borderColor: '#36a2eb',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false, // Deshabilitar animaciones que pueden causar problemas
        plugins: {
          legend: { 
            display: type !== 'bar' || datasetLabel !== '',
            position: 'top'
          },
          tooltip: { enabled: true }
        },
        scales: (type === 'pie' || type === 'doughnut') ? {} : {
          x: { 
            ticks: { autoSkip: true, maxRotation: 0 },
            grid: { display: false }
          },
          y: { 
            beginAtZero: true,
            grid: { display: true }
          }
        }
      }
    };
    
    // Crear el gráfico
    try {
      const chart = new Chart(ctx, config);
      chartInstances[canvasId] = chart;
      console.log(`Gráfico ${canvasId} creado exitosamente`);
    } catch (error) {
      console.error(`Error creando gráfico ${canvasId}:`, error);
    }
  }, 50);
  
  return null; // No retornamos la instancia inmediatamente
}
function setStatus(id, text){ const el=document.getElementById(id); if(el) el.textContent = text; }
function safeSum(arr){ return arr.reduce((a,b)=> a + (Number(b)||0), 0); }

// Función para limpiar todos los gráficos - versión ultra agresiva
function destroyAllCharts() {
  console.log('Iniciando destrucción total de gráficos...');
  
  // Método 1: Destruir usando nuestras referencias
  Object.keys(chartInstances).forEach(canvasId => {
    const chart = chartInstances[canvasId];
    if (chart && typeof chart.destroy === 'function') {
      try {
        console.log(`Destruyendo gráfico local: ${canvasId}`);
        chart.destroy();
      } catch (e) {
        console.warn(`Error destruyendo gráfico local ${canvasId}:`, e);
      }
    }
    delete chartInstances[canvasId];
  });
  
  // Método 2: Destruir TODAS las instancias de Chart.js globalmente
  if (typeof Chart !== 'undefined' && Chart.instances) {
    Object.keys(Chart.instances).forEach(key => {
      const chart = Chart.instances[key];
      if (chart && typeof chart.destroy === 'function') {
        try {
          console.log(`Destruyendo instancia global de Chart.js: ${key}`);
          chart.destroy();
        } catch (e) {
          console.warn(`Error destruyendo instancia global ${key}:`, e);
        }
      }
    });
  }
  
  // Método 3: Limpiar canvas específicos directamente
  const canvasElements = ['chPagosMes', 'chIngresosMemb', 'chMembActivas', 'chClientesNuevos', 'chAsisCliente'];
  canvasElements.forEach(canvasId => {
    const canvas = document.getElementById(canvasId);
    if (canvas) {
      // Intentar obtener chart usando Chart.getChart
      const chart = Chart.getChart(canvas);
      if (chart) {
        try {
          console.log(`Destruyendo chart directo: ${canvasId}`);
          chart.destroy();
        } catch (e) {
          console.warn(`Error destruyendo chart directo ${canvasId}:`, e);
        }
      }
      
      // Limpiar contexto manualmente
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Resetear tamaño del canvas
      canvas.width = canvas.width;
      canvas.height = canvas.height;
    }
  });
  
  // Método 4: Limpiar registro interno de Chart.js
  if (typeof Chart !== 'undefined') {
    Chart.instances = {};
    Chart.registry = Chart.registry || {};
  }
  
  console.log('Destrucción total completada');
}

// Variable para evitar ejecuciones múltiples
let isLoading = false;

// 1) Ingresos por mes
async function loadPagosPorMes(){
  try {
    const r = await authFetch('/reportes/pagos_por_mes');
    if (!r.ok) throw new Error('not ok');
    const json = await r.json(); // [{mes:'YYYY-MM', total_pagos:Number}]
    const labels = json.map(x => x.mes);
    const data = json.map(x => x.total_pagos);
    makeChart('chPagosMes', 'bar', labels, 'Ingresos (S/)', data);
    setStatus('stPagosMes', `Total: ${FMT.format(safeSum(data))}`);
  } catch {
    setStatus('stPagosMes', 'No disponible');
  }
}

// 2) Ingresos por membresía
async function loadIngresosPorMembresia(){
  try {
    const r = await authFetch('/reportes/ingresos_por_membresia');
    if (!r.ok) throw new Error('not ok');
    const json = await r.json(); // [{membresia, total_ingresos}]
    const labels = json.map(x => x.membresia);
    const data = json.map(x => x.total_ingresos);
    makeChart('chIngresosMemb', 'bar', labels, 'Ingresos (S/)', data);
    setStatus('stIngresosMemb', `Total: ${FMT.format(safeSum(data))}`);
  } catch {
    setStatus('stIngresosMemb', 'No disponible');
  }
}

// 3) Membresías activas
async function loadMembresiasActivas(){
  try {
    const r = await authFetch('/reportes/membresias_activas');
    if (!r.ok) throw new Error('not ok');
    const json = await r.json(); // [{membresia, cantidad_clientes}]
    const labels = json.map(x => x.membresia);
    const data = json.map(x => x.cantidad_clientes);
    makeChart('chMembActivas', 'pie', labels, 'Clientes', data);
    setStatus('stMembActivas', `Total clientes activos: ${safeSum(data)}`);
  } catch {
    setStatus('stMembActivas', 'No disponible');
  }
}

// 4) Clientes nuevos por mes
async function loadClientesNuevos(){
  try {
    const r = await authFetch('/reportes/clientes_nuevos_por_mes');
    if (!r.ok) throw new Error('not ok');
    const json = await r.json(); // [{mes:'YYYY-MM', cantidad_clientes}]
    const labels = json.map(x => x.mes);
    const data = json.map(x => x.cantidad_clientes);
    makeChart('chClientesNuevos', 'line', labels, 'Altas', data);
    setStatus('stClientesNuevos', `Total altas: ${safeSum(data)}`);
  } catch {
    setStatus('stClientesNuevos', 'No disponible');
  }
}

// 5) Top 10 clientes por asistencia
async function loadAsistenciasPorCliente(){
  try {
    const r = await authFetch('/reportes/asistencias_por_cliente');
    if (!r.ok) throw new Error('not ok');
    const json = await r.json(); // [{cliente, total_asistencias}]
    const sorted = json.sort((a,b)=> b.total_asistencias - a.total_asistencias).slice(0,10);
    const labels = sorted.map(x => x.cliente);
    const data = sorted.map(x => x.total_asistencias);
    makeChart('chAsisCliente', 'bar', labels, 'Asistencias', data);
    setStatus('stAsisCliente', `Total (Top 10): ${safeSum(data)}`);
  } catch {
    setStatus('stAsisCliente', 'No disponible');
  }
}

// 6) Pagos pendientes (tabla)
async function loadPagosPendientes(){
  const host = document.getElementById('tbPendientesHost');
  try {
    const r = await authFetch('/reportes/pagos_pendientes');
    if (!r.ok) throw new Error('not ok');
    const json = await r.json(); // [{cliente, monto, fecha_pago}]
    if (!json.length) {
      host.innerHTML = `<div class="empty">Sin pagos pendientes</div>`;
      return;
    }
    host.innerHTML = `
      <table>
        <thead><tr><th>Cliente</th><th>Monto</th><th>Fecha</th></tr></thead>
        <tbody>
          ${json.map(x => `
            <tr>
              <td>${x.cliente}</td>
              <td>${FMT.format(Number(x.monto)||0)}</td>
              <td>${x.fecha_pago}</td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  } catch {
    host.innerHTML = `<div class="empty">No disponible</div>`;
  }
}

// Función principal de carga de reportes
async function loadAllReports() {
  // Evitar ejecuciones múltiples
  if (isLoading) {
    console.log('Ya hay una carga en progreso, saltando...');
    return;
  }
  isLoading = true;
  
  console.log('=== INICIANDO CARGA DE REPORTES ===');
  
  // Limpiar gráficos existentes antes de cargar nuevos
  destroyAllCharts();
  
  // Esperar más tiempo para que la destrucción se complete
  console.log('Esperando destrucción completa...');
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Mostrar estado de carga
  const statusElements = ['stPagosMes', 'stIngresosMemb', 'stMembActivas', 'stClientesNuevos', 'stAsisCliente'];
  statusElements.forEach(id => setStatus(id, 'Cargando...'));
  
  // Deshabilitar botón actualizar
  const btnActualizar = document.getElementById('btnActualizar');
  if (btnActualizar) {
    btnActualizar.disabled = true;
    btnActualizar.textContent = '⏳ Cargando...';
  }
  
  try {
    console.log('Iniciando carga de datos...');
    await Promise.allSettled([
      loadPagosPorMes(),
      loadIngresosPorMembresia(),
      loadMembresiasActivas(),
      loadClientesNuevos(),
      loadAsistenciasPorCliente(),
      loadPagosPendientes()
    ]);
    
    console.log('=== REPORTES CARGADOS EXITOSAMENTE ===');
    
    // Verificar cuántas instancias de Chart.js hay
    const chartCount = Object.keys(Chart.instances || {}).length;
    console.log(`Total de instancias de Chart.js activas: ${chartCount}`);
    
  } catch (error) {
    console.error('Error cargando reportes:', error);
  } finally {
    isLoading = false;
    
    // Rehabilitar botón actualizar
    if (btnActualizar) {
      btnActualizar.disabled = false;
      btnActualizar.textContent = '🔄 Actualizar';
    }
  }
}

(async function init(){
  // Solo ejecutar si no se ha cargado antes
  if (window.reportesLoaded) return;
  
  await loadAllReports();
})();

// Limpiar gráficos al salir de la página
window.addEventListener('beforeunload', () => {
  destroyAllCharts();
});

// También limpiar si se detectan cambios en la página
window.addEventListener('pagehide', () => {
  destroyAllCharts();
});

// Evitar que se ejecute múltiples veces el script
if (!window.reportesLoaded) {
  window.reportesLoaded = true;
} else {
  console.warn('El script de reportes ya fue cargado, evitando duplicación');
}
