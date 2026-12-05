// =====================================================================
// Task Tracker - backend (Version 2.0)
// Node.js + Express + PostgreSQL.
// This one file does two jobs:
//   1. answers the task API requests
//   2. serves the built React files from client/dist
// =====================================================================

// Read variables from .env into process.env. This is for local
// development only; on Render we add the same variable in the dashboard.
require('dotenv').config();

const path = require('path');
const express = require('express');
const { Pool } = require('pg');

// ---------------------------------------------------------------------
// 1. Stop early if the database address is missing
// ---------------------------------------------------------------------
// A missing DATABASE_URL is a configuration problem, not a code problem.
// Print one clear line and exit with status 1, so the deployment log says
// exactly what is wrong instead of failing later with a confusing error.
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not defined');
  console.error('Set it in .env locally, or in the Render Environment tab.');
  process.exit(1);
}

// ---------------------------------------------------------------------
// 2. Create one connection pool for the whole app
// ---------------------------------------------------------------------
// Render's PostgreSQL requires SSL. Local PostgreSQL usually does not.
// SSL turns on when NODE_ENV=production, or when DATABASE_SSL=true.
// Do not assume Render sets NODE_ENV: open the Render Environment tab and
// check. If it is not there, add DATABASE_SSL=true yourself.
// DATABASE_SSL=false forces SSL off (some internal Render URLs need that).
const useSSL = process.env.DATABASE_SSL
  ? process.env.DATABASE_SSL === 'true'
  : process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // rejectUnauthorized:false means "encrypt the connection, but do not
  // require a local copy of Render's certificate". That is the usual
  // setting for a hosted database.
  ssl: useSSL ? { rejectUnauthorized: false } : false,
});

const app = express();

// Render gives the app a port through PORT. Locally we fall back to 3000.
const PORT = process.env.PORT || 3000;

// Let Express read JSON bodies, so req.body works in POST requests.
app.use(express.json());

const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
  : null;

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '');
  const isAllowedOrigin = corsOrigins ? corsOrigins.includes(origin) : isLocalOrigin;

  if (origin && isAllowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

// ---------------------------------------------------------------------
// 3. API routes
// ---------------------------------------------------------------------

const TASK_COLUMNS = 'id, title, completed, created_at, due_at';
const taskPaths = ['/api/tasks', '/tasks'];
const taskPathsWithId = ['/api/tasks/:id', '/tasks/:id'];

function serializeTask(row) {
  return {
    id: row.id,
    title: row.title,
    completed: Boolean(row.completed),
    done: Boolean(row.completed),
    created_at: row.created_at,
    due_at: row.due_at,
  };
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function parseTitle(value) {
  if (typeof value !== 'string') return null;
  const title = value.trim();
  return title.length > 0 && title.length <= 200 ? title : null;
}

function parseCompleted(body) {
  if (typeof body?.completed === 'boolean') return body.completed;
  if (typeof body?.done === 'boolean') return body.done;
  return null;
}

app.get(['/health', '/api/health'], async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Health check failed:', err.message);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

// GET /api/tasks - return every task, oldest first.
app.get(taskPaths, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${TASK_COLUMNS} FROM tasks ORDER BY id ASC`
    );
    res.json(result.rows.map(serializeTask));
  } catch (err) {
    // Log the real error for the developer, send a short message to the page.
    console.error('GET /api/tasks failed:', err.message);
    res.status(500).json({ error: 'Could not load tasks' });
  }
});

// POST /api/tasks - add one task. Body: { "title": "Buy milk", "dueAt": "2024-12-31T23:59:00Z" }
app.post(taskPaths, async (req, res) => {
  const title = parseTitle(req.body?.title);
  let dueAt = null;

  // Validate before touching the database.
  if (!title) {
    return res.status(400).json({ error: 'Title must be between 1 and 200 characters' });
  }

  if (req.body?.dueAt) {
    const parsed = new Date(req.body.dueAt);
    if (Number.isNaN(parsed.getTime())) {
      return res.status(400).json({ error: 'Due date must be a valid date' });
    }
    dueAt = parsed;
  }

  try {
    // $1 is filled by the value in the array below. This prevents SQL injection.
    // $2 is the due_at value (may be null).
    const result = await pool.query(
      `INSERT INTO tasks (title, due_at) VALUES ($1, $2) RETURNING ${TASK_COLUMNS}`,
      [title, dueAt]
    );
    res.status(201).json(serializeTask(result.rows[0]));
  } catch (err) {
    console.error('POST /api/tasks failed:', err.message);
    res.status(500).json({ error: 'Could not add task' });
  }
});

// PATCH /api/tasks/:id - set the completed status of one task.
app.patch(taskPathsWithId, async (req, res) => {
  const id = parseId(req.params.id);
  const completed = parseCompleted(req.body || {});

  if (!id) {
    return res.status(400).json({ error: 'Invalid task id' });
  }

  if (completed === null) {
    return res.status(400).json({ error: 'completed must be true or false' });
  }

  try {
    const result = await pool.query(
      `UPDATE tasks SET completed = $1 WHERE id = $2 RETURNING ${TASK_COLUMNS}`,
      [completed, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(serializeTask(result.rows[0]));
  } catch (err) {
    console.error('PATCH /api/tasks/:id failed:', err.message);
    res.status(500).json({ error: 'Could not update task' });
  }
});

// DELETE /api/tasks/:id - remove one task by id.
app.delete(taskPathsWithId, async (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'Invalid task id' });
  }

  try {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);

    // rowCount is 0 when no row matched, so the task does not exist.
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // 204 = success, nothing to send back.
    res.sendStatus(204);
  } catch (err) {
    console.error('DELETE /api/tasks/:id failed:', err.message);
    res.status(500).json({ error: 'Could not delete task' });
  }
});

// ---------------------------------------------------------------------
// 4. Serve the built React app
// ---------------------------------------------------------------------
// "npm run build" puts the static files in client/dist.
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));

// Any other URL returns index.html so React can show the page.
// Keep this route LAST, after all the API routes.
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) {
      res.status(404).send('Client build not found. Run "npm run build" first.');
    }
  });
});

// ---------------------------------------------------------------------
// 5. Prepare the database, then start the web server
// ---------------------------------------------------------------------
async function start() {
  try {
    // Create the table only if it does not exist yet. That is why a brand
    // new local database and a brand new Render database both just work.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    await pool.query(
      'ALTER TABLE tasks ADD COLUMN IF NOT EXISTS completed BOOLEAN NOT NULL DEFAULT FALSE'
    );

    await pool.query(
      'ALTER TABLE tasks ADD COLUMN IF NOT EXISTS due_at TIMESTAMPTZ'
    );

    const legacyDoneColumn = await pool.query(
      "SELECT 1 FROM information_schema.columns WHERE table_name = 'tasks' AND column_name = 'done'"
    );

    if (legacyDoneColumn.rowCount > 0) {
      await pool.query(
        'UPDATE tasks SET completed = done WHERE done IS DISTINCT FROM completed'
      );
    }

    console.log('Connected to PostgreSQL; table "tasks" is ready.');

    // PORT is the port Render tells us to use. Locally it is 3000.
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Task Tracker server listening on 0.0.0.0:${PORT}`);
    });
  } catch (err) {
    // A wrong DATABASE_URL or disabled SSL lands here.
    console.error('Could not connect to PostgreSQL:', err.message);
    process.exit(1);
  }
}

start();
