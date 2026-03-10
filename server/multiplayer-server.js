import { WebSocketServer } from 'ws'

const PORT = Number(process.env.PORT || 2567)
const TICK_MS = 50

const wss = new WebSocketServer({ port: PORT })
const clients = new Map()

function randomId() {
  return Math.random().toString(36).slice(2, 10)
}

function safeSend(ws, payload) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload))
  }
}

function broadcast(payload, exceptId = null) {
  for (const [id, client] of clients) {
    if (id === exceptId) continue
    safeSend(client.ws, payload)
  }
}

wss.on('connection', (ws) => {
  const id = randomId()
  clients.set(id, {
    ws,
    state: {
      x: 0,
      y: 1.7,
      z: 8,
      yaw: 0,
      weapon: 'pistol',
    },
  })

  const players = []
  for (const [playerId, client] of clients) {
    if (playerId === id) continue
    players.push({ id: playerId, ...client.state })
  }

  safeSend(ws, {
    type: 'welcome',
    id,
    players,
  })

  broadcast({
    type: 'player_joined',
    player: { id, ...clients.get(id).state },
  }, id)

  ws.on('message', (raw) => {
    let message
    try {
      message = JSON.parse(raw.toString())
    } catch {
      return
    }

    if (message.type !== 'state') return
    const client = clients.get(id)
    if (!client) return

    client.state = {
      x: Number(message.x) || 0,
      y: Number(message.y) || 1.7,
      z: Number(message.z) || 0,
      yaw: Number(message.yaw) || 0,
      weapon: typeof message.weapon === 'string' ? message.weapon : 'pistol',
    }
  })

  ws.on('close', () => {
    clients.delete(id)
    broadcast({ type: 'player_left', id })
  })
})

setInterval(() => {
  const snapshot = []
  for (const [id, client] of clients) {
    snapshot.push({ id, ...client.state })
  }
  broadcast({ type: 'state', players: snapshot })
}, TICK_MS)

console.log(`Multiplayer server listening on ws://localhost:${PORT}`)
