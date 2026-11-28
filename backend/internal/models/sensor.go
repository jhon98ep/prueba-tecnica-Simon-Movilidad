package models

import "time"

type LecturaSensor struct {
	ID              int64     `json:"id,omitempty"`
	VehiculoID      string    `json:"vehiculoId"`
	Latitud         float64   `json:"latitud"`
	Longitud        float64   `json:"longitud"`
	Velocidad       float64   `json:"velocidad"`
	Combustible     float64   `json:"combustible"`
	Temperatura     float64   `json:"temperatura"`
	ConsumoPromedio float64   `json:"consumoPromedio"`
	CreadoEn        time.Time `json:"creadoEn,omitempty"`
}

type AlertaCombustible struct {
	VehiculoID       string  `json:"vehiculoId"`
	NivelCombustible float64 `json:"nivelCombustible"`
	HorasAutonomia   float64 `json:"horasAutonomia"`
	Mensaje          string  `json:"mensaje"`
}

type EventoWebSocket struct {
	Tipo    string      `json:"tipo"`
	Payload interface{} `json:"payload"`
}
