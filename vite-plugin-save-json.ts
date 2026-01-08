import { Plugin } from 'vite';
import { writeFileSync } from 'fs';
import { join } from 'path';

export function saveJsonPlugin(): Plugin {
  return {
    name: 'save-json-plugin',
    configureServer(server) {
      // Endpoint disabled: project now uses Supabase for persistence.
      server.middlewares.use('/api/save-json', (req, res, next) => {
        res.writeHead(501, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Saving to data.json is disabled. Use Supabase instead.' }));
      });
    }
  };
}

