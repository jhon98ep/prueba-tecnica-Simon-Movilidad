package main

import (
	"log"
	"net/http"

	"vehiculos-api/internal/auth"
	"vehiculos-api/internal/config"
	"vehiculos-api/internal/database"
	"vehiculos-api/internal/handlers"
	"vehiculos-api/internal/websocket"
)

func main() {
	cfg := config.CargarConfiguracion()

	bd, err := database.Conectar(cfg.CadenaBD)
	if err != nil {
		log.Fatalf("error conectando a base de datos: %v", err)
	}
	defer bd.Close()

	hub := websocket.NuevoHub()
	manejadorAuth := &handlers.ManejadorAuth{BD: bd, ClaveSecreta: cfg.ClaveSecreta}
	manejadorSensores := &handlers.ManejadorSensores{BD: bd, Hub: hub}

	mux := http.NewServeMux()
	mux.HandleFunc("/auth/registro", manejadorAuth.Registrar)
	mux.HandleFunc("/auth/login", manejadorAuth.Login)

	protegido := auth.MiddlewareAutenticacion(cfg.ClaveSecreta)

	mux.Handle("/sensores", protegido(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost {
			manejadorSensores.Ingestar(w, r)
			return
		}
		manejadorSensores.Listar(w, r)
	})))

	mux.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		websocket.ManejarConexion(hub, w, r)
	})

	log.Printf("servidor escuchando en %s", cfg.PuertoServidor)
	if err := http.ListenAndServe(cfg.PuertoServidor, cors(mux)); err != nil {
		log.Fatal(err)
	}
}

func cors(siguiente http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		siguiente.ServeHTTP(w, r)
	})
}
