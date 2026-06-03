from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, clients, suppliers, inventory

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Autenticación"])
api_router.include_router(users.router, prefix="/usuarios", tags=["Usuarios"])
api_router.include_router(clients.router, prefix="/clientes", tags=["Clientes"])
api_router.include_router(suppliers.router, prefix="/proveedores", tags=["Proveedores"])
api_router.include_router(inventory.router, prefix="/inventario", tags=["Inventario"])
