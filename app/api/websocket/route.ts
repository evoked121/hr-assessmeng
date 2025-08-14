import { NextRequest } from 'next/server'
import { wsServer } from '@/lib/websocket-server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  
  if (searchParams.get('upgrade') === 'websocket') {
    return new Response('WebSocket upgrade required', {
      status: 426,
      headers: {
        'Upgrade': 'websocket',
        'Connection': 'Upgrade',
      },
    })
  }

  return new Response('WebSocket endpoint', { status: 200 })
}
