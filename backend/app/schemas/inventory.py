from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal


class InventarioBase(BaseModel):
    codigo_barras: str
    nombre: str
    descripcion: Optional[str] = None
    precio_compra: Optional[Decimal] = Decimal("0.00")
    precio_venta: Optional[Decimal] = Decimal("0.00")
    stock_actual: Optional[Decimal] = Decimal("0.00")
    stock_minimo: Optional[Decimal] = Decimal("0.00")
    unidad_medida: Optional[str] = "PZA"
    proveedor_id: Optional[int] = None


class InventarioCreate(InventarioBase):
    pass


class InventarioUpdate(BaseModel):
    codigo_barras: Optional[str] = None
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    precio_compra: Optional[Decimal] = None
    precio_venta: Optional[Decimal] = None
    stock_actual: Optional[Decimal] = None
    stock_minimo: Optional[Decimal] = None
    unidad_medida: Optional[str] = None
    proveedor_id: Optional[int] = None


class InventarioOut(InventarioBase):
    id: int
    creado_en: datetime
    actualizado_en: datetime

    class Config:
        from_attributes = True
