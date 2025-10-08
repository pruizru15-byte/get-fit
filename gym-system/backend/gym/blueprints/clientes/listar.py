from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from gym.models.Cliente import Cliente
from gym.models.Membresia import Membresia
from sqlalchemy import or_

listar_bp = Blueprint("listar_clientes", __name__)

@listar_bp.get("/")
@jwt_required()
def listar_clientes():
    """
    Listar clientes con paginación y búsqueda
    Parámetros:
    - page: Número de página (default: 1)
    - size: Tamaño de página (default: 10, max: 100)
    - search: Término de búsqueda en nombre, apellidos o documento
    """
    try:
        # Parámetros de paginación
        page = max(int(request.args.get("page", 1)), 1)
        size = min(max(int(request.args.get("size", 10)), 1), 100)
        search = request.args.get("search", "").strip()
        
        # Query base con JOIN para incluir información de membresía
        query = Cliente.query.outerjoin(Membresia, Cliente.id_membresia == Membresia.id_membresia)
        
        # Aplicar filtro de búsqueda
        if search:
            like = f"%{search}%"
            query = query.filter(
                or_(
                    Cliente.nombre.ilike(like),
                    Cliente.apellido_paterno.ilike(like),
                    Cliente.apellido_materno.ilike(like),
                    Cliente.numero_documento.ilike(like),
                    Cliente.correo.ilike(like)
                )
            )
        
        # Ordenar por fecha de registro (más recientes primero)
        query = query.order_by(Cliente.fecha_registro.desc())
        
        # Paginar
        paginated = query.paginate(
            page=page, 
            per_page=size, 
            error_out=False
        )
        
        return jsonify({
            "data": [cliente.to_dict(include_membresia=True) for cliente in paginated.items],
            "pagination": {
                "page": page,
                "size": size,
                "total": paginated.total,
                "pages": paginated.pages,
                "has_prev": paginated.has_prev,
                "has_next": paginated.has_next,
                "prev_num": paginated.prev_num,
                "next_num": paginated.next_num
            },
            "search": search if search else None
        })
        
    except ValueError:
        return jsonify({"error": "Parámetros page y size deben ser números enteros"}), 400
    except Exception as e:
        return jsonify({"error": f"Error al listar clientes: {str(e)}"}), 500
