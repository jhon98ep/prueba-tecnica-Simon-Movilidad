package services

func EnmascararIDVehiculo(id string) string {
	if len(id) <= 8 {
		return "DEV-****"
	}
	prefijo := id[:4]
	sufijo := id[len(id)-4:]
	return "DEV-" + prefijo + "****" + sufijo
}
