// TaskMate - menghubungkan frontend dengan REST API /api/tasks

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const dueDateInput = document.getElementById("due-date-input");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const taskContainer = document.getElementById("task-container");
const messageEl = document.getElementById("message");
const totalCountEl = document.getElementById("total-count");
const remainingCountEl = document.getElementById("remaining-count");
const filterButtons = document.querySelectorAll(".filter-btn");

// Menyimpan ID task yang sedang diedit. null = mode menambah task baru.
let editingId = null;

// Semua task terakhir yang diterima dari server
let allTasks = [];

// Filter yang sedang aktif: "all" | "active" | "completed"
let currentFilter = "all";

let messageTimer;

// Menampilkan pesan sukses/gagal selama beberapa detik
function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = "message " + type;
    messageEl.hidden = false;

    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => {
        messageEl.hidden = true;
    }, 3000);
}

// Menampilkan pesan error. "Failed to fetch" berarti server tidak bisa dihubungi.
function showError(error) {
    if (error.message === "Failed to fetch") {
        showMessage("Cannot connect to the server. Make sure it is running.", "error");
    } else {
        showMessage(error.message, "error");
    }
}

// Mengubah teks menjadi HTML yang aman (mencegah error dari karakter khusus)
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Format "YYYY-MM-DD" menjadi "10 Nov 2026"
// Dipisah manual agar tidak salah hari karena perbedaan zona waktu
function formatDueDate(value) {
    if (!value) return "No due date";

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const [year, month, day] = value.split("-");

    return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

// GET: mengambil semua task dari server lalu menampilkannya
async function loadTasks() {
    try {
        const response = await fetch("/api/tasks");
        allTasks = await response.json();
        renderTasks();
    } catch (error) {
        taskContainer.innerHTML = '<p class="empty-tasks">Failed to load tasks. Is the server running.</p>';
    }
}

// Memperbarui jumlah task (total dan yang masih aktif)
function updateCounts() {
    const total = allTasks.length;
    const remaining = allTasks.filter((task) => !task.completed).length;

    totalCountEl.textContent = `${total} total tasks`;
    remainingCountEl.textContent = `${remaining} tasks remaining`;
}

// Menampilkan daftar task sesuai filter yang sedang aktif
function renderTasks() {
    updateCounts();

    const filtered = allTasks.filter((task) => {
        if (currentFilter === "active") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });

    if (filtered.length === 0) {
        taskContainer.innerHTML = '<p class="empty-tasks">No tasks to show.</p>';
        return;
    }

    taskContainer.innerHTML = filtered
        .map(
            (task) => `
            <div class="task-item ${task.completed ? "completed" : ""}">
                <input
                    type="checkbox"
                    class="task-checkbox"
                    data-id="${task.id}"
                    ${task.completed ? "checked" : ""}
                    title="Mark as completed"
                >
                <div class="task-info">
                    <span class="task-title">${escapeHtml(task.title)}</span>
                    <span class="task-meta">
                        <span class="task-due">Due: ${formatDueDate(task.dueDate)}</span>
                        <span class="task-status ${task.completed ? "status-done" : "status-active"}">
                            ${task.completed ? "Completed" : "Active"}
                        </span>
                    </span>
                </div>
                <div class="task-actions">
                    <button type="button" class="edit-btn" data-id="${task.id}">Edit</button>
                    <button type="button" class="delete-btn" data-id="${task.id}">Delete</button>
                </div>
            </div>`
        )
        .join("");

    // Pasang event listener pada checkbox, tombol Edit, dan tombol Delete
    document.querySelectorAll(".task-checkbox").forEach((checkbox) => {
        checkbox.addEventListener("change", () => {
            toggleTask(Number(checkbox.dataset.id), checkbox.checked);
        });
    });

    document.querySelectorAll(".edit-btn").forEach((button) => {
        button.addEventListener("click", () => {
            const task = allTasks.find((t) => t.id === Number(button.dataset.id));
            startEditing(task);
        });
    });

    document.querySelectorAll(".delete-btn").forEach((button) => {
        button.addEventListener("click", () => {
            deleteTask(Number(button.dataset.id));
        });
    });
}

// Checkbox: mengubah status completed lewat PUT
async function toggleTask(id, completed) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ completed })
        });

        if (!response.ok) throw new Error("Failed to update status");

        await loadTasks();
    } catch (error) {
        showError(error);
        // Muat ulang agar checkbox kembali sesuai data di server
        await loadTasks();
    }
}

// Mengisi form dengan task yang dipilih agar bisa diubah (mode edit)
function startEditing(task) {
    editingId = task.id;
    taskInput.value = task.title;
    dueDateInput.value = task.dueDate || "";
    submitBtn.textContent = "Update Task";
    cancelBtn.hidden = false;
    taskInput.focus();
}

// Kembali ke mode menambah task baru
function resetEditState() {
    editingId = null;
    taskInput.value = "";
    dueDateInput.value = "";
    submitBtn.textContent = "Add Task";
    cancelBtn.hidden = true;
}

// Submit form: POST untuk menambah, PUT untuk mengubah
taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = taskInput.value.trim();
    const dueDate = dueDateInput.value;

    // Deadline wajib diisi (selain validasi browser)
    if (!title || !dueDate) return;

    try {
        if (editingId === null) {
            // POST: menambah task baru
            const response = await fetch("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, dueDate })
            });

            if (!response.ok) throw new Error("Failed to add task");

            taskInput.value = "";
            dueDateInput.value = "";
            showMessage("Task added successfully.", "success");
        } else {
            // PUT: mengubah task berdasarkan ID
            const response = await fetch(`/api/tasks/${editingId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, dueDate })
            });

            if (!response.ok) throw new Error("Failed to update task");

            resetEditState();
            showMessage("Task updated successfully.", "success");
        }

        await loadTasks();
    } catch (error) {
        showError(error);
    }
});

// Tombol Cancel: membatalkan mode edit
cancelBtn.addEventListener("click", resetEditState);

// Filter: menampilkan task sesuai tombol yang diklik (tanpa reload halaman)
filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");

        renderTasks();
    });
});

// DELETE: menghapus task berdasarkan ID
async function deleteTask(id) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Failed to delete task");

        // Jika task yang dihapus sedang diedit, kembali ke mode tambah
        if (editingId === id) resetEditState();

        showMessage("Task deleted successfully.", "success");
        await loadTasks();
    } catch (error) {
        showError(error);
    }
}

// Ambil data task saat halaman pertama dibuka
loadTasks();
