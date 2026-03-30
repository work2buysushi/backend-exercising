const express = require("express")
const mysql = require("mysql2")
const bcrypt = require("bcrypt")
const session = require("express-session")
require("dotenv").config()

const app = express()
const PORT = 3000

app.use(express.json())
app.use(express.static("public"))

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}))

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
})

app.post("/register", async (req, res) => {
  const { username, password } = req.body
  const hash = await bcrypt.hash(password, 10)
  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, hash],
    (err) => err ? res.status(400).send("error") : res.send("ok")
  )
})

app.post("/login", (req, res) => {
  const { username, password } = req.body
  db.query("SELECT * FROM users WHERE username = ?", [username], async (err, results) => {
    if (results.length === 0) return res.status(400).send("no user")
    const match = await bcrypt.compare(password, results[0].password)
    if (!match) return res.status(400).send("wrong")
    req.session.userId = results[0].id
    res.send("ok")
  })
})

app.get("/posts", (req, res) => {
  db.query(
    "SELECT posts.*, users.username FROM posts JOIN users ON posts.user_id = users.id ORDER BY created_at DESC",
    (err, results) => res.json(results)
  )
})

app.post("/posts", (req, res) => {
  if (!req.session.userId) return res.status(401).send("no auth")
  const { title, content } = req.body
  db.query(
    "INSERT INTO posts (title, content, user_id) VALUES (?, ?, ?)",
    [title, content, req.session.userId],
    () => res.send("ok")
  )
})

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))