import sqlite3

# Conectar a la base de datos REAL
conn = sqlite3.connect(r'd:\2025-02\gym\gym-system\backend\bd\base_Datos.db')
cursor = conn.cursor()

print("=== TABLAS EXISTENTES EN LA BASE DE DATOS ===")
cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = cursor.fetchall()
for table in tables:
    print(f"Tabla: {table[0]}")

if tables:
    print("\n=== ESTRUCTURA DE LA TABLA PAGOS ===")
    try:
        cursor.execute('PRAGMA table_info(Pagos)')
        columns = cursor.fetchall()
        if columns:
            print("Columnas en la tabla Pagos:")
            for col in columns:
                print(f"  {col[1]} ({col[2]}) - Not Null: {col[3]} - Default: {col[4]}")
                
            # Verificar específicamente id_membresia
            has_id_membresia = any(col[1] == 'id_membresia' for col in columns)
            print(f"\n¿Tiene columna id_membresia? {has_id_membresia}")
            
            if not has_id_membresia:
                print("\n🔥 PROBLEMA: Falta la columna id_membresia en la tabla Pagos")
        else:
            print("La tabla Pagos no tiene columnas definidas")
            
    except sqlite3.OperationalError as e:
        print(f"Error accediendo a la tabla Pagos: {e}")
else:
    print("No hay tablas en la base de datos")

conn.close()