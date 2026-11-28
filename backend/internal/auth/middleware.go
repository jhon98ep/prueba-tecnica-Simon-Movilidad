package auth

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
	"vehiculos-api/internal/models"
)

type contextoClave string

const ClaveReclamos contextoClave = "reclamos"

func MiddlewareAutenticacion(claveSecreta string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			encabezado := r.Header.Get("Authorization")
			if encabezado == "" {
				responderError(w, http.StatusUnauthorized, "token no proporcionado")
				return
			}

			partes := strings.Split(encabezado, " ")
			if len(partes) != 2 || partes[0] != "Bearer" {
				responderError(w, http.StatusUnauthorized, "formato de token invalido")
				return
			}

			reclamos, err := ValidarTokenAcceso(claveSecreta, partes[1])
			if err != nil {
				responderError(w, http.StatusUnauthorized, err.Error())
				return
			}

			ctx := context.WithValue(r.Context(), ClaveReclamos, reclamos)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func MiddlewareSoloAdmin(siguiente http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		reclamos, ok := r.Context().Value(ClaveReclamos).(*Reclamos)
		if !ok || reclamos.Rol != models.RolAdmin {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusForbidden)
			json.NewEncoder(w).Encode(map[string]string{"error": "acceso denegado"})
			return
		}
		siguiente.ServeHTTP(w, r)
	})
}

func responderError(w http.ResponseWriter, codigo int, mensaje string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(codigo)
	json.NewEncoder(w).Encode(map[string]string{"error": mensaje})
}
