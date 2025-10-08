import requests
import jwt

def test_jwt_debug():
    base_url = 'http://127.0.0.1:5000/api'
    
    print("=== JWT DEBUG TEST ===\n")
    
    # 1. Login
    login_data = {'email': 'admin@gym.local', 'password': 'admin123'}
    response = requests.post(f'{base_url}/auth/login', json=login_data)
    
    if response.status_code != 200:
        print("Login falló")
        print(f"Response: {response.json()}")
        return
    
    result = response.json()
    token = result['access_token']
    
    print(f"Token obtenido: {token[:100]}...")
    
    # 2. Decodificar token manualmente
    try:
        # Usar la misma clave que en config.py
        secret_key = 'jwt-secret-string-super-seguro-para-getfit-2025'
        decoded = jwt.decode(token, secret_key, algorithms=['HS256'])
        print(f"Token decodificado localmente: {decoded}")
        print(f"User ID en token: {decoded.get('sub')} (tipo: {type(decoded.get('sub'))})")
    except Exception as e:
        print(f"Error decodificando localmente: {e}")
    
    # 3. Test endpoint de validación manual
    headers = {'Authorization': f'Bearer {token}'}
    
    print("\n--- Test validación manual ---")
    response = requests.get(f'{base_url}/auth/validate', headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    
    print("\n--- Test validación con decorador ---")
    response = requests.get(f'{base_url}/auth/validate-jwt', headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    
    print("\n--- Test usuarios con auth ---")
    response = requests.get(f'{base_url}/auth/usuarios', headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")

if __name__ == "__main__":
    test_jwt_debug()