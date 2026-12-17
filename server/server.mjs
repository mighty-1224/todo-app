import { createServer } from "node:http";

const tasks = [
    {text: "Node.jsを学ぶ", completed: false},
    {text: "サーバーを起動する", completed: true}
];

const server = createServer(function (request, response) {
    console.log("要求を受信しました：", request.method, request.url);

    if (request.method === "GET" && request.url === "/") {
        response.statusCode = 200;
        response.setHeader("Content-type", "text/html; charset=utf-8");

        response.end(`
            <!Doctype html>
            <html lang="ja">
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>APIの練習</title>
            </head>
            <body>
                <h1>APIの練習</h1>
                <button type="button" id="load-message">メッセージを取得</button>
                <p id="message">まだ取得していません</p>
                <h2>タスク一覧</h2>
                <button type="button" id="load-tasks">タスクの取得</button>
                <p id="task-status">まだ取得していません</p>
                <ul id="task-list"></ul>

                <script>
                    const loadMessageButton = document.getElementById("load-message");
                    const messageElement = document.getElementById("message");
                    const loadTasksButton = document.getElementById("load-tasks");
                    const taskStatusElement = document.getElementById("task-status");
                    const taskListElement = document.getElementById("task-list");
                    
                    loadTasksButton.addEventListener(
                        "click", async function () {
                            try{
                                taskStatusElement.textContent = "取得中...";

                                const taskResponse = await fetch("/api/tasks");

                                if (taskResponse.ok === false) {
                                    const errorData = await taskResponse.json();
                                    taskStatusElement.textContent = errorData.message;
                                    return;
                                }

                                const receivedTasks = await taskResponse.json();
                                taskListElement.textContent = "";

                                receivedTasks.forEach (function (task) {
                                    //ここに1件分を表示する処理を書く
                                    const taskItem = document.createElement("li");
                                    taskItem.textContent = task.text;
                                    taskListElement.appendChild(taskItem);
                                });

                                taskStatusElement.textContent = "取得しました";                            
                            } catch (error) {
                                taskStatusElement.textContent = "タスクの取得に失敗しました"; 
                                console.log(error);
                            }

                        }
                    )

                    async function loadMessage() {
                        try {
                            const messageResponse = await fetch("/api/message");

                            if (messageResponse.ok === false) {
                                const errorData = await messageResponse.json();
                                messageElement.textContent = errorData.message;
                                return;
                            }

                            const messageData = await messageResponse.json();
                            messageElement.textContent = messageData.message;
                            } catch (error) {
                                messageElement.textContent = "メッセージの取得処理に失敗しました";
                                console.error(error);
                            }
                    }

                    loadMessageButton.addEventListener(
                        "click", function () {
                            loadMessage();
                        }
                    );

                    loadMessage();
                </script>
            </body>
            </html>
        `);

        return;
    }

    response.setHeader("Content-Type", "application/json; charset=utf-8");

    if (request.method === "GET" && request.url === "/api/tasks") {
        response.statusCode = 200;
        response.end(JSON.stringify(tasks));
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
    response.end(JSON.stringify({message: "Not found"}));
});

server.listen(3000, "127.0.0.1", function () {
    console.log("http://127.0.0.1:3000 で起動できました")
});