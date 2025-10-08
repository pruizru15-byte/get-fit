from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from gym.models.Cliente import Cliente
from gym.extensions import db
from sqlalchemy import func
from datetime import datetime

clientes_nuevos_por_mes_bp = Blueprint("clientes_nuevos_por_mes", __name__)

@clientes_nuevos_por_mes_bp.get("/clientes_nuevos_por_mes")
@jwt_required()
def clientes_nuevos_por_mes():
    # Parámetro opcional para filtrar por año
    año = request.args.get('año', datetime.now().year)
    
    # Agrupar clientes nuevos por mes
    clientes_nuevos = db.session.query(
        func.strftime('%Y-%m', Cliente.fecha_registro).label('mes'),
        func.count(Cliente.id_cliente).label('total_clientes_nuevos')
    ).filter(func.strftime('%Y', Cliente.fecha_registro) == str(año))\
     .group_by('mes')\
     .order_by('mes').all()

    return jsonify([{
        'mes': mes,
        'total_clientes_nuevos': total_clientes_nuevos
    } for mes, total_clientes_nuevos in clientes_nuevos])