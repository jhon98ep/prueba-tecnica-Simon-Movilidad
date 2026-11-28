package database

import (
	"database/sql"

	_ "github.com/lib/pq"
)

func Conectar(cadena string) (*sql.DB, error) {
	bd, err := sql.Open("postgres", cadena)
	if err != nil {
		return nil, err
	}

	if err := bd.Ping(); err != nil {
		return nil, err
	}

	if err := crearTablas(bd); err != nil {
		return nil, err
	}

	return bd, nil
}

func crearTablas(bd *sql.DB) error {
	esquema := `
	CREATE TABLE IF NOT EXISTS usuarios (
		id SERIAL PRIMARY KEY,
		correo VARCHAR(255) UNIQUE NOT NULL,
		contrasena VARCHAR(255) NOT NULL,
		rol VARCHAR(20) NOT NULL DEFAULT 'operador',
		creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS sensores (
		id SERIAL PRIMARY KEY,
		vehiculo_id VARCHAR(100) NOT NULL,
		latitud DOUBLE PRECISION NOT NULL,
		longitud DOUBLE PRECISION NOT NULL,
		velocidad DOUBLE PRECISION NOT NULL DEFAULT 0,
		combustible DOUBLE PRECISION NOT NULL,
		temperatura DOUBLE PRECISION NOT NULL,
		consumo_promedio DOUBLE PRECISION NOT NULL,
		creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_sensores_vehiculo ON sensores(vehiculo_id, creado_en DESC);
	`

	_, err := bd.Exec(esquema)
	return err
}
