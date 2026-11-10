import prisma from "../lib/prisma.js";

// GET: Mengambil semua tugas
export const getAllTasks = async (req, res) => {
    try {
        const tasks = await prisma.task.findMany({
            orderBy: {
                id: "asc",
            },
        });

        res.status(200).json(
            tasks.map((task) => ({
                ...task,
                dueDate: task.dueDate.toISOString().slice(0, 10),
            }))
        );
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve tasks",
        });
    }
};

// POST: Menambahkan tugas baru
export const createTask = async (req, res) => {
    try {
        const { title, dueDate } = req.body;

        const newTask = await prisma.task.create({
            data: {
                title,
                dueDate: new Date(`${dueDate}T00:00:00.000Z`),
            },
        });

        res.status(201).json({
            ...newTask,
            dueDate: newTask.dueDate.toISOString().slice(0, 10),
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to create task",
        });
    }
};

// PUT: Mengubah tugas
export const updateTask = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const { title, dueDate, completed } = req.body;

        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                ...(title !== undefined && { title }),
                ...(dueDate !== undefined && {
                    dueDate: new Date(`${dueDate}T00:00:00.000Z`),
                }),
                ...(completed !== undefined && { completed }),
            },
        });

        res.status(200).json({
            ...updatedTask,
            dueDate: updatedTask.dueDate.toISOString().slice(0, 10),
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Task not found",
            });
        }

        res.status(500).json({
            message: "Failed to update task",
        });
    }
};

// DELETE: Menghapus tugas
export const deleteTask = async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        const deletedTask = await prisma.task.delete({
            where: { id },
        });

        res.status(200).json({
            message: "Task deleted successfully",
            task: {
                ...deletedTask,
                dueDate: deletedTask.dueDate.toISOString().slice(0, 10),
            },
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Task not found",
            });
        }

        res.status(500).json({
            message: "Failed to delete task",
        });
    }
};