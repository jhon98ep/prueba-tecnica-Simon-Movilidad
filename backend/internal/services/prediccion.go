package services

import "vehiculos-api/internal/models"

const UmbralHorasAutonomia = 1.0

func CalcularAutonomia(combustible, consumoPromedio float64) float64 {
	if consumoPromedio <= 0 {
		return 0
	}
	return combustible / consumoPromedio
}

func EvaluarAlertaCombustible(lectura models.LecturaSensor) *models.AlertaCombustible {
	horas := CalcularAutonomia(lectura.Combustible, lectura.ConsumoPromedio)
	if horas < UmbralHorasAutonomia {
		return &models.AlertaCombustible{
			VehiculoID:       lectura.VehiculoID,
			NivelCombustible: lectura.Combustible,
			HorasAutonomia:   horas,
			Mensaje:          "El nivel de combustible es critico, menos de 1 hora de autonomia",
		}
	}
	return nil
}
