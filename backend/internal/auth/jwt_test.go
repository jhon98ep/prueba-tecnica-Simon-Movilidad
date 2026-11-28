package auth

import (
	"testing"
	"time"
)

func TestGenerarYValidarToken(t *testing.T) {
	clave := "clave-prueba"
	token, err := GenerarTokenAcceso(clave, 1, "test@correo.com", "admin")
	if err != nil {
		t.Fatalf("error generando: %v", err)
	}

	reclamos, err := ValidarTokenAcceso(clave, token)
	if err != nil {
		t.Fatalf("error validando: %v", err)
	}

	if reclamos.IDUsuario != 1 {
		t.Errorf("id incorrecto: %v", reclamos.IDUsuario)
	}
	if reclamos.Rol != "admin" {
		t.Errorf("rol incorrecto: %v", reclamos.Rol)
	}
}

func TestTokenConFirmaInvalida(t *testing.T) {
	token, _ := GenerarTokenAcceso("clave-a", 1, "a@a.com", "operador")
	if _, err := ValidarTokenAcceso("clave-b", token); err == nil {
		t.Error("deberia fallar con clave distinta")
	}
}

func TestTokenExpirado(t *testing.T) {
	clave := "test"
	reclamos := Reclamos{
		IDUsuario: 1,
		Correo:    "a@a.com",
		Rol:       "operador",
		EmitidoEn: time.Now().Add(-2 * time.Hour).Unix(),
		Expira:    time.Now().Add(-1 * time.Hour).Unix(),
	}
	token, _ := generarToken(clave, reclamos)
	if _, err := ValidarTokenAcceso(clave, token); err == nil {
		t.Error("deberia fallar por expiracion")
	}
}
