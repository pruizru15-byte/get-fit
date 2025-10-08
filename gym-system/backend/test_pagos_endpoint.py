import requests
import json

# Primero hacer login para obtener el token
login_data = {
    "correo": "admin@admin.com", 
    "contrasena": "admin123"
}

try:
    print("=== PROBANDO LOGIN ===")
    login_response = requests.post("http://127.0.0.1:5000/api/auth/login", 
                                 json=login_data,
                                 headers={"Content-Type": "application/json"})
    
    if login_response.status_code == 200:
        token = login_response.json().get("access_token")
        print(f"✅ Login exitoso, token obtenido")
        
        print("\n=== PROBANDO ENDPOINT LISTAR PAGOS ===")
        headers = {"Authorization": f"Bearer {token}"}
        pagos_response = requests.get("http://127.0.0.1:5000/api/pagos/", headers=headers)
        
        print(f"Status Code: {pagos_response.status_code}")
        if pagos_response.status_code == 200:
            data = pagos_response.json()
            print("✅ Endpoint de pagos funciona correctamente")
            print(f"Total de pagos: {len(data.get('data', []))}")
            if data.get('data'):
                print("Primer pago:", json.dumps(data['data'][0], indent=2, ensure_ascii=False))
        else:
            print(f"❌ Error en endpoint de pagos: {pagos_response.text}")
            
    else:
        print(f"❌ Error en login: {login_response.text}")
        
except Exception as e:
    print(f"❌ Error en la prueba: {e}")