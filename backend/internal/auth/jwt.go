package auth

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"strings"
	"time"
)

type Reclamos struct {
	IDUsuario int64  `json:"sub"`
	Correo    string `json:"correo"`
	Rol       string `json:"rol"`
	EmitidoEn int64  `json:"iat"`
	Expira    int64  `json:"exp"`
}

var (
	ErrorTokenInvalido = errors.New("token invalido")
	ErrorTokenExpirado = errors.New("token expirado")
)

func generarToken(clave string, reclamos Reclamos) (string, error) {
	cabecera := map[string]string{"alg": "HS256", "typ": "JWT"}

	cabeceraJSON, err := json.Marshal(cabecera)
	if err != nil {
		return "", err
	}

	reclamosJSON, err := json.Marshal(reclamos)
	if err != nil {
		return "", err
	}

	cabeceraB64 := base64.RawURLEncoding.EncodeToString(cabeceraJSON)
	reclamosB64 := base64.RawURLEncoding.EncodeToString(reclamosJSON)

	mensaje := cabeceraB64 + "." + reclamosB64

	firma := firmarHMAC(mensaje, clave)

	return mensaje + "." + firma, nil
}

func firmarHMAC(mensaje, clave string) string {
	mac := hmac.New(sha256.New, []byte(clave))
	mac.Write([]byte(mensaje))
	return base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

func validarToken(clave, token string) (*Reclamos, error) {
	partes := strings.Split(token, ".")
	if len(partes) != 3 {
		return nil, ErrorTokenInvalido
	}

	mensaje := partes[0] + "." + partes[1]
	firmaEsperada := firmarHMAC(mensaje, clave)

	if !hmac.Equal([]byte(firmaEsperada), []byte(partes[2])) {
		return nil, ErrorTokenInvalido
	}

	reclamosJSON, err := base64.RawURLEncoding.DecodeString(partes[1])
	if err != nil {
		return nil, ErrorTokenInvalido
	}

	var reclamos Reclamos
	if err := json.Unmarshal(reclamosJSON, &reclamos); err != nil {
		return nil, ErrorTokenInvalido
	}

	if time.Now().Unix() > reclamos.Expira {
		return nil, ErrorTokenExpirado
	}

	return &reclamos, nil
}

func GenerarTokenAcceso(clave string, idUsuario int64, correo, rol string) (string, error) {
	ahora := time.Now()
	reclamos := Reclamos{
		IDUsuario: idUsuario,
		Correo:    correo,
		Rol:       rol,
		EmitidoEn: ahora.Unix(),
		Expira:    ahora.Add(24 * time.Hour).Unix(),
	}
	return generarToken(clave, reclamos)
}

func ValidarTokenAcceso(clave, token string) (*Reclamos, error) {
	return validarToken(clave, token)
}
