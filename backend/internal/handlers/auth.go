package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"vehiculos-api/internal/auth"
	"vehiculos-api/internal/models"

	"golang.org/x/crypto/bcrypt"
)

type ManejadorAuth struct {
	BD           *sql.DB
	ClaveSecreta string
}

func (m *ManejadorAuth) Registrar(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		responderJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "metodo no permitido"})
		return
	}

	var entrada models.CredencialesRegistro
	if err := json.NewDecoder(r.Body).Decode(&entrada); err != nil {
		responderJSON(w, http.StatusBadRequest, map[string]string{"error": "cuerpo invalido"})
		return
	}

	if entrada.Correo == "" || len(entrada.Contrasena) < 6 {
		responderJSON(w, http.StatusBadRequest, map[string]string{"error": "datos invalidos"})
		return
	}

	rol := entrada.Rol
	if rol != models.RolAdmin {
		rol = models.RolOperador
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(entrada.Contrasena), bcrypt.DefaultCost)
	if err != nil {
		responderJSON(w, http.StatusInternalServerError, map[string]string{"error": "error interno"})
		return
	}

	var id int64
	err = m.BD.QueryRow(
		"INSERT INTO usuarios (correo, contrasena, rol) VALUES ($1, $2, $3) RETURNING id",
		entrada.Correo, string(hash), rol,
	).Scan(&id)

	if err != nil {
		responderJSON(w, http.StatusConflict, map[string]string{"error": "correo ya registrado"})
		return
	}

	token, err := auth.GenerarTokenAcceso(m.ClaveSecreta, id, entrada.Correo, rol)
	if err != nil {
		responderJSON(w, http.StatusInternalServerError, map[string]string{"error": "error generando token"})
		return
	}

	responderJSON(w, http.StatusCreated, models.RespuestaAuth{Token: token, Rol: rol})
}

func (m *ManejadorAuth) Login(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		responderJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "metodo no permitido"})
		return
	}

	var credenciales models.CredencialesLogin
	if err := json.NewDecoder(r.Body).Decode(&credenciales); err != nil {
		responderJSON(w, http.StatusBadRequest, map[string]string{"error": "cuerpo invalido"})
		return
	}

	var id int64
	var hashAlmacenado string
	var rol string
	err := m.BD.QueryRow(
		"SELECT id, contrasena, rol FROM usuarios WHERE correo = $1",
		credenciales.Correo,
	).Scan(&id, &hashAlmacenado, &rol)

	if err == sql.ErrNoRows {
		responderJSON(w, http.StatusUnauthorized, map[string]string{"error": "credenciales invalidas"})
		return
	}
	if err != nil {
		responderJSON(w, http.StatusInternalServerError, map[string]string{"error": "error interno"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(hashAlmacenado), []byte(credenciales.Contrasena)); err != nil {
		responderJSON(w, http.StatusUnauthorized, map[string]string{"error": "credenciales invalidas"})
		return
	}

	token, err := auth.GenerarTokenAcceso(m.ClaveSecreta, id, credenciales.Correo, rol)
	if err != nil {
		responderJSON(w, http.StatusInternalServerError, map[string]string{"error": "error generando token"})
		return
	}

	responderJSON(w, http.StatusOK, models.RespuestaAuth{Token: token, Rol: rol})
}

func responderJSON(w http.ResponseWriter, codigo int, datos interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(codigo)
	json.NewEncoder(w).Encode(datos)
}
