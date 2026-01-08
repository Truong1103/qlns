import { Plugin } from 'vite';
import { writeFileSync } from 'fs';
import { join } from 'path';

export function saveJsonPlugin(): Plugin {
  return {
    name: 'save-json-plugin',
    configureServer(server) {
      server.middlewares.use('/api/save-json', (req, res, next) => {
        if (req.method === 'POST') {
          let body = '';
          req.on('data', chunk => {
            body += chunk.toString();
          });
          req.on('end', () => {
            try {
              const data = JSON.parse(body);
              const jsonString = JSON.stringify(data, null, 2);
              const filePath = join(process.cwd(), 'public', 'data.json');
              writeFileSync(filePath, jsonString, 'utf-8');
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: true, message: 'Đã lưu vào data.json' }));
            } catch (error) {
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: false, error: String(error) }));
            }
          });
        } else {
          next();
        }
      });
    }
  };
}

