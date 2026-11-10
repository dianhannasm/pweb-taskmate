import app from "./app.js";

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`TaskMate server running at http://localhost:${PORT}`);
});