package websocket

import (
	"encoding/json"
	"sync"

	"github.com/gorilla/websocket"
)

type Cliente struct {
	conexion  *websocket.Conn
	escritura sync.Mutex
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
