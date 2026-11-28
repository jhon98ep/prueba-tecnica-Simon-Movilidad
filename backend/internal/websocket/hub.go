package websocket

import (
	"encoding/json"
	"net/http"
	"sync"

	"github.com/gorilla/websocket"
)

type Cliente struct {
	conexion  *websocket.Conn
	escritura sync.Mutex
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

func ManejarConexion(h *Hub, w http.ResponseWriter, r *http.Request) {
	conexion, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		return
	}

	cliente := h.Registrar(conexion)
	defer h.Eliminar(cliente)

	for {
		if _, _, err := conexion.ReadMessage(); err != nil {
			return
		}
	}
}

func (c *Cliente) enviar(mensaje interface{}) error {
	c.escritura.Lock()
	defer c.escritura.Unlock()
	return c.conexion.WriteJSON(mensaje)
}

type Hub struct {
	clientes map[*Cliente]bool
	bloqueo  sync.RWMutex
}

func NuevoHub() *Hub {
	return &Hub{clientes: make(map[*Cliente]bool)}
}

func (h *Hub) Registrar(conexion *websocket.Conn) *Cliente {
	cliente := &Cliente{conexion: conexion}
	h.bloqueo.Lock()
	h.clientes[cliente] = true
	h.bloqueo.Unlock()
	return cliente
}

func (h *Hub) Eliminar(cliente *Cliente) {
	h.bloqueo.Lock()
	delete(h.clientes, cliente)
	h.bloqueo.Unlock()
	cliente.conexion.Close()
}

func (h *Hub) Difundir(evento interface{}) {
	datos, err := json.Marshal(evento)
	if err != nil {
		return
	}

	h.bloqueo.RLock()
	clientes := make([]*Cliente, 0, len(h.clientes))
	for c := range h.clientes {
		clientes = append(clientes, c)
	}
	h.bloqueo.RUnlock()

	for _, c := range clientes {
		c.escritura.Lock()
		if err := c.conexion.WriteMessage(websocket.TextMessage, datos); err != nil {
			c.escritura.Unlock()
			h.Eliminar(c)
			continue
		}
		c.escritura.Unlock()
	}
}
