from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base
from gym.extensions import db
from datetime import datetime

class Usuario(db.Model):
    __tablename__ = 'Usuarios'  # Nombre de tu tabla existente
    
    # Mapear a los nombres de columnas que ya tienes
    id = db.Column('id_usuario', db.Integer, primary_key=True)
    email = db.Column('correo', db.String(120), unique=True, nullable=False)
    password = db.Column('contrasena_hash', db.String(255), nullable=False)
    fecha_creacion = db.Column('fecha_creacion', db.String, nullable=False)
    
    # Nuevas columnas para reset de contraseña (agregadas anteriormente)
    reset_token = db.Column(db.String(100), nullable=True)
    reset_token_expires = db.Column(db.DateTime, nullable=True)
    
    def __repr__(self):
        return f'<Usuario {self.email}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'fecha_creacion': self.fecha_creacion
        }
