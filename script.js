const taskInput = document.getElementById("task-input");
const addButton = document.getElementById("add-button");
const taskList = document.getElementById("task-list");

addButton.addEventListener(
    "click", function () {
        const taskText=taskInput.value.trim();

        if (taskText === "") {
            return;
        }

        const taskItem = document.createElement("li");
        taskItem.textContent = taskText;
        taskList.appendChild(taskItem);

        taskInput.value = "";
    }
);