#!/usr/bin/env python3
"""
Script de prueba rápida para verificar que el error de nombre_completo esté solucionado
"""
import requests
import sys

# Configuración
BASE_URL = "http://127.0.0.1:5000"
API_URL = f"{BASE_URL}/api"

def test_auth_and_pagos():
    """Prueba el login y listado de pagos"""
    print("🔍 Probando corrección del error 'nombre_completo'...")
    
    # 1. Login
    login_data = {
        "usuario": "admin",
        "contraseña": "admin123"
    }
    
    try:
        print("📝 Iniciando sesión...")
        response = requests.post(f"{API_URL}/auth/login", json=login_data)
        if response.status_code != 200:
            print(f"❌ Error en login: {response.status_code}")
            return False
        
        token = response.json().get("access_token")
        print("✅ Login exitoso")
        
        # 2. Listar pagos
        headers = {"Authorization": f"Bearer {token}"}
        print("📋 Listando pagos...")
        
        response = requests.get(f"{API_URL}/pagos", headers=headers)
        if response.status_code == 200:
            pagos = response.json()
            print(f"✅ Listado exitoso: {len(pagos.get('data', []))} pagos encontrados")
            
            # Verificar que cada pago tenga cliente_nombre
            for pago in pagos.get('data', [])[:3]:  # Solo los primeros 3
                if 'cliente_nombre' in pago:
                    print(f"   📄 Pago {pago['id_pago']}: Cliente '{pago['cliente_nombre']}'")
                else:
                    print(f"   ⚠️  Pago {pago['id_pago']}: Sin nombre de cliente")
            
            return True
        else:
            error_msg = response.json().get('error', 'Error desconocido')
            print(f"❌ Error al listar pagos: {error_msg}")
            return False
            
    except Exception as e:
        print(f"❌ Error de conexión: {str(e)}")
        return False

def main():
    """Función principal"""
    print("=" * 60)
    print("  PRUEBA DE CORRECCIÓN: 'Cliente' object has no attribute 'nombre_completo'")
    print("=" * 60)
    
    success = test_auth_and_pagos()
    
    print("\n" + "=" * 60)
    if success:
        print("🎉 ¡CORRECCIÓN EXITOSA! El error de 'nombre_completo' ha sido solucionado.")
    else:
        print("❌ La corrección necesita más trabajo. Revisar logs del servidor.")
    print("=" * 60)

if __name__ == "__main__":
    main()