const express = require('express');
const dotenv = require('dotenv');
const { MongoClient } = require('mongodb');

dotenv.config();

const app = express();
app.use(express.json());

const mongoUri = process.env.MONGO_URI || 'mongodb://mongo:27017/crm_db';
let dbClient;

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'crm-backend' });
});

app.get('/health', (req, res) => res.json({ status: 'healthy' }));

async function start() {
  try {
    dbClient = new MongoClient(mongoUri);
    await dbClient.connect();
    console.log('Connected to MongoDB');
    app.listen(process.env.PORT || 8000, () => console.log('Server listening on port', process.env.PORT || 8000));
  } catch (err) {
    console.error('Failed to start', err);
    process.exit(1);
  }
}

start();

process.on('SIGINT', async () => {
  if (dbClient) await dbClient.close();
  process.exit(0);
});
