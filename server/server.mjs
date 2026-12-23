import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const tasks = [
    { id: 1 ,text: "Node.jsを学ぶ", completed: false },
    { id: 2 ,text: "サーバーを起動する", completed: true }
];

let nextTaskId = 3;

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

    response.setHeader("Content-Type", "application/json; charset=utf-8");

    if (request.method === "GET" && request.url === "/api/tasks") {
        response.statusCode = 200;
        response.end(JSON.stringify(tasks));
        return;
    }

    if (request.method === "POST" && request.url === "/api/tasks") {
        let body = "";
        request.setEncoding("utf8");
        for await (const chunk of request) {
            body += chunk;
        }
        let taskData;
        try {
            taskData = JSON.parse(body);
        } catch (error) {
            console.error(error);
            response.statusCode = 400;
            response.end(JSON.stringify({ message: "JSONの形式が正しくありません" }));
            return;
        }

        if (taskData === null || typeof taskData.text !== "string" || taskData.text.trim() === "") {
            response.statusCode = 400;
            response.end(JSON.stringify({ "message": "タスク名を正しく入力してください" }));
            return;
        }
        const task = {
            id: nextTaskId,
            text: taskData.text.trim(),
            completed: false
        };
        tasks.push(task);
        nextTaskId += 1;
        const result = JSON.stringify(task);
        response.statusCode = 201;
        response.end(result);
        return;
    }

    if (request.method === "GET" && request.url === "/api/message") {
        const result = {
            message: "Node.jsから返しています"
        };

        response.statusCode = 200;
        response.end(JSON.stringify(result));
        return;
    }

    if (request.method === "GET" && request.url === "/api/review") {
        response.statusCode = 200;
        const result = {
            "message": "復習できました"
        };

        response.end(JSON.stringify(result));
        return;
    }

    response.statusCode = 404;
    response.end(JSON.stringify({ message: "Not found" }));
});

server.listen(3000, "127.0.0.1", function () {
    console.log("http://127.0.0.1:3000 で起動できました")
});