const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const { WebSocketServer } = require('ws')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = 3000

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

class TaskManagementWebSocketServer {
  constructor() {
    this.clients = new Map()
    this.projectSubscriptions = new Map()
  }

  initialize(server) {
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws'
    })

    this.wss.on('connection', (ws, req) => {
      const clientId = this.generateClientId()
      this.clients.set(clientId, ws)

      console.log(`Client ${clientId} connected`)

      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString())
          this.handleMessage(clientId, message)
        } catch (error) {
          console.error('Invalid message format:', error)
        }
      })

      ws.on('close', () => {
        console.log(`Client ${clientId} disconnected`)
        this.clients.delete(clientId)
        this.removeClientFromAllSubscriptions(clientId)
      })

      ws.on('error', (error) => {
        console.error(`WebSocket error for client ${clientId}:`, error)
      })
    })
  }

  generateClientId() {
    return Math.random().toString(36).substring(2) + Date.now().toString(36)
  }

  handleMessage(clientId, message) {
    switch (message.type) {
      case 'subscribe_project':
        this.subscribeToProject(clientId, message.projectId)
        break
      case 'unsubscribe_project':
        this.unsubscribeFromProject(clientId, message.projectId)
        break
      default:
        console.log('Unknown message type:', message.type)
    }
  }

  subscribeToProject(clientId, projectId) {
    if (!this.projectSubscriptions.has(projectId)) {
      this.projectSubscriptions.set(projectId, new Set())
    }
    this.projectSubscriptions.get(projectId).add(clientId)
    console.log(`Client ${clientId} subscribed to project ${projectId}`)
  }

  unsubscribeFromProject(clientId, projectId) {
    const subscribers = this.projectSubscriptions.get(projectId)
    if (subscribers) {
      subscribers.delete(clientId)
      if (subscribers.size === 0) {
        this.projectSubscriptions.delete(projectId)
      }
    }
  }

  removeClientFromAllSubscriptions(clientId) {
    for (const [projectId, subscribers] of this.projectSubscriptions.entries()) {
      subscribers.delete(clientId)
      if (subscribers.size === 0) {
        this.projectSubscriptions.delete(projectId)
      }
    }
  }

  broadcastToProject(projectId, message) {
    const subscribers = this.projectSubscriptions.get(projectId)
    if (!subscribers) return

    const messageString = JSON.stringify(message)
    
    for (const clientId of subscribers) {
      const client = this.clients.get(clientId)
      if (client && client.readyState === 1) { // WebSocket.OPEN
        client.send(messageString)
      }
    }
  }

  broadcastToAll(message) {
    const messageString = JSON.stringify(message)
    
    for (const [clientId, client] of this.clients) {
      if (client.readyState === 1) { // WebSocket.OPEN
        client.send(messageString)
      }
    }
  }
}

const wsServer = new TaskManagementWebSocketServer()

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  wsServer.initialize(server)

  // Make wsServer available globally for API routes
  global.wsServer = wsServer

  server.listen(port, (err) => {
    if (err) throw err
    console.log(`> Ready on http://${hostname}:${port}`)
  })
})
