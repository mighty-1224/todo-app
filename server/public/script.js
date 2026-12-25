
const loadMessageButton = document.getElementById("load-message");
const messageElement = document.getElementById("message");
const loadTasksButton = document.getElementById("load-tasks");
const taskStatusElement = document.getElementById("task-status");
const taskListElement = document.getElementById("task-list");
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");

taskForm.addEventListener(
    "submit", async function (event) {
        event.preventDefault();

        const taskText = taskInput.value.trim();
        if (taskText === "") {
            taskInput.value = "";
            return;
        }
        try {
            const postResponse = await fetch("/api/tasks",
                {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({text: taskText})
                }
            )

            if (postResponse.ok === false) {
                taskStatusElement.textContent = "タスクの追加に失敗しました";
                return;
            }

            taskInput.value = "";
            await loadTasks();
        } catch (error) {
            console.error(error);
            taskStatusElement.textContent = "タスクの送信に失敗しました";
            return;
        }
    }
)

async function loadTasks() {
    try {
        taskStatusElement.textContent = "取得中...";

        const taskResponse = await fetch("/api/tasks");

        if (taskResponse.ok === false) {
            const errorData = await taskResponse.json();
            taskStatusElement.textContent = errorData.message;
            return;
        }

        const receivedTasks = await taskResponse.json();
        taskListElement.textContent = "";

        receivedTasks.forEach(function (task) {
            const taskItem = document.createElement("li");
            const taskLabel = document.createElement("label");
            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "編集";

            editButton.addEventListener(
                "click", async function () {
                    const newText = prompt("タスク名を編集してください", task.text);
                    if (newText === null) {
                        return;
                    }
                    const trimmedText = newText.trim();
                    if (trimmedText === "") {
                        taskStatusElement.textContent = "タスク名を入力してください";
                        return;
                    }
                    if (trimmedText === task.text) {
                        return;
                    }
                    
                    try {
                        taskStatusElement.textContent = "更新中...";
                        const patchResponse = await fetch(`/api/tasks/${task.id}`, {
                            method: "PATCH",
                            headers: {"Content-Type": "application/json"},
                            body: JSON.stringify({text: trimmedText})
                        });
                        if (!patchResponse.ok) {
                            taskStatusElement.textContent = "更新に失敗しました";
                            return;
                        }
                        await loadTasks();
                    } catch (error) {
                        console.error(error);
                        taskStatusElement.textContent = "更新に失敗しました";
                    }
                }
            )

            const taskCheckBox = document.createElement("input");
            taskCheckBox.type = "checkbox";
            taskCheckBox.checked = task.completed;

            taskCheckBox.addEventListener(
                "change", async function () {
                    try {
                        taskStatusElement.textContent = "更新中...";
                        const patchResponse = await fetch(`/api/tasks/${task.id}`, {
                            method: "PATCH",
                            headers: {"Content-Type": "application/json"},
                            body: JSON.stringify({completed: taskCheckBox.checked})
                        });
                        if (!patchResponse.ok) {
                            taskStatusElement.textContent = "タスクの更新に失敗しました";
                            taskCheckBox.checked = task.completed;
                            return;
                        }
                        await loadTasks();
                    } catch (error) {
                        console.error(error);
                        taskStatusElement.textContent = "タスクの更新に失敗しました";
                        taskCheckBox.checked = task.completed;
                    }
                }
            )

            const taskTextElement = document.createElement("span");
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "削除";

            deleteButton.addEventListener(
                "click", async function () {
                    try {
                        taskStatusElement.textContent = "削除中...";
                        const deleteResponse = await fetch(`/api/tasks/${task.id}`, {
                            method: "DELETE",
                        });
                        if (deleteResponse.ok === false) {
                            taskStatusElement.textContent = "タスクの削除に失敗しました";
                            return;
                        }
                        await loadTasks();
                    } catch (error) {
                        console.error(error);
                        taskStatusElement.textContent = "タスクの削除に失敗しました";
                    }
                }
            )
            
            taskTextElement.textContent = task.text;
            taskTextElement.classList.toggle("completed", task.completed);
            taskLabel.appendChild(taskCheckBox);
            taskLabel.appendChild(taskTextElement);
            taskItem.appendChild(taskLabel);
            taskItem.appendChild(editButton);
            taskItem.appendChild(deleteButton);
            taskListElement.appendChild(taskItem);
        });

        taskStatusElement.textContent = "取得しました";
    } catch (error) {
        taskStatusElement.textContent = "タスクの取得に失敗しました";
        console.log(error);
    }
}

loadTasksButton.addEventListener(
    "click", function () {
        loadTasks();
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
loadTasks();