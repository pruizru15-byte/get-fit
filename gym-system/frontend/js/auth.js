// Authentication module
import { API_BASE, setToken, getToken, loginAPI } from './api.js';

const form = document.getElementById('loginForm');
const msg  = document.getElementById('loginMsg');

// si ya hay sesión en este mismo origen, pasa directo
const t = getToken && getToken();
if (t) window.location.href = 'clientes.html';

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.textContent = 'Ingresando...';

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    // Usar la nueva función loginAPI
    const result = await loginAPI(email, password);
    
    if (result.success) {
      msg.textContent = '¡Acceso concedido! Redirigiendo…';
      setTimeout(() => {
        window.location.href = 'clientes.html';
      }, 1000);
    } else {
      msg.textContent = result.message;
    }
  } catch (err) {
    console.error(err);
    msg.textContent = 'Error de conexión';
  }
});

document.addEventListener('DOMContentLoaded', function() {
    // Verificar si ya está logueado al cargar index.html
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        checkIfAlreadyLoggedIn();
    }
    
    const loginForm = document.getElementById('loginForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const forgotPasswordLink = document.getElementById('forgotPassword');
    const backToLoginBtn = document.getElementById('backToLogin');
    const loginMsg = document.getElementById('loginMsg');

    // Manejar login
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Manejar recuperar contraseña
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }

    // Mostrar formulario de recuperar contraseña
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginForm.style.display = 'none';
            forgotPasswordForm.style.display = 'block';
            if (loginMsg) loginMsg.textContent = '';
        });
    }

    // Volver al login
    if (backToLoginBtn) {
        backToLoginBtn.addEventListener('click', function() {
            forgotPasswordForm.style.display = 'none';
            loginForm.style.display = 'block';
            if (loginMsg) loginMsg.textContent = '';
        });
    }
});

async function checkIfAlreadyLoggedIn() {
    // Verificar si hay token guardado
    const token = localStorage.getItem('token') || localStorage.getItem('ACCESS_TOKEN');
    
    if (token) {
        console.log('Token encontrado, validando...');
        try {
            const isValid = await validateToken();
            if (isValid) {
                console.log('Token válido, redirigiendo...');
                window.location.href = 'clientes.html';
            } else {
                console.log('Token inválido, limpiando storage');
                // Limpiar tokens inválidos
                localStorage.removeItem('token');
                localStorage.removeItem('ACCESS_TOKEN');
                localStorage.removeItem('user');
            }
        } catch (error) {
            console.error('Error validando token:', error);
            localStorage.removeItem('token');
            localStorage.removeItem('ACCESS_TOKEN');
            localStorage.removeItem('user');
        }
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const loginMsg = document.getElementById('loginMsg');
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Deshabilitar botón y mostrar loading
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Iniciando sesión...';
    }
    
    if (loginMsg) {
        loginMsg.textContent = '';
        loginMsg.style.color = '';
    }
    
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');

    console.log('Intentando login para:', email);

    try {
        // Usar la función loginAPI del api.js
        const result = await loginAPI(email, password);
        
        if (result.success) {
            // Mostrar mensaje de éxito
            if (loginMsg) {
                loginMsg.style.color = 'green';
                loginMsg.textContent = result.message;
            }
            
            console.log('Login exitoso, redirigiendo...');
            
            // Redirigir después de un breve delay
            setTimeout(() => {
                window.location.href = 'clientes.html';
            }, 1000);
            
        } else {
            // Mostrar error
            if (loginMsg) {
                loginMsg.style.color = 'red';
                loginMsg.textContent = result.message;
            }
            console.error('Error de login:', result.message);
        }
    } catch (error) {
        console.error('Error de conexión:', error);
        if (loginMsg) {
            loginMsg.style.color = 'red';
            loginMsg.textContent = 'Error de conexión. Verifica que el servidor esté funcionando.';
        }
    } finally {
        // Rehabilitar botón
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Iniciar Sesión';
        }
    }
}

async function handleForgotPassword(e) {
    e.preventDefault();
    
    const loginMsg = document.getElementById('loginMsg');
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
    }
    
    const formData = new FormData(e.target);
    const email = formData.get('email');

    try {
        const response = await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();
        
        if (response.ok) {
            if (loginMsg) {
                loginMsg.style.color = 'green';
                loginMsg.textContent = 'Se ha enviado un enlace de recuperación a tu correo';
            }
            
            // Volver al formulario de login después de unos segundos
            setTimeout(() => {
                document.getElementById('forgotPasswordForm').style.display = 'none';
                document.getElementById('loginForm').style.display = 'block';
                if (loginMsg) loginMsg.textContent = '';
            }, 3000);
        } else {
            if (loginMsg) {
                loginMsg.style.color = 'red';
                loginMsg.textContent = data.message || 'Error al enviar el correo';
            }
        }
    } catch (error) {
        console.error('Error:', error);
        if (loginMsg) {
            loginMsg.style.color = 'red';
            loginMsg.textContent = 'Error de conexión';
        }
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Enviar';
        }
    }
}

// Exponer funciones globalmente
window.handleLogin = handleLogin;
window.handleForgotPassword = handleForgotPassword;
window.logout = logoutAPI; // Usar la función del api.js
