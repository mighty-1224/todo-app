const taskInput = document.getElementById("task-input");
const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");

const tasks = [];

const remainingCountElement = document.getElementById("remaining-count");

const filterAllButton = document.getElementById("filter-all");
const filterActiveButton = document.getElementById("filter-active");
const filterCompletedButton = document.getElementById("filter-completed");

//現在の選択（フィルタ）を管理する
let currentFilter = "all";


//ローカルストレージにデータを保存
function saveTasks() {
        localStorage.setItem("todo-app-tasks", JSON.stringify(tasks));
}


//未完了タスク件数の表示
function updateRemainingCount() {
    const remainingTasks = tasks.filter(function (task) {
        return task.completed == false;
    });

    remainingCountElement.textContent = `未完了：${remainingTasks.length}件`;
}


//「すべて・未完了・完了」ボタンの処理
filterAllButton.addEventListener(
    "click", function () {
        currentFilter = "all";
        renderTasksList();
    }
)

filterActiveButton.addEventListener(
    "click", function () {
        currentFilter = "active";
        renderTasksList();
    }
)

filterCompletedButton.addEventListener(
    "click", function () {
        currentFilter = "completed";
        renderTasksList();
    }
)


function updateFilterButtons() {
    filterAllButton.classList.toggle("is-selected", currentFilter === "all");
    filterActiveButton.classList.toggle("is-selected", currentFilter === "active");
    filterCompletedButton.classList.toggle("is-selected", currentFilter === "completed");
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
                renderTasksList();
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
                renderTasksList();
            }
        );

        const editButton = document.createElement("button");
        editButton.type = "button"
        editButton.textContent = "編集"
        editButton.addEventListener(
            "click", function () {
                const editText = window.prompt("タスクを編集してください", task.text);
                if (editText === null) {
                    return;
                }
                else {
                    const newText = editText.trim();
                    if (newText === "") {
                        return;
                    }
                    task.text = newText;
                    saveTasks();
                    renderTasksList();
                }
            }
        );
        

        taskLabel.appendChild(taskCheckbox);
        taskLabel.appendChild(taskTextElement);
        taskItem.appendChild(taskLabel);
        taskItem.appendChild(deleteButton);
        taskItem.appendChild(editButton);
        taskList.appendChild(taskItem);
}

function renderTasksList() {
    taskList.textContent = "";
    
    let visibleTasks = tasks;

    if (currentFilter === "active") {
        visibleTasks = tasks.filter(function (task) {
            return task.completed === false;
        });
    } else if (currentFilter === "completed") {
        visibleTasks = tasks.filter(function(task) {
            return task.completed === true;
        });
    }

    visibleTasks.forEach(function (task) {
        renderTask(task);
    });

    updateFilterButtons();
}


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
        renderTasksList();
        

        taskInput.value = "";
    }
);


//以下はページの初期状態、またはページ更新時
const savedText = localStorage.getItem("todo-app-tasks");

if (savedText !== null) {
    const savedTasks = JSON.parse(savedText);

    savedTasks.forEach(function (task) {
        tasks.push(task);
    });
}

renderTasksList();
updateRemainingCount();