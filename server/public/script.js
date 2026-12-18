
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