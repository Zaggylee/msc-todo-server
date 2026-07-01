const http = require("http");
const { URL } = require("url");

let todos = [];
let id = 1;

const send = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    const parts = url.pathname.split("/").filter(Boolean);

    if (parts[0] !== "todos") return send(res, 404, { message: "Not found" });

    if (req.method === "GET" && parts.length === 1) {
      return send(res, 200, todos);
    }

    if (req.method === "POST" && parts.length === 1) {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        const data = JSON.parse(body || "{}");
        if (!data.title) return send(res, 400, { message: "Title required" });
        const todo = {
          id: id++,
          title: data.title,
          completed: data.completed ?? false,
        };
        todos.push(todo);
        send(res, 201, todo);
      });
      return;
    }

    const todo = todos.find((t) => t.id === Number(parts[1]));
    if (!todo) return send(res, 404, { message: "Todo not found" });

    if (req.method === "PUT") {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        const data = JSON.parse(body || "{}");
        if (data.title !== undefined) todo.title = data.title;
        if (data.completed !== undefined) todo.completed = data.completed;
        send(res, 200, todo);
      });
      return;
    }

    if (req.method === "DELETE") {
      todos = todos.filter((t) => t.id !== todo.id);
      return send(res, 200, { message: "Deleted" });
    }

    send(res, 405, { message: "Method not allowed" });
  })
  .listen(3000, () => console.log("Server running on http://localhost:3000"));
