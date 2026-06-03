from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class KardexEntry(Base):
    __tablename__ = "kardex"

    id = Column(Integer, primary_key=True, index=True)
    producto_id = Column(Integer, ForeignKey("inventario_base.id"), nullable=False)
    sucursal_id = Column(Integer, ForeignKey("sucursales.id"), nullable=False)
    movimiento_id = Column(Integer, ForeignKey("movimientos_inventario.id"), nullable=False)
    tipo = Column(String(20), nullable=False)
    cantidad = Column(Numeric(12, 2), nullable=False)
    costo_unitario = Column(Numeric(12, 4), nullable=False)
    costo_total = Column(Numeric(12, 4), nullable=False)
    stock_resultante = Column(Numeric(12, 2), nullable=False)
    costo_promedio_resultante = Column(Numeric(12, 4), nullable=False)
    fecha = Column(DateTime, server_default=func.now())

    # Relaciones
    producto = relationship("InventarioBase")
    sucursal = relationship("Sucursal")
    movimiento = relationship("MovimientoInventario", back_populates="kardex_entries")
