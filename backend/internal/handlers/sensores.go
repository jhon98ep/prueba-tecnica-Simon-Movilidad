package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"vehiculos-api/internal/auth"
	"vehiculos-api/internal/models"
	"vehiculos-api/internal/services"
	"vehiculos-api/internal/websocket"
)

type ManejadorSensores struct {
	BD  *sql.DB
	Hub *websocket.Hub
}

func (m *ManejadorSensores) Ingestar(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		responderJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "metodo no permitido"})
		return
	}

	var lectura models.LecturaSensor
	if err := json.NewDecoder(r.Body).Decode(&lectura); err != nil {
		responderJSON(w, http.StatusBadRequest, map[string]string{"error": "cuerpo invalido"})
		return
	}

	if lectura.VehiculoID == "" {
		responderJSON(w, http.StatusBadRequest, map[string]string{"error": "vehiculoId requerido"})
		return
	}

	err := m.BD.QueryRow(
		`INSERT INTO sensores (vehiculo_id, latitud, longitud, velocidad, combustible, temperatura, consumo_promedio)
		 VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, creado_en`,
		lectura.VehiculoID, lectura.Latitud, lectura.Longitud, lectura.Velocidad,
		lectura.Combustible, lectura.Temperatura, lectura.ConsumoPromedio,
	).Scan(&lectura.ID, &lectura.CreadoEn)

	if err != nil {
		responderJSON(w, http.StatusInternalServerError, map[string]string{"error": "error guardando lectura"})
		return
	}

	m.Hub.Difundir(models.EventoWebSocket{
		Tipo:    "nueva_lectura",
		Payload: lectura,
	})

	if alerta := services.EvaluarAlertaCombustible(lectura); alerta != nil {
		m.Hub.Difundir(models.EventoWebSocket{
			Tipo:    "alerta_combustible",
			Payload: alerta,
		})
	}

	responderJSON(w, http.StatusCreated, lectura)
}

func (m *ManejadorSensores) Listar(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		responderJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "metodo no permitido"})
		return
	}

	reclamos, ok := r.Context().Value(auth.ClaveReclamos).(*auth.Reclamos)
	if !ok {
		responderJSON(w, http.StatusUnauthorized, map[string]string{"error": "no autenticado"})
		return
	}
	esAdmin := reclamos.Rol == models.RolAdmin

	vehiculoID := r.URL.Query().Get("vehiculoId")

	consulta := `SELECT id, vehiculo_id, latitud, longitud, velocidad, combustible, temperatura, consumo_promedio, creado_en
	             FROM sensores`
	var args []interface{}

	if vehiculoID != "" {
		consulta += " WHERE vehiculo_id = $1 ORDER BY creado_en DESC LIMIT 100"
		args = append(args, vehiculoID)
	} else {
		consulta += " ORDER BY creado_en DESC LIMIT 100"
	}

	filas, err := m.BD.Query(consulta, args...)
	if err != nil {
		responderJSON(w, http.StatusInternalServerError, map[string]string{"error": "error consultando"})
		return
	}
	defer filas.Close()

	lecturas := make([]models.LecturaSensor, 0)
	for filas.Next() {
		var l models.LecturaSensor
		if err := filas.Scan(&l.ID, &l.VehiculoID, &l.Latitud, &l.Longitud,
			&l.Velocidad, &l.Combustible, &l.Temperatura, &l.ConsumoPromedio, &l.CreadoEn); err != nil {
			continue
		}
		if !esAdmin {
			l.VehiculoID = services.EnmascararIDVehiculo(l.VehiculoID)
		}
		lecturas = append(lecturas, l)
	}

	responderJSON(w, http.StatusOK, lecturas)
}
