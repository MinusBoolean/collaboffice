import WebSocket from 'ws';
import http from 'http';
import { URL } from 'url';

const wss = new WebSocket.Server({ noServer: true });

// 存储文档连接
const documentRooms = new Map<string, Set<WebSocket>>();
const documentStates = new Map<string, any>();

console.log('WebSocket server ready');

wss.on('connection', (ws: WebSocket, request: http.IncomingMessage) => {
  const url = new URL(request.url || '', `http://${request.headers.host}`);
  const documentId = url.pathname.split('/').pop();

  if (!documentId) {
    ws.close(1008, 'Document ID required');
    return;
  }

  console.log(`Client connected to document ${documentId}`);

  // 加入房间
  if (!documentRooms.has(documentId)) {
    documentRooms.set(documentId, new Set());
  }
  documentRooms.get(documentId)!.add(ws);

  // 发送当前文档状态
  if (documentStates.has(documentId)) {
    ws.send(JSON.stringify({
      type: 'init',
      state: documentStates.get(documentId),
    }));
  }

  ws.on('message', (data: Buffer) => {
    try {
      const message = JSON.parse(data.toString());
      console.log(`Received from ${documentId}:`, message.type);

      // 广播给同一文档的其他客户端
      documentRooms.get(documentId)?.forEach((client) => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(data);
        }
      });

      // 保存文档状态
      if (message.type === 'update') {
        documentStates.set(documentId, message.state);
      }
    } catch (error) {
      console.error('Error processing message:', error);
    }
  });

  ws.on('close', () => {
    console.log(`Client disconnected from document ${documentId}`);
    documentRooms.get(documentId)?.delete(ws);

    if (documentRooms.get(documentId)?.size === 0) {
      documentRooms.delete(documentId);
      console.log(`Document ${documentId} room closed`);
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

export const setupWebSocket = (server: http.Server) => {
  server.on('upgrade', (request, socket, head) => {
    const url = new URL(request.url || '', `http://${request.headers.host}`);
    
    if (url.pathname.startsWith('/ws/documents/')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });
};
