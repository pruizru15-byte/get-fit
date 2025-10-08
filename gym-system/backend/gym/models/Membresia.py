from gym.extensions import db

class Membresia(db.Model):
    __tablename__ = "Membresias"
    
    id_membresia = db.Column(db.Integer, primary_key=True, autoincrement=True)
    nombre = db.Column(db.String(100), nullable=False)
    duracion_dias = db.Column(db.Integer, nullable=False)
    precio = db.Column(db.Float, nullable=False)
    
    # Relación con clientes
    clientes = db.relationship('Cliente', backref='membresia', lazy=True)
    
    def __repr__(self):
        return f"<Membresia {self.id_membresia} - {self.nombre}>"
    
    def to_dict(self):
        return {
            'id_membresia': self.id_membresia,
            'nombre': self.nombre,
            'duracion_dias': self.duracion_dias,
            'precio': self.precio
        }