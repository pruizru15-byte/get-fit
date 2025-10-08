from flask import Flask
from config import Config
from gym.extensions import db
from gym.models.Usuario import Usuario
from gym.models.Membresia import Membresia
from gym.models.Cliente import Cliente
from gym.models.Pago import Pago
from gym.models.Asistencia import Asistencia

# Crear la aplicación
app = Flask(__name__)
app.config.from_object(Config)

# Inicializar la base de datos
db.init_app(app)

# Crear todas las tablas
with app.app_context():
    print("Creando todas las tablas...")
    db.create_all()
    print("¡Tablas creadas exitosamente!")
    
    # Verificar que se crearon
    print("\nTablas creadas:")
    for table in db.metadata.tables.keys():
        print(f"  - {table}")