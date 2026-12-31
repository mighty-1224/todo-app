import { Database } from "node:sqlite";

const dbPath = new URL("./todo.db", import.meta.url);
export const db = new Database(dbPath);

db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1))
    );
`);

