-- ============================================================
-- ERP System - Script de Inicialización de Base de Datos
-- Tablas maestras: roles, usuarios, clientes, proveedores,
--                  inventario_base
-- ============================================================

-- ============================================================
-- 1. FUNCIÓN DE TRIGGER PARA ACTUALIZAR "actualizado_en"
-- ============================================================
CREATE OR REPLACE FUNCTION actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.actualizado_en = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================
-- 2. TABLA: roles
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(50)  NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    permisos    JSONB        DEFAULT '{}',
    creado_en   TIMESTAMP    DEFAULT NOW(),
    actualizado_en TIMESTAMP DEFAULT NOW()
);

CREATE TRIGGER trg_roles_actualizado
    BEFORE UPDATE ON roles
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();


-- ============================================================
-- 3. TABLA: usuarios
-- ============================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id            SERIAL PRIMARY KEY,
    nombre        VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role_id       INTEGER      NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    activo        BOOLEAN      DEFAULT TRUE,
    creado_en     TIMESTAMP    DEFAULT NOW(),
    actualizado_en TIMESTAMP   DEFAULT NOW()
);

CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_role  ON usuarios(role_id);

CREATE TRIGGER trg_usuarios_actualizado
    BEFORE UPDATE ON usuarios
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();


-- ============================================================
-- 4. TABLA: clientes
-- ============================================================
CREATE TABLE IF NOT EXISTS clientes (
    id        SERIAL PRIMARY KEY,
    nombre    VARCHAR(150) NOT NULL,
    rfc_nit   VARCHAR(20)  UNIQUE,
    email     VARCHAR(150),
    telefono  VARCHAR(20),
    direccion TEXT,
    creado_en    TIMESTAMP DEFAULT NOW(),
    actualizado_en TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_clientes_rfc ON clientes(rfc_nit);

CREATE TRIGGER trg_clientes_actualizado
    BEFORE UPDATE ON clientes
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();


-- ============================================================
-- 5. TABLA: proveedores
-- ============================================================
CREATE TABLE IF NOT EXISTS proveedores (
    id              SERIAL PRIMARY KEY,
    nombre          VARCHAR(150) NOT NULL,
    rfc_nit         VARCHAR(20)  UNIQUE,
    contacto_nombre VARCHAR(100),
    email           VARCHAR(150),
    telefono        VARCHAR(20),
    direccion       TEXT,
    creado_en       TIMESTAMP DEFAULT NOW(),
    actualizado_en  TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_proveedores_rfc ON proveedores(rfc_nit);

CREATE TRIGGER trg_proveedores_actualizado
    BEFORE UPDATE ON proveedores
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();


-- ============================================================
-- 6. TABLA: inventario_base
-- ============================================================
CREATE TABLE IF NOT EXISTS inventario_base (
    id             SERIAL PRIMARY KEY,
    codigo_barras  VARCHAR(50)    NOT NULL UNIQUE,
    nombre         VARCHAR(200)   NOT NULL,
    descripcion    TEXT,
    precio_compra  NUMERIC(12,2)  DEFAULT 0.00,
    precio_venta   NUMERIC(12,2)  DEFAULT 0.00,
    stock_actual   NUMERIC(12,2)  DEFAULT 0.00,
    stock_minimo   NUMERIC(12,2)  DEFAULT 0.00,
    unidad_medida  VARCHAR(20)    DEFAULT 'PZA',
    proveedor_id   INTEGER        REFERENCES proveedores(id) ON DELETE SET NULL,
    creado_en      TIMESTAMP      DEFAULT NOW(),
    actualizado_en TIMESTAMP      DEFAULT NOW()
);

CREATE INDEX idx_inventario_codigo   ON inventario_base(codigo_barras);
CREATE INDEX idx_inventario_proveedor ON inventario_base(proveedor_id);

CREATE TRIGGER trg_inventario_actualizado
    BEFORE UPDATE ON inventario_base
    FOR EACH ROW
    EXECUTE FUNCTION actualizar_timestamp();


-- ============================================================
-- 7. DATOS SEMILLA (SEED DATA)
-- ============================================================

-- Roles iniciales
INSERT INTO roles (nombre, descripcion, permisos) VALUES
    ('Administrador', 'Acceso total al sistema', '{"all": true}'),
    ('Vendedor',      'Acceso a ventas e inventario', '{"ventas": true, "inventario": ["read"]}'),
    ('Comprador',     'Acceso a compras y proveedores', '{"compras": true, "proveedores": true}'),
    ('Supervisor',    'Acceso de lectura a todos los módulos', '{"all_read": true}')
ON CONFLICT (nombre) DO NOTHING;

-- Usuario administrador inicial
-- Contraseña: admin123 (hash bcrypt generado con passlib)
INSERT INTO usuarios (nombre, email, password_hash, role_id, activo) VALUES
    ('Administrador ERP',
     'admin@erp.local',
     '$2b$12$LJ3m4ys3GZ9RqG0g1jjOaeZTL0gECHxWBQ2C1.KURvYDfGNWo3yXq',
     (SELECT id FROM roles WHERE nombre = 'Administrador'),
     TRUE)
ON CONFLICT (email) DO NOTHING;
