from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.auth import RoleChecker
from app.schemas.report import StockValuationRow, AccountBalanceRow
from app.services.report_service import ReportService
from app.services.export_service import ExportService
from app.crud.inventory import get_inventario
from app.crud.branch import get_sucursal

router = APIRouter()

# Restringido a Admin o Contador
require_financial_access = RoleChecker(["Administrador Global", "Contador"])


@router.get("/valuation", response_model=List[StockValuationRow])
def get_stock_valuation_report(
    sucursal_id: Optional[int] = None,
    categoria_id: Optional[int] = None,
    query: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user=Depends(require_financial_access)
):
    """
    Obtiene la valorización de stock consolidada o por sucursal.
    - Requiere rol: Administrador Global o Contador.
    """
    return ReportService.get_stock_valuation(db, sucursal_id=sucursal_id, categoria_id=categoria_id, query=query)


@router.get("/balances", response_model=List[AccountBalanceRow])
def get_accounting_trial_balance(
    db: Session = Depends(get_db),
    current_user=Depends(require_financial_access)
):
    """
    Obtiene el Balance de Comprobación Contable consolidado.
    - Requiere rol: Administrador Global o Contador.
    """
    return ReportService.get_account_balances(db)


@router.get("/kardex/pdf")
def export_kardex_report_pdf(
    producto_id: int,
    sucursal_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_financial_access)
):
    """
    Genera y descarga el reporte en formato PDF (fijo y oficial) del Kardex de un producto.
    - Requiere rol: Administrador Global o Contador.
    """
    # 1. Obtener datos del producto y sucursal
    producto = get_inventario(db, producto_id)
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
        
    sucursal = get_sucursal(db, sucursal_id)
    if not sucursal:
        raise HTTPException(status_code=404, detail="Sucursal no encontrada")

    # 2. Obtener movimientos del Kardex
    from app.crud.kardex import get_kardex_entries
    entries = get_kardex_entries(db, producto_id=producto_id, sucursal_id=sucursal_id, limit=1000)
    
    if not entries:
        raise HTTPException(status_code=400, detail="El producto seleccionado no registra movimientos en esta sucursal.")

    # 3. Mapear a diccionarios para el template
    kardex_data = []
    for entry in entries:
        kardex_data.append({
            "creado_en": entry.creado_en,
            "tipo_movimiento": entry.tipo_movimiento,
            "cantidad_entrada": entry.cantidad_entrada,
            "costo_entrada": entry.costo_entrada,
            "cantidad_salida": entry.cantidad_salida,
            "costo_salida": entry.costo_salida,
            "cantidad_saldo": entry.cantidad_saldo,
            "costo_unitario_saldo": entry.costo_unitario_saldo,
            "costo_total_saldo": entry.costo_total_saldo
        })

    # 4. Generar PDF
    pdf_bytes = ExportService.export_kardex_pdf(
        kardex_entries=kardex_data,
        producto_nombre=producto.nombre,
        codigo_barras=producto.codigo_barras,
        sucursal_nombre=sucursal.nombre
    )

    filename = f"kardex_{sucursal.codigo}_{producto.codigo_barras}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )


@router.get("/balances/pdf")
def export_accounting_balances_pdf(
    db: Session = Depends(get_db),
    current_user=Depends(require_financial_access)
):
    """
    Genera y descarga el reporte en formato PDF (fijo y oficial) del Balance de Comprobación.
    - Requiere rol: Administrador Global o Contador.
    """
    balances = ReportService.get_account_balances(db)
    
    pdf_bytes = ExportService.export_accounting_pdf(balances)

    filename = f"balance_comprobacion_{datetime.now().strftime('%Y%m%d')}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )
