import sqlite3

# Conectar a la base de datos real
conn = sqlite3.connect(r'd:\2025-02\gym\gym-system\backend\bd\base_Datos.db')
cursor = conn.cursor()

print("=== AGREGANDO COLUMNAS FALTANTES A LA TABLA PAGOS ===")

try:
    # Agregar columnas faltantes una por una
    alterations = [
        "ALTER TABLE Pagos ADD COLUMN id_membresia INTEGER",
        "ALTER TABLE Pagos ADD COLUMN fecha_inicio_membresia TEXT",
        "ALTER TABLE Pagos ADD COLUMN fecha_fin_membresia TEXT", 
        "ALTER TABLE Pagos ADD COLUMN monto_total REAL",
        "ALTER TABLE Pagos ADD COLUMN monto_pagado REAL",
        "ALTER TABLE Pagos ADD COLUMN monto_pendiente REAL DEFAULT 0.0"
    ]
    
    for sql in alterations:
        try:
            cursor.execute(sql)
            print(f"✅ Ejecutado: {sql}")
        except sqlite3.OperationalError as e:
            if "duplicate column name" in str(e):
                print(f"⚠️  Ya existe: {sql}")
            else:
                print(f"❌ Error: {sql} - {e}")
    
    # Confirmar cambios
    conn.commit()
    print("\n=== VERIFICANDO NUEVAS COLUMNAS ===")
    
    cursor.execute('PRAGMA table_info(Pagos)')
    columns = cursor.fetchall()
    print("Columnas actuales en la tabla Pagos:")
    for col in columns:
        print(f"  {col[1]} ({col[2]})")
    
    # Verificar específicamente id_membresia
    has_id_membresia = any(col[1] == 'id_membresia' for col in columns)
    print(f"\n✅ ¿Tiene columna id_membresia ahora? {has_id_membresia}")
    
except Exception as e:
    print(f"Error: {e}")
    conn.rollback()

conn.close()
print("\n🎉 ¡Actualización de base de datos completada!")