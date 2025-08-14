import { WebSocketMessage } from '@/types'

interface GlobalWebSocketServer {
  broadcastToProject(projectId: string, message: WebSocketMessage): void
  broadcastToAll(message: WebSocketMessage): void
}

declare global {
  var wsServer: GlobalWebSocketServer | undefined
}

export const wsServer = {
  broadcastToProject: (projectId: string, message: WebSocketMessage) => {
    if (global.wsServer) {
      global.wsServer.broadcastToProject(projectId, message)
    }
  },
  broadcastToAll: (message: WebSocketMessage) => {
    if (global.wsServer) {
      global.wsServer.broadcastToAll(message)
    }
  }
}
