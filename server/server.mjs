import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createTask, getAllTasks, deleteTask, updateTask } from "./taskRepository.mjs";

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.RENDER === "true"? "0.0.0.0" : "127.0.0.1"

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
        const taskList = getAllTasks();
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
        const task = createTask(taskData.text.trim());
        sendJson(response, 201, task);
        return;
    }

    if (request.method === "DELETE" && request.url.startsWith("/api/tasks/")) {
        const taskId = getTaskId(request, response);
        if (taskId === undefined) {
            return;
        }
        const deleted = deleteTask(taskId);
        if (!deleted) {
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
        const task = updateTask(taskData, taskId);
        if (task === undefined) {
            sendJson(response, 404, {message: "タスクが見つかりません"});
            return;
        }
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

server.listen(PORT, HOST, function () {
    console.log(`サーバーを起動しました（HOST: ${HOST}, PORT: ${PORT}）`)
});