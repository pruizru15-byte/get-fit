#!/usr/bin/env python3
"""
Script de prueba para verificar que la función editarPago esté funcionando
"""
import requests
import json

# Configuración
BASE_URL = "http://127.0.0.1:5000"
API_URL = f"{BASE_URL}/api"

def test_edit_functionality():
    """Prueba el sistema de edición de pagos"""
    print("🔍 Probando funcionalidad de editar pagos...")
    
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
        
        # 2. Obtener lista de pagos para encontrar uno existente
        headers = {"Authorization": f"Bearer {token}"}
        print("📋 Obteniendo pagos...")
        
        response = requests.get(f"{API_URL}/pagos?size=5", headers=headers)
        if response.status_code != 200:
            print(f"❌ Error al obtener pagos: {response.status_code}")
            return False
        
        pagos = response.json().get('data', [])
        if not pagos:
            print("⚠️  No hay pagos para probar la edición")
            return False
        
        pago_test = pagos[0]
        print(f"✅ Pago para prueba: ID {pago_test['id_pago']}")
        
        # 3. Obtener detalles de un pago específico (esto es lo que have editarPago)
        print(f"🔍 Obteniendo detalles del pago {pago_test['id_pago']}...")
        response = requests.get(f"{API_URL}/pagos/{pago_test['id_pago']}", headers=headers)
        
        if response.status_code == 200:
            pago_details = response.json()
            print("✅ Detalles del pago obtenidos correctamente")
            print(f"   📄 Cliente ID: {pago_details.get('id_cliente')}")
            print(f"   📄 Monto Pagado: S/ {pago_details.get('monto_pagado', 0):.2f}")
            print(f"   📄 Estado: {pago_details.get('estado')}")
            return True
        else:
            print(f"❌ Error al obtener detalles del pago: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error de conexión: {str(e)}")
        return False

def main():
    """Función principal"""
    print("=" * 60)
    print("  PRUEBA DE FUNCIONALIDAD: editarPago()")
    print("=" * 60)
    
    success = test_edit_functionality()
    
    print("\n" + "=" * 60)
    if success:
        print("🎉 ¡FUNCIONALIDAD DE EDITAR FUNCIONANDO!")
        print("💡 Ahora deberías poder hacer clic en el botón 'Editar' sin errores.")
        print("💡 Verifica que el formulario se cargue con los datos del pago.")
    else:
        print("❌ Hay problems con la funcionalidad de editar.")
        print("💡 Verifica que el servidor esté corriendo y que los endpoints funcionen.")
    print("=" * 60)

if __name__ == "__main__":
    main()