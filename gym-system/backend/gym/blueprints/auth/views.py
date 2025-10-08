from flask import Blueprint, request, jsonify, current_app
from werkzeug.security import check_password_hash, generate_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import datetime
import secrets
import jwt
from gym.extensions import db
from gym.models.Usuario import Usuario

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'message': 'No se proporcionaron datos'}), 400
            
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'message': 'Email y contraseña son requeridos'}), 400
        
        # Buscar usuario
        user = Usuario.query.filter_by(email=email).first()
        
        if not user:
            return jsonify({'message': 'Usuario no encontrado'}), 401
        
        # Verificar contraseña
        if not user.password or not check_password_hash(user.password, password):
            return jsonify({'message': 'Contraseña incorrecta'}), 401
        
        # Crear token JWT - CONVERTIR ID A STRING
        access_token = create_access_token(
            identity=str(user.id),  # <-- AQUÍ ESTÁ EL FIX
            expires_delta=datetime.timedelta(hours=24)
        )
        
        print(f"Token creado para usuario {user.id}")
        
        return jsonify({
            'access_token': access_token,
            'token': access_token,  # Para compatibilidad con frontend
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        print(f"Error en login: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'message': 'Error interno del servidor'}), 500

@auth_bp.route('/validate', methods=['GET'])
def validate_token():
    try:
        print(f"Headers recibidos: {dict(request.headers)}")
        
        # Verificar manualmente el token
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'message': 'No se proporcionó Authorization header'}), 401
        
        if not auth_header.startswith('Bearer '):
            return jsonify({'message': 'Formato de Authorization inválido'}), 401
        
        token = auth_header.split(' ')[1]
        print(f"Token extraído: {token[:50]}...")
        
        # Decodificar manualmente para debugging
        secret_key = current_app.config['JWT_SECRET_KEY']
        
        try:
            # Usar la misma librería que flask-jwt-extended
            decoded = jwt.decode(token, secret_key, algorithms=['HS256'])
            print(f"Token decodificado exitosamente: {decoded}")
            
            user_id_str = decoded.get('sub')  # flask-jwt-extended usa 'sub' para identity
            user_id = int(user_id_str)  # Convertir de vuelta a int para la query
            user = Usuario.query.get(user_id)
            
            if not user:
                return jsonify({'message': 'Usuario no encontrado'}), 401
            
            return jsonify({
                'valid': True,
                'user': user.to_dict()
            }), 200
            
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token expirado'}), 401
        except jwt.InvalidTokenError as e:
            print(f"Error decodificando token: {e}")
            return jsonify({'message': f'Token inválido: {str(e)}'}), 401
        except ValueError as e:
            print(f"Error convirtiendo user_id: {e}")
            return jsonify({'message': 'Token malformado'}), 401
        
    except Exception as e:
        print(f"Error validando token: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'message': 'Error interno del servidor'}), 500

@auth_bp.route('/validate-jwt', methods=['GET'])
@jwt_required()
def validate_token_jwt():
    """Endpoint usando el decorador @jwt_required() para comparar"""
    try:
        current_user_id_str = get_jwt_identity()
        current_user_id = int(current_user_id_str)  # Convertir a int
        user = Usuario.query.get(current_user_id)
        
        if not user:
            return jsonify({'message': 'Usuario no encontrado'}), 401
        
        return jsonify({
            'valid': True,
            'user': user.to_dict(),
            'method': 'jwt_required_decorator'
        }), 200
        
    except Exception as e:
        print(f"Error validando token con decorador: {e}")
        return jsonify({'message': 'Token inválido'}), 401

@auth_bp.route('/usuarios', methods=['GET'])
@jwt_required()
def get_usuarios():
    """Ahora con autenticación obligatoria"""
    try:
        current_user_id_str = get_jwt_identity()
        current_user_id = int(current_user_id_str)
        
        # Verificar que el usuario actual existe
        current_user = Usuario.query.get(current_user_id)
        if not current_user:
            return jsonify({'message': 'Usuario no válido'}), 401
        
        usuarios = Usuario.query.all()
        usuarios_list = [usuario.to_dict() for usuario in usuarios]
        
        return jsonify({
            'usuarios': usuarios_list,
            'current_user': current_user.to_dict()
        }), 200
        
    except Exception as e:
        print(f"Error obteniendo usuarios: {e}")
        return jsonify({'message': 'Error al obtener usuarios'}), 500

@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.get_json()
        email = data.get('email')
        
        if not email:
            return jsonify({'message': 'El email es requerido'}), 400
        
        user = Usuario.query.filter_by(email=email).first()
        
        if not user:
            return jsonify({'message': 'No existe un usuario con ese email'}), 404
        
        # Generar token de recuperación
        reset_token = secrets.token_urlsafe(32)
        user.reset_token = reset_token
        user.reset_token_expires = datetime.datetime.utcnow() + datetime.timedelta(hours=1)
        
        db.session.commit()
        
        # Por ahora imprimir en consola
        print(f"Token de recuperación para {email}: {reset_token}")
        print(f"URL: http://localhost:5000/reset-password.html?token={reset_token}")
        
        return jsonify({'message': 'Se ha enviado un enlace de recuperación a tu correo'}), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error en forgot password: {e}")
        return jsonify({'message': 'Error al procesar la solicitud'}), 500

@auth_bp.route('/reset-password/<token>', methods=['POST'])
def reset_password(token):
    try:
        data = request.get_json()
        new_password = data.get('password')
        
        if not new_password:
            return jsonify({'message': 'La nueva contraseña es requerida'}), 400
        
        user = Usuario.query.filter_by(reset_token=token).first()
        
        if not user or (user.reset_token_expires and user.reset_token_expires < datetime.datetime.utcnow()):
            return jsonify({'message': 'Token inválido o expirado'}), 400
        
        user.password = generate_password_hash(new_password)
        user.reset_token = None
        user.reset_token_expires = None
        
        db.session.commit()
        
        return jsonify({'message': 'Contraseña actualizada exitosamente'}), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error en reset password: {e}")
        return jsonify({'message': 'Error al actualizar la contraseña'}), 500
