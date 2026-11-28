package services

import "testing"

func TestEnmascararIDVehiculo(t *testing.T) {
	resultado := EnmascararIDVehiculo("ABC-1234-XC54")
	if resultado != "DEV-ABC-****XC54" {
		t.Errorf("formato inesperado: %v", resultado)
	}
}
