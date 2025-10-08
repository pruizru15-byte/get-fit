# Reportes blueprint
from .asistencias_por_cliente import asistencias_por_cliente_bp
from .clientes_nuevos_por_mes import clientes_nuevos_por_mes_bp
from .ingresos_por_membresia import ingresos_por_membresia_bp
from .membresias_activas import membresias_activas_bp
from .pagos_pendientes import pagos_pendientes_bp
from .pagos_por_mes import pagos_por_mes_bp
from .retencion_clientes import retencion_clientes_bp
from .rentabilidad_clientes import rentabilidad_clientes_bp
from .horarios_pico import horarios_pico_bp
from .dashboard_ejecutivo import dashboard_ejecutivo_bp

__all__ = [
    'asistencias_por_cliente_bp',
    'clientes_nuevos_por_mes_bp', 
    'ingresos_por_membresia_bp',
    'membresias_activas_bp',
    'pagos_pendientes_bp',
    'pagos_por_mes_bp',
    'retencion_clientes_bp',
    'rentabilidad_clientes_bp',
    'horarios_pico_bp',
    'dashboard_ejecutivo_bp'
]