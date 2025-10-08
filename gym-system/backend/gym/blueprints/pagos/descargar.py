from flask import Blueprint, send_from_directory, abort, jsonify, current_app
from flask_jwt_extended import jwt_required
from gym.models.Pago import Pago
from gym.extensions import db
import os
import mimetypes

descargar_comprobante_bp = Blueprint("descargar_comprobante", __name__)

@descargar_comprobante_bp.get("/<int:id_pago>/comprobante")
@jwt_required()
def descargar_comprobante(id_pago):
    """
    Endpoint protegido para descargar comprobantes de pago
    Solo usuarios autenticados pueden acceder
    """
    try:
        # Buscar el pago
        pago = Pago.query.get(id_pago)
        if not pago:
            return jsonify({"error": "Pago no encontrado"}), 404
        
        # Verificar que tenga comprobante
        if not pago.comprobante:
            return jsonify({"error": "Este pago no tiene comprobante"}), 404
        
        # Construir ruta completa del archivo
        upload_folder = current_app.config.get('UPLOAD_FOLDER', './gym/uploads/comprobantes')
        file_path = os.path.join(upload_folder, pago.comprobante)
        abs_path = os.path.abspath(file_path)
        
        # Verificar que el archivo existe
        if not os.path.exists(abs_path):
            return jsonify({"error": "Archivo de comprobante no encontrado"}), 404
        
        # Verificar que el archivo está dentro del directorio permitido (seguridad)
        upload_folder_abs = os.path.abspath(upload_folder)
        if not abs_path.startswith(upload_folder_abs):
            return jsonify({"error": "Acceso denegado"}), 403
        
        # Obtener directorio y nombre del archivo
        directory, filename = os.path.split(abs_path)
        
        # Determinar el tipo MIME
        mimetype, _ = mimetypes.guess_type(filename)
        if not mimetype:
            mimetype = 'application/octet-stream'
        
        # Servir el archivo
        return send_from_directory(
            directory, 
            filename, 
            as_attachment=False,  # False = mostrar en navegador, True = forzar descarga
            mimetype=mimetype
        )
        
    except Exception as e:
        return jsonify({"error": f"Error al descargar comprobante: {str(e)}"}), 500

@descargar_comprobante_bp.get("/<int:id_pago>/comprobante/download")
@jwt_required()
def forzar_descarga_comprobante(id_pago):
    """
    Fuerza la descarga del comprobante (no lo muestra en el navegador)
    """
    try:
        pago = Pago.query.get(id_pago)
        if not pago:
            return jsonify({"error": "Pago no encontrado"}), 404
        
        if not pago.comprobante:
            return jsonify({"error": "Este pago no tiene comprobante"}), 404
        
        upload_folder = current_app.config.get('UPLOAD_FOLDER', './gym/uploads/comprobantes')
        file_path = os.path.join(upload_folder, pago.comprobante)
        abs_path = os.path.abspath(file_path)
        
        if not os.path.exists(abs_path):
            return jsonify({"error": "Archivo de comprobante no encontrado"}), 404
        
        upload_folder_abs = os.path.abspath(upload_folder)
        if not abs_path.startswith(upload_folder_abs):
            return jsonify({"error": "Acceso denegado"}), 403
        
        directory, filename = os.path.split(abs_path)
        
        # Generar nombre de descarga más descriptivo
        base_name, ext = os.path.splitext(filename)
        download_name = f"comprobante_pago_{id_pago}_{pago.fecha_pago}{ext}"
        
        return send_from_directory(
            directory, 
            filename, 
            as_attachment=True,
            download_name=download_name
        )
        
    except Exception as e:
        return jsonify({"error": f"Error al descargar comprobante: {str(e)}"}), 500

@descargar_comprobante_bp.get("/<int:id_pago>/comprobante/info")
@jwt_required()
def info_comprobante(id_pago):
    """
    Obtiene información del comprobante sin descargarlo
    """
    try:
        pago = Pago.query.get(id_pago)
        if not pago:
            return jsonify({"error": "Pago no encontrado"}), 404
        
        if not pago.comprobante:
            return jsonify({
                "id_pago": id_pago,
                "tiene_comprobante": False,
                "mensaje": "Este pago no tiene comprobante"
            })
        
        upload_folder = current_app.config.get('UPLOAD_FOLDER', './gym/uploads/comprobantes')
        file_path = os.path.join(upload_folder, pago.comprobante)
        abs_path = os.path.abspath(file_path)
        
        file_exists = os.path.exists(abs_path)
        file_size = os.path.getsize(abs_path) if file_exists else 0
        
        # Determinar tipo de archivo
        _, ext = os.path.splitext(pago.comprobante)
        file_type = "Imagen" if ext.lower() in ['.jpg', '.jpeg', '.png', '.gif'] else "Documento" if ext.lower() == '.pdf' else "Archivo"
        
        return jsonify({
            "id_pago": id_pago,
            "tiene_comprobante": True,
            "archivo": os.path.basename(pago.comprobante),
            "ruta_relativa": pago.comprobante,
            "tipo_archivo": file_type,
            "extension": ext,
            "existe": file_exists,
            "tamaño_bytes": file_size,
            "tamaño_mb": round(file_size / (1024*1024), 2) if file_size > 0 else 0,
            "fecha_pago": pago.fecha_pago,
            "url_visualizar": f"/api/pagos/{id_pago}/comprobante",
            "url_descargar": f"/api/pagos/{id_pago}/comprobante/download"
        })
        
    except Exception as e:
        return jsonify({"error": f"Error al obtener información: {str(e)}"}), 500

@descargar_comprobante_bp.delete("/<int:id_pago>/comprobante")
@jwt_required()
def eliminar_comprobante(id_pago):
    """
    Elimina el comprobante de un pago (solo el archivo, mantiene el registro del pago)
    """
    try:
        pago = Pago.query.get(id_pago)
        if not pago:
            return jsonify({"error": "Pago no encontrado"}), 404
        
        if not pago.comprobante:
            return jsonify({"message": "Este pago no tiene comprobante"}), 200
        
        upload_folder = current_app.config.get('UPLOAD_FOLDER', './gym/uploads/comprobantes')
        file_path = os.path.join(upload_folder, pago.comprobante)
        abs_path = os.path.abspath(file_path)
        
        # Eliminar archivo físico si existe
        if os.path.exists(abs_path):
            upload_folder_abs = os.path.abspath(upload_folder)
            if abs_path.startswith(upload_folder_abs):
                os.remove(abs_path)
        
        # Limpiar referencia en la base de datos
        pago.comprobante = None
        db.session.commit()
        
        return jsonify({
            "message": "Comprobante eliminado exitosamente",
            "pago": pago.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Error al eliminar comprobante: {str(e)}"}), 500