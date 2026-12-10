const taskInput = document.getElementById("task-input");
const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const tasks = [];
const remainingCountElement = document.getElementById("remaining-count");


//ローカルストレージにデータを保存
function saveTasks() {
        localStorage.setItem("todo-app-tasks", JSON.stringify(tasks));
}

function updateRemainingCount() {
    const remainingTasks = tasks.filter(function (task) {
        return task.completed == false;
    });

    remainingCountElement.textContent = `未完了：${remainingTasks.length}件`;
}

//タスクを画面に表示
function renderTask (task) {
    const taskItem = document.createElement("li");
        const taskLabel = document.createElement("label");

        const taskCheckbox = document.createElement("input");
        taskCheckbox.type = "checkbox";
        taskCheckbox.checked = task.completed;

        const taskTextElement = document.createElement("span");
        taskTextElement.textContent = task.text;
        taskTextElement.classList.toggle("completed", task.completed);

        taskCheckbox.addEventListener(
            "change", function () {
                task.completed = taskCheckbox.checked;
                saveTasks();
                updateRemainingCount();
                taskTextElement.classList.toggle("completed", task.completed);
                console.log(task);
            }
        );

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "削除";
        deleteButton.addEventListener(
            "click", function () {
                const taskIndex = tasks.indexOf(task);
                tasks.splice(taskIndex, 1);
                saveTasks();
                updateRemainingCount();
                taskItem.remove();
                console.log(tasks);
            }
        );
        

        taskLabel.appendChild(taskCheckbox);
        taskLabel.appendChild(taskTextElement);
        taskItem.appendChild(taskLabel);
        taskItem.appendChild(deleteButton);
        taskList.appendChild(taskItem);
}

const savedText = localStorage.getItem("todo-app-tasks");

if (savedText !== null) {
    const savedTasks = JSON.parse(savedText);

    savedTasks.forEach(function (task) {
        tasks.push(task);
        renderTask(task);
    });
}

updateRemainingCount();

//ボタン動作
taskForm.addEventListener(
    "submit", function (event) {
        event.preventDefault();

        const taskText=taskInput.value.trim();

        if (taskText === "") {
            return;
        }

        const task = {
            text: taskText,
            completed: false
        };

        tasks.push(task);
        saveTasks();
        updateRemainingCount();
        renderTask(task);
        

        taskInput.value = "";
    }
);