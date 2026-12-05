-- Las cuentas quedan NO_ACTIVO hasta que el usuario verifica su email.
ALTER TABLE USUARIO
  MODIFY COLUMN estado ENUM('ACTIVO', 'NO_ACTIVO', 'SUSPENDIDO') NOT NULL DEFAULT 'NO_ACTIVO';

-- Cuentas existentes que todavía no verificaron su email.
UPDATE USUARIO
  SET estado = 'NO_ACTIVO'
  WHERE email_verificado = FALSE AND estado = 'ACTIVO';
