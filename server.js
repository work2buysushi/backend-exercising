const express = require("express")
const path = require("path")
const mysql = require("mysql2/promise")
const dotenv = require("dotenv")

dotenv.config()

const port = 3000
const app = express()

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.get("/",  (req,res)=>{
    res.sendFile(path.join(__dirname, "public", "index.html"))
})

app.post("/register", async (req, res) => {
  const username = req.body.uname.trim();
  const password = req.body.password;

  const [existingUser] = await db.execute(
    "SELECT id FROM login WHERE login_name = ? LIMIT 1",
    [username]
  );

  if (existingUser.length > 0) {
    return res.redirect("/login.html");
  }

  await db.execute(
    "INSERT INTO login (login_name, password_hash) VALUES (?, ?)",
    [username, password]
  );

  return res.redirect("/login.html");
});

app.post("/login", async (req, res) => {
  const username = req.body.uname.trim();
  const password = req.body.password;

  const [rows] = await db.execute(
    "SELECT id, login_name, password_hash FROM login WHERE login_name = ? LIMIT 1",
    [username]
  );

  if (rows.length === 0) {
    return res.send("Invalid username or password.");
  }

  const user = rows[0];

  if (user.password_hash !== password) {
    return res.send("Invalid username or password.");
  }

  return res.send(`Login successful. Welcome, ${user.login_name}!`);
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
