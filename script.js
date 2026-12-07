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
        const taskLabel = document.createElement("label");

        const taskCheckbox = document.createElement("input");
        taskCheckbox.type = "checkbox";

        const taskTextElement = document.createElement("span");
        taskTextElement.textContent = taskText;

        taskCheckbox.addEventListener(
            "change", function () {
                taskTextElement.classList.toggle("completed", taskCheckbox.checked);
            }
        );

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "削除";
        deleteButton.addEventListener(
            "click", function () {
                taskItem.remove();
            }
        );
        

        taskLabel.appendChild(taskCheckbox);
        taskLabel.appendChild(taskTextElement);
        taskItem.appendChild(taskLabel);
        taskItem.appendChild(deleteButton);
        taskList.appendChild(taskItem);

        taskInput.value = "";
    }
);