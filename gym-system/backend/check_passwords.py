import sqlite3

def check_passwords():
    conn = sqlite3.connect('bd/base_Datos.db')  # Ajusta la ruta según tu DB
    cursor = conn.cursor()
    
    cursor.execute("SELECT id_usuario, correo, contrasena_hash FROM Usuarios;")
    users = cursor.fetchall()
    
    print("Usuarios y sus contraseñas:")
    for user in users:
        print(f"ID: {user[0]}")
        print(f"Correo: {user[1]}")
        print(f"Hash: '{user[2]}' (longitud: {len(user[2]) if user[2] else 0})")
        print("---")
    
    conn.close()

if __name__ == "__main__":
    check_passwords()