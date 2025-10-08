import sqlite3
from werkzeug.security import generate_password_hash
from datetime import datetime

def fix_user_password():
    conn = sqlite3.connect('bd/base_Datos.db')  # Ajusta la ruta
    cursor = conn.cursor()
    
    try:
        # Crear contraseña hasheada correctamente
        password_hash = generate_password_hash('admin123')
        print(f"Contraseña hasheada: {password_hash}")
        
        # Verificar si existe el usuario admin
        cursor.execute("SELECT * FROM Usuarios WHERE correo = ?", ('admin@gym.local',))
        existing_user = cursor.fetchone()
        
        if existing_user:
            # Actualizar contraseña del usuario existente
            cursor.execute("""
                UPDATE Usuarios 
                SET contrasena_hash = ? 
                WHERE correo = ?
            """, (password_hash, 'admin@gym.local'))
            print("✓ Contraseña de admin@gym.local actualizada")
        else:
            # Crear nuevo usuario admin
            cursor.execute("""
                INSERT INTO Usuarios (correo, contrasena_hash, fecha_creacion)
                VALUES (?, ?, ?)
            """, ('admin@gym.local', password_hash, datetime.now().isoformat()))
            print("✓ Usuario admin@gym.local creado")
        
        conn.commit()
        
        # Verificar el resultado
        cursor.execute("SELECT correo, contrasena_hash FROM Usuarios WHERE correo = ?", ('admin@gym.local',))
        user = cursor.fetchone()
        if user:
            print(f"Usuario verificado: {user[0]}")
            print(f"Hash guardado: {user[1][:50]}...")  # Mostrar solo primeros 50 caracteres
        
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    fix_user_password()