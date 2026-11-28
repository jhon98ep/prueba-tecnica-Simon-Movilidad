package config

import (
	"os"

	"github.com/joho/godotenv"
)

type Configuracion struct {
	PuertoServidor string
	CadenaBD       string
	ClaveSecreta   string
}

func CargarConfiguracion() *Configuracion {
	_ = godotenv.Load()

	return &Configuracion{
		PuertoServidor: obtenerVariable("PUERTO_SERVIDOR", ":8080"),
		CadenaBD:       obtenerVariable("CADENA_BD", "postgres://postgres:postgres@localhost:5432/vehiculos?sslmode=disable"),
		ClaveSecreta:   obtenerVariable("CLAVE_SECRETA", "f0aa6673a49c38e6f526219b5204228f"),
	}
}

func obtenerVariable(clave, defecto string) string {
	if valor := os.Getenv(clave); valor != "" {
		return valor
	}
	return defecto
}
