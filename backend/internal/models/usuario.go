package models

const (
	RolAdmin    = "admin"
	RolOperador = "operador"
)

type Usuario struct {
	ID         int64  `json:"id"`
	Correo     string `json:"correo"`
	Contrasena string `json:"-"`
	Rol        string `json:"rol"`
}

type CredencialesLogin struct {
	Correo     string `json:"correo"`
	Contrasena string `json:"contrasena"`
}

type CredencialesRegistro struct {
	Correo     string `json:"correo"`
	Contrasena string `json:"contrasena"`
	Rol        string `json:"rol"`
}

type RespuestaAuth struct {
	Token string `json:"token"`
	Rol   string `json:"rol"`
}
