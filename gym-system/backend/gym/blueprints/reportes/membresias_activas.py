from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from gym.models.Cliente import Cliente
from gym.models.Membresia import Membresia
from gym.extensions import db
from sqlalchemy import func

membresias_activas_bp = Blueprint("membresias_activas", __name__)

@membresias_activas_bp.get("/membresias_activas")
@jwt_required()
def membresias_activas():
    # Obtener todas las membresías con la cantidad de clientes activos
    try:
        # Crear alias para evitar conflictos
        cantidad_clientes = func.count(Cliente.id_cliente).label('cantidad_clientes')
        
        membresias_activas = db.session.query(
            Membresia.id_membresia,
            Membresia.nombre.label('membresia'),
            Membresia.precio.label('precio'),
            Membresia.duracion_dias.label('duracion_dias'),
            cantidad_clientes
        ).outerjoin(Cliente, Membresia.id_membresia == Cliente.id_membresia)\
         .group_by(Membresia.id_membresia, Membresia.nombre, Membresia.precio, Membresia.duracion_dias)\
         .order_by(cantidad_clientes.desc()).all()

        return jsonify([{
            'id_membresia': id_membresia,
            'membresia': membresia,
            'precio': float(precio) if precio else 0,
            'duracion_dias': duracion_dias,
            'cantidad_clientes': cantidad_clientes
        } for id_membresia, membresia, precio, duracion_dias, cantidad_clientes in membresias_activas])
    
    except Exception as e:
        return jsonify({"error": f"Error al obtener membresías activas: {str(e)}"}), 500
