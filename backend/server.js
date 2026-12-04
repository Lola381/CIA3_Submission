const express = require('express');
const client = require('prom-client');
const path = require('path');
const fs = require('fs');
const app = express();
const register = new client.Registry();
client.collectDefaultMetrics({ register });
const requests = new client.Counter({ name: 'http_requests_total', help: 'HTTP requests', labelNames: ['method', 'route', 'status'] });
register.registerMetric(requests);
app.use((req, res, next) => { res.on('finish', () => { if (req.path !== '/metrics') requests.inc({ method: req.method, route: req.route?.path || req.path, status: String(res.statusCode) }); }); next(); });
const pokemon = [
 {id:25,name:'Pikachu',type:'Electric',image:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png'},
 {id:1,name:'Bulbasaur',type:'Grass',image:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png'},
 {id:4,name:'Charmander',type:'Fire',image:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png'},
 {id:7,name:'Squirtle',type:'Water',image:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png'},
 {id:39,name:'Jigglypuff',type:'Normal',image:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/39.png'},
 {id:63,name:'Abra',type:'Psychic',image:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/63.png'}
];
app.get('/api/pokemon', (_req,res) => res.json(pokemon));
app.get('/api/battle', (req,res) => { const ids = (req.query.team || '').split(',').map(Number).filter(Boolean); const team = pokemon.filter(p => ids.includes(p.id)); const choices = pokemon.filter(p => !ids.includes(p.id)); res.json({team,opponent:choices[Math.floor(Math.random()*choices.length)] || pokemon[0]}); });
app.get('/health', (_req,res) => res.json({status:'ok'}));
app.get('/metrics', async (_req,res) => { res.set('Content-Type',register.contentType); res.end(await register.metrics()); });
const buildPublicDir = path.resolve(__dirname, '../frontend/dist');
const containerPublicDir = path.resolve(__dirname, 'public');
const publicDir = process.env.PUBLIC_DIR || (fs.existsSync(containerPublicDir) ? containerPublicDir : buildPublicDir);
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('*', (_req,res) => res.sendFile(path.join(publicDir,'index.html')));
} else {
  app.get('/', (_req,res) => res.status(503).send('PokéPal frontend is not built yet. Run: npm run build --prefix frontend'));
}
const port = process.env.PORT || 5000;
app.listen(port,'0.0.0.0',() => console.log(`PokéPal listening on ${port}`));


