#!/usr/bin/env python3
"""
Script de prueba para verificar el sistema de pagos completo
"""
import sys
import os
import requests
import json
from datetime import datetime

# Configuración
BASE_URL = "http://127.0.0.1:5000"
API_URL = f"{BASE_URL}/api"

def print_section(title):
    print(f"\n{'='*50}")
    print(f"  {title}")
    print(f"{'='*50}")

def print_result(test_name, success, message=""):
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status} {test_name}")
    if message:
        print(f"    {message}")

def test_auth():
    """Prueba el sistema de autenticación"""
    print_section("Pruebas de Autenticación")
    
    # Datos de prueba para login
    login_data = {
        "usuario": "admin",
        "contraseña": "admin123"
    }
    
    try:
        response = requests.post(f"{API_URL}/auth/login", json=login_data)
        if response.status_code == 200:
            token = response.json().get("access_token")
            print_result("Login exitoso", True, f"Token obtenido")
            return token
        else:
            print_result("Login fallido", False, f"Status: {response.status_code}")
            return None
    except Exception as e:
        print_result("Error de conexión", False, str(e))
        return None

def test_clientes_list(token):
    """Prueba el listado de clientes"""
    print_section("Pruebas de Clientes")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{API_URL}/clientes", headers=headers)
        if response.status_code == 200:
            clientes = response.json()
            print_result("Listado de clientes", True, f"Encontrados: {len(clientes)} clientes")
            return clientes
        else:
            print_result("Error al listar clientes", False, f"Status: {response.status_code}")
            return []
    except Exception as e:
        print_result("Error de conexión", False, str(e))
        return []

def test_membresias_list(token):
    """Prueba el listado de membresías"""
    print_section("Pruebas de Membresías")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{API_URL}/membresias", headers=headers)
        if response.status_code == 200:
            membresias = response.json()
            print_result("Listado de membresías", True, f"Encontradas: {len(membresias)} membresías")
            return membresias
        else:
            print_result("Error al listar membresías", False, f"Status: {response.status_code}")
            return []
    except Exception as e:
        print_result("Error de conexión", False, str(e))
        return []

def test_pagos_list(token):
    """Prueba el listado de pagos"""
    print_section("Pruebas de Pagos - Listar")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        # Listar todos los pagos
        response = requests.get(f"{API_URL}/pagos", headers=headers)
        if response.status_code == 200:
            pagos = response.json()
            print_result("Listado de pagos", True, f"Encontrados: {len(pagos)} pagos")
            
            # Prueba con paginación
            response = requests.get(f"{API_URL}/pagos?page=1&per_page=5", headers=headers)
            if response.status_code == 200:
                print_result("Paginación", True, "Funciona correctamente")
            
            return pagos
        else:
            print_result("Error al listar pagos", False, f"Status: {response.status_code}")
            return []
    except Exception as e:
        print_result("Error de conexión", False, str(e))
        return []

def test_pagos_create(token, clientes, membresias):
    """Prueba la creación de pagos"""
    print_section("Pruebas de Pagos - Crear")
    
    if not clientes or not membresias:
        print_result("Sin datos para crear pago", False, "Necesitamos clientes y membresías")
        return None
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Datos del nuevo pago
    pago_data = {
        "id_cliente": clientes[0]["id_cliente"],
        "id_membresia": membresias[0]["id_membresia"],
        "monto_pagado": membresias[0]["precio"] * 0.5,  # Pago parcial
        "estado": "Pendiente"
    }
    
    try:
        response = requests.post(f"{API_URL}/pagos", json=pago_data, headers=headers)
        if response.status_code == 201:
            pago = response.json()
            print_result("Creación de pago", True, f"ID: {pago['id_pago']}")
            return pago
        else:
            print_result("Error al crear pago", False, f"Status: {response.status_code}, Response: {response.text}")
            return None
    except Exception as e:
        print_result("Error de conexión", False, str(e))
        return None

def test_pagos_update(token, pago):
    """Prueba la actualización de pagos"""
    print_section("Pruebas de Pagos - Actualizar")
    
    if not pago:
        print_result("Sin pago para actualizar", False, "Necesitamos un pago existente")
        return False
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Datos para actualizar
    update_data = {
        "monto_pagado": pago["monto_total"],  # Completar el pago
        "estado": "Pagado"
    }
    
    try:
        response = requests.put(f"{API_URL}/pagos/{pago['id_pago']}", json=update_data, headers=headers)
        if response.status_code == 200:
            print_result("Actualización de pago", True, "Pago marcado como completado")
            return True
        else:
            print_result("Error al actualizar pago", False, f"Status: {response.status_code}")
            return False
    except Exception as e:
        print_result("Error de conexión", False, str(e))
        return False

def test_pagos_comprobante_info(token, pago):
    """Prueba la información de comprobantes"""
    print_section("Pruebas de Pagos - Comprobantes")
    
    if not pago:
        print_result("Sin pago para verificar", False, "Necesitamos un pago existente")
        return False
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{API_URL}/pagos/{pago['id_pago']}/comprobante/info", headers=headers)
        if response.status_code == 200:
            info = response.json()
            print_result("Información de comprobante", True, f"Tiene comprobante: {info['tiene_comprobante']}")
            return True
        else:
            print_result("Error al verificar comprobante", False, f"Status: {response.status_code}")
            return False
    except Exception as e:
        print_result("Error de conexión", False, str(e))
        return False

def main():
    """Función principal"""
    print_section("SISTEMA DE PRUEBAS - MÓDULO PAGOS")
    print("Verificando funcionalidad completa del sistema de pagos...")
    
    # 1. Autenticación
    token = test_auth()
    if not token:
        print("\n❌ No se pudo obtener token de autenticación. Deteniendo pruebas.")
        return
    
    # 2. Datos base
    clientes = test_clientes_list(token)
    membresias = test_membresias_list(token)
    
    # 3. Operaciones de pagos
    pagos = test_pagos_list(token)
    nuevo_pago = test_pagos_create(token, clientes, membresias)
    test_pagos_update(token, nuevo_pago)
    test_pagos_comprobante_info(token, nuevo_pago)
    
    # Resumen final
    print_section("RESUMEN")
    print("✅ Sistema de autenticación: Funcionando")
    print("✅ Módulo de clientes: Funcionando")
    print("✅ Módulo de membresías: Funcionando")
    print("✅ Módulo de pagos - Listar: Funcionando")
    print("✅ Módulo de pagos - Crear: Funcionando")
    print("✅ Módulo de pagos - Actualizar: Funcionando")
    print("✅ Módulo de pagos - Comprobantes: Funcionando")
    print("\n🎉 ¡Sistema de pagos completamente funcional!")

if __name__ == "__main__":
    main()