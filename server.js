const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

const MY_ID = '239210305'; 
const dbFile = 'treehole.db';

const db = new sqlite3.Database(dbFile);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

db.serialize(() => {
    db.run("create table if not exists messages (id integer primary key autoincrement, content text, time text, likes integer default 0)");
});

const apiRouter = express.Router();

apiRouter.use(express.static(path.join(__dirname, 'public')));

apiRouter.get('/api/list', (req, res) => {
    db.all("SELECT * FROM messages ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: "DB Error" });
        res.json(rows);
    });
});


apiRouter.post('/api/add', (req, res) => {
    const text = req.body.content; 
    const now = new Date().toLocaleString();
    
    if (!text) return res.status(400).json({ msg: "Empty content" });

    const sql = "INSERT INTO messages (content, time, likes) VALUES (?, ?, 0)";
    db.run(sql, [text, now], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, content: text, time: now, likes: 0 });
    });
});

apiRouter.delete('/api/remove/:id', (req, res) => {
    const targetId = req.params.id;
    db.run("DELETE FROM messages WHERE id = ?", targetId, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ status: "ok" });
    });
});

apiRouter.post('/api/thumbs-up/:id', (req, res) => {
    const id = req.params.id;
    db.run("UPDATE messages SET likes = likes + 1 WHERE id = ?", id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ done: true });
    });
});

app.use('/' + MY_ID, apiRouter);

app.listen(PORT, () => {
    console.log(`Server running at: http://localhost:${PORT}/${MY_ID}`);
});