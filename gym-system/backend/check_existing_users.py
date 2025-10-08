import sqlite3

def check_users():
    conn = sqlite3.connect('bd/base_Datos.db')  # Ajusta la ruta
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM Usuarios;")
    users = cursor.fetchall()
    
    print("Usuarios existentes:")
    for user in users:
        print(f"ID: {user[0]}, Correo: {user[1]}, Fecha: {user[3]}")
    
    conn.close()

if __name__ == "__main__":
    check_users()