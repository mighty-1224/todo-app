import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { db } from "./database.mjs"

async function sendFile(response, filePath, contentType) {
    try {
        const content = await readFile(filePath, "utf-8");
        response.statusCode = 200;
        response.setHeader("Content-Type", contentType);
        response.end(content);
    } catch (error) {
        console.error(error);
        response.statusCode = 500;
        response.setHeader("Content-type", "text/plain; charset=utf-8");
        response.end("ファイルの読み込みに失敗しました");
    }
}

function sendJson(response, statusCode, data) {
    response.statusCode = statusCode;
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.end(JSON.stringify(data));
    return;
}

async function readJsonBody(request, response) {
    let body = "";
    request.setEncoding("utf8");
    for await (const chunk of request) {
        body += chunk;
    }
    try {
        return JSON.parse(body);
    } catch (error) {
        console.error(error);
        sendJson(response, 400, { message: "JSONの形式が正しくありません" });
        return undefined;
    }
}

function getTaskId(request, response) {
    const parts = request.url.split("/");
    const taskId = Number(parts[3]);
    if (parts.length !== 4 || Number.isSafeInteger(taskId) === false || taskId < 1) {
        sendJson(response, 400, { message: "タスクIDが正しくありません" });
        return undefined;
    }
    return taskId;
}

function toTask (row) {
    return {
        id: row.id,
        text: row.text,
        completed: row.completed === 1
    }
}

const server = createServer(async function (request, response) {
    console.log("要求を受信しました：", request.method, request.url);

    if (request.method === "GET" && request.url === "/") {
        await sendFile(response, "./server/public/index.html", "text/html; charset=utf-8");
        return;
    }

    if (request.method === "GET" && request.url === "/script.js") {
        await sendFile(response, "./server/public/script.js", "text/javascript; charset=utf-8");
        return;
    }

    if (request.method === "GET" && request.url === "/style.css") {
        await sendFile(response, "./server/public/style.css", "text/css; charset=utf-8");
        return;
    }


    if (request.method === "GET" && request.url === "/api/tasks") {
        const rows = db.prepare("SELECT * FROM tasks").all();
        const taskList = rows.map(toTask);
        sendJson(response, 200, taskList);
        return;
    }

    if (request.method === "POST" && request.url === "/api/tasks") {
        const taskData = await readJsonBody(request, response);
        if (taskData === undefined) {
            return;
        }

        if (taskData === null || typeof taskData.text !== "string" || taskData.text.trim() === "") {
            sendJson(response, 400, { message: "タスク名を正しく入力してください" });
            return;
        }
        const result = db.prepare("INSERT INTO tasks (text) VALUES (?)").run(taskData.text.trim());
        const taskId = result.lastInsertRowid;
        const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(taskId);
        const task = toTask(row);
        sendJson(response, 201, task);
        return;
    }

    if (request.method === "DELETE" && request.url.startsWith("/api/tasks/")) {
        const taskId = getTaskId(request, response);
        if (taskId === undefined) {
            return;
        }
        const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(taskId);
        if (result.changes === 0) {
            sendJson(response, 404, {message: "タスクが見つかりません"});
            return;
        }
        response.statusCode = 204;
        response.end();
        return;
    }

    if (request.method === "PATCH" && request.url.startsWith("/api/tasks/")) {
        const taskId = getTaskId(request, response);
        if (taskId === undefined) {
            return;
        }
        const taskData = await readJsonBody(request, response);
        if (taskData === undefined) {
            return;
        }
        if (taskData === null) {
            sendJson(response, 400, { message: "正しく指定してください" });
            return;
        }
        const hasText = Object.hasOwn(taskData, "text");
        const hasCompleted = Object.hasOwn(taskData, "completed");
        if (!hasText && !hasCompleted) {
            sendJson(response, 400, { message: "更新内容を指定してください" });
            return;
        }
        if (hasCompleted && typeof taskData.completed !== "boolean") {
            sendJson(response, 400, { message: "完了状態を正しく指定してください" });
            return;
        }
        if (hasText && (typeof taskData.text !== "string" || taskData.text.trim() === "")) {
            sendJson(response, 400, { message: "タスク名を正しく指定してください" });
            return;
        }
        const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(taskId);

        if (row === undefined) {
            sendJson(response, 404, { message: "タスクが見つかりません" });
            return;
        }
        const updatedText = hasText ? taskData.text.trim() : row.text;
        const updatedCompleted = hasCompleted ? Number(taskData.completed): row.completed;
        db.prepare("UPDATE tasks SET text = ?, completed = ? WHERE id = ?").run(updatedText, updatedCompleted, taskId);
        const updatedRow = db.prepare("SELECT * FROM tasks where id = ?").get(taskId);
        const task = toTask(updatedRow);
        sendJson(response, 200, task);
        return;
    }

    if (request.method === "GET" && request.url === "/api/message") {
        const result = {
            message: "Node.jsから返しています"
        };

        sendJson(response, 200, result);
        return;
    }

    if (request.method === "GET" && request.url === "/api/review") {
        const result = {
            "message": "復習できました"
        };

        sendJson(response, 200, result);
        return;
    }

    sendJson(response, 404, { message: "Not found" });
});

server.listen(3000, "127.0.0.1", function () {
    console.log("http://127.0.0.1:3000 で起動できました")
});