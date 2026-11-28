package services

import (
	"testing"

	"vehiculos-api/internal/models"
)

func TestCalcularAutonomia(t *testing.T) {
	casos := []struct {
		nombre          string
		combustible     float64
		consumoPromedio float64
		esperado        float64
	}{
		{"consumo valido", 10, 2, 5},
		{"consumo cero", 10, 0, 0},
		{"autonomia critica", 0.5, 2, 0.25},
	}

	for _, caso := range casos {
		t.Run(caso.nombre, func(t *testing.T) {
			obtenido := CalcularAutonomia(caso.combustible, caso.consumoPromedio)
			if obtenido != caso.esperado {
				t.Errorf("esperado %v, obtenido %v", caso.esperado, obtenido)
			}
		})
	}
}

func TestEvaluarAlertaCombustible_Dispara(t *testing.T) {
	lectura := models.LecturaSensor{
		VehiculoID:      "DEV-1234-XC54",
		Combustible:     0.5,
		ConsumoPromedio: 1.0,
	}
	alerta := EvaluarAlertaCombustible(lectura)
	if alerta == nil {
		t.Fatal("se esperaba alerta")
	}
	if alerta.VehiculoID != lectura.VehiculoID {
		t.Errorf("ID incorrecto")
	}
}

func TestEvaluarAlertaCombustible_NoDispara(t *testing.T) {
	lectura := models.LecturaSensor{
		Combustible:     10,
		ConsumoPromedio: 1,
	}
	if alerta := EvaluarAlertaCombustible(lectura); alerta != nil {
		t.Errorf("no se esperaba alerta, obtenido %v", alerta)
	}
}

func TestEvaluarAlertaCombustible_ExactamenteUnaHora(t *testing.T) {
	lectura := models.LecturaSensor{
		Combustible:     1,
		ConsumoPromedio: 1,
	}
	if alerta := EvaluarAlertaCombustible(lectura); alerta != nil {
		t.Error("con exactamente 1 hora no debe disparar")
	}
}
