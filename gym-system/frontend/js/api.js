const API_BASE_URL = 'http://127.0.0.1:5000/api';

// Funciones para manejar el token (unificadas)
function setToken(token) {
    if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('ACCESS_TOKEN', token); // Compatibilidad
    } else {
        localStorage.removeItem('token');
        localStorage.removeItem('ACCESS_TOKEN');
        localStorage.removeItem('user');
    }
}

function getToken() {
    return localStorage.getItem('token') || localStorage.getItem('ACCESS_TOKEN');
}

// Función para obtener headers con autenticación
function getAuthHeaders() {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json'
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
}

// Función genérica para hacer requests autenticados
async function authFetch(url, options = {}) {
    const token = getToken();
    
    if (!token) {
        console.log('No hay token, redirigiendo al login');
        window.location.href = 'index.html';
        throw new Error('NO_TOKEN');
    }
    
    const defaultOptions = {
        method: 'GET',
        headers: getAuthHeaders()
    };
    
    const mergedOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };
    
    try {
        console.log(`Haciendo request a: ${url}`);
        const response = await fetch(url, mergedOptions);
        
        if (response.status === 401) {
            console.log('Token inválido o expirado, redirigiendo al login');
            setToken(null); // Limpiar todo
            window.location.href = 'index.html';
            throw new Error('UNAUTHORIZED');
        }
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return response;
    } catch (error) {
        console.error('Error en API request:', error);
        throw error;
    }
}

// Función para iniciar sesión
async function loginAPI(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email.trim().toLowerCase(),
                password: password
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Credenciales inválidas');
        }

        const data = await response.json();
        
        // Guardar el token y usuario
        setToken(data.access_token || data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        console.log('Login exitoso:', data);
        return {
            success: true,
            token: data.access_token || data.token,
            user: data.user,
            message: 'Inicio de sesión exitoso'
        };
        
    } catch (error) {
        console.error('Error en login:', error);
        return {
            success: false,
            message: error.message || 'Error de conexión'
        };
    }
}

// Función para cerrar sesión
function logoutAPI() {
    setToken(null);
    console.log('Sesión cerrada');
    window.location.href = 'index.html';
}

// Función para validar token
async function validateToken() {
    const token = getToken();
    if (!token) return false;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/validate`, {
            headers: getAuthHeaders()
        });
        return response.ok;
    } catch (error) {
        console.error('Error validando token:', error);
        return false;
    }
}

// Funciones específicas para cada endpoint
async function getClientes() {
    try {
        const response = await authFetch(`${API_BASE_URL}/clientes/`);
        return await response.json();
    } catch (error) {
        console.error('Error obteniendo clientes:', error);
        throw error;
    }
}

async function getPagos() {
    try {
        const response = await authFetch(`${API_BASE_URL}/pagos/`);
        return await response.json();
    } catch (error) {
        console.error('Error obteniendo pagos:', error);
        throw error;
    }
}

async function getAsistencias() {
    try {
        const response = await authFetch(`${API_BASE_URL}/asistencia/`);
        return await response.json();
    } catch (error) {
        console.error('Error obteniendo asistencias:', error);
        throw error;
    }
}

async function getUsuarios() {
    try {
        const response = await authFetch(`${API_BASE_URL}/auth/usuarios`);
        return await response.json();
    } catch (error) {
        console.error('Error obteniendo usuarios:', error);
        throw error;
    }
}

// Función para verificar autenticación
function checkAuthentication() {
    const token = getToken();
    const currentPage = window.location.pathname;
    
    // Lista de páginas que requieren autenticación
    const protectedPages = ['clientes.html', 'pagos.html', 'asistencia.html', 'membresias.html', 'reportes.html'];
    const isProtectedPage = protectedPages.some(page => currentPage.includes(page));
    
    if (isProtectedPage && !token) {
        console.log('No hay token, redirigiendo al login');
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
}

// Verificar autenticación al cargar cualquier página
document.addEventListener('DOMContentLoaded', function() {
    // Solo verificar en páginas que no sean index.html
    if (!window.location.pathname.includes('index.html') && window.location.pathname !== '/') {
        checkAuthentication();
        
        // Mostrar información del usuario si está disponible
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        if (user.email) {
            console.log('Usuario logueado:', user.email);
            
            // Si hay un elemento para mostrar el usuario, actualizarlo
            const userInfoElement = document.getElementById('userInfo');
            if (userInfoElement) {
                userInfoElement.textContent = `Bienvenido, ${user.email}`;
            }
        }
    }
});

// Exponer funciones globalmente para compatibilidad
window.loginAPI = loginAPI;
window.logoutAPI = logoutAPI;
window.getClientes = getClientes;
window.getPagos = getPagos;
window.getAsistencias = getAsistencias;
window.getUsuarios = getUsuarios;
window.validateToken = validateToken;
window.checkAuthentication = checkAuthentication;
