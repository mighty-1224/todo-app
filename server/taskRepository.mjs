import { db } from "./database.mjs"

function toTask (row) {
    return {
        id: row.id,
        text: row.text,
        completed: row.completed === 1
    }
}

export function getAllTasks () {
    const rows = db.prepare("SELECT * FROM tasks").all();
    return rows.map(toTask);
}

export function createTask(text) {
    const result = db.prepare("INSERT INTO tasks (text) VALUES (?)").run(text);
    const taskId = result.lastInsertRowid;
    const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(taskId);
    return toTask(row);
}

export function deleteTask(taskId) {
    const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(taskId);
    return result.changes === 1;
}

export function updateTask(taskData, taskId) {
    const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(taskId);

    if (row === undefined) {
        return undefined;
    }
    const hasText = Object.hasOwn(taskData, "text");
    const hasCompleted = Object.hasOwn(taskData, "completed");
    const updatedText = hasText ? taskData.text.trim() : row.text;
    const updatedCompleted = hasCompleted ? Number(taskData.completed): row.completed;
    db.prepare("UPDATE tasks SET text = ?, completed = ? WHERE id = ?").run(updatedText, updatedCompleted, taskId);
    const updatedRow = db.prepare("SELECT * FROM tasks where id = ?").get(taskId);
    return toTask(updatedRow);
}