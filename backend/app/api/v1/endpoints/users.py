from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user import UsuarioCreate, UsuarioUpdate, UsuarioOut
from app.schemas.role import RoleCreate, RoleUpdate, RoleOut
from app.crud import user as crud_user, role as crud_role

router = APIRouter()


# --- ROLES ---
@router.get("/roles", response_model=List[RoleOut])
def listar_roles(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud_role.get_roles(db, skip=skip, limit=limit)


@router.post("/roles", response_model=RoleOut, status_code=201)
def crear_rol(role: RoleCreate, db: Session = Depends(get_db)):
    existing = crud_role.get_role_by_name(db, nombre=role.nombre)
    if existing:
        raise HTTPException(status_code=400, detail="Ya existe un rol con ese nombre")
    return crud_role.create_role(db, role)


# --- USUARIOS ---
@router.get("/", response_model=List[UsuarioOut])
def listar_usuarios(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud_user.get_usuarios(db, skip=skip, limit=limit)


@router.get("/{usuario_id}", response_model=UsuarioOut)
def obtener_usuario(usuario_id: int, db: Session = Depends(get_db)):
    db_usuario = crud_user.get_usuario(db, usuario_id)
    if not db_usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return db_usuario


@router.post("/", response_model=UsuarioOut, status_code=201)
def crear_usuario(usuario: UsuarioCreate, db: Session = Depends(get_db)):
    existing = crud_user.get_usuario_by_email(db, email=usuario.email)
    if existing:
        raise HTTPException(status_code=400, detail="Ya existe un usuario con ese email")
    return crud_user.create_usuario(db, usuario)


@router.put("/{usuario_id}", response_model=UsuarioOut)
def actualizar_usuario(usuario_id: int, usuario: UsuarioUpdate, db: Session = Depends(get_db)):
    db_usuario = crud_user.update_usuario(db, usuario_id, usuario)
    if not db_usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return db_usuario


@router.delete("/{usuario_id}", response_model=UsuarioOut)
def eliminar_usuario(usuario_id: int, db: Session = Depends(get_db)):
    db_usuario = crud_user.delete_usuario(db, usuario_id)
    if not db_usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return db_usuario
