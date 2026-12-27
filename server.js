// Servidor LAN: entrega el juego y reenvía los mensajes entre jugadores
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { WebSocketServer, WebSocket } = require('ws');
const PORT = process.env.PORT || 8080;
const ip = Object.values(os.networkInterfaces()).flat()
  .find(i => i && i.family === 'IPv4' && !i.internal)?.address || 'localhost';
const server = http.createServer((req, res) => {
  if (req.url.split('?')[0] !== '/') { res.writeHead(404); return res.end(); }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
    .replaceAll('__LAN_IP__', `${ip}:${PORT}`);
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});
const wss = new WebSocketServer({ server, path: '/ws' });
wss.on('connection', ws => {
  ws.on('error', () => {});
  ws.on('message', data => {
    for (const c of wss.clients)
      if (c !== ws && c.readyState === WebSocket.OPEN) c.send(data.toString());
  });
});
server.listen(PORT, () => console.log(`Host: http://localhost:${PORT}\nAmigos: http://${ip}:${PORT}`));
