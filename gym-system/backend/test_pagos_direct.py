import sys
import os
sys.path.append(os.path.dirname(__file__))

from app import create_app
from gym.models.Pago import Pago
from gym.models.Cliente import Cliente
from gym.models.Membresia import Membresia

# Crear la aplicación
app = create_app()

with app.app_context():
    print("=== PROBANDO CONSULTA DE PAGOS DIRECTAMENTE ===")
    
    # Probar la consulta que usa el endpoint
    try:
        from gym.blueprints.pagos.listar import listar_pagos
        from sqlalchemy import or_
        
        # Simular la consulta que hace el endpoint
        query = Pago.query.join(Cliente, Pago.id_cliente == Cliente.id_cliente)\
                          .outerjoin(Membresia, Pago.id_membresia == Membresia.id_membresia)
        
        pagos = query.limit(5).all()
        
        print(f"✅ Consulta exitosa: {len(pagos)} pagos encontrados")
        
        if pagos:
            for pago in pagos:
                print(f"Pago {pago.id_pago}: Cliente {pago.id_cliente}, Membresía {pago.id_membresia}")
                data = pago.to_dict(include_relations=True)
                print(f"  - Nombre: {data.get('cliente_nombre', 'N/A')}")
                print(f"  - Membresía: {data.get('membresia_nombre', 'N/A')}")
                print(f"  - Estado: {data.get('estado', 'N/A')}")
                print("---")
        else:
            print("No hay pagos en la base de datos")
            
    except Exception as e:
        print(f"❌ Error en la consulta: {e}")
        import traceback
        traceback.print_exc()