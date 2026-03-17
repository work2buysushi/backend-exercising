const express = require('express')
const dotenv = require('dotenv')
dotenv.config()
const mysql = require('mysql2/promise')
const path = require('path')

const app = express();
const PORT = 3000;

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});


app.use(express.urlencoded({ extended: true }));
app.use(express.static (path.join(__dirname, 'public') ));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});



app.get('/users', async (req, res) => {
  try {
    const [results] = await db.query('SELECT * FROM visitor_info');
    res.json(results);
  } 
  catch (err) {
    console.error(err);
    res.send('error occured')
  }
});

app.get('/join', async (req, res) => {
  try {
    const name = req.query.v_name;
    const rating = req.query.rating;

    await db.query(
      'INSERT INTO visitor_info (v_name, rating) VALUES (?, ?)',
      [name, rating]
    )
    res.send(`Thanks ${name}, you rated ${rating}/5`)
    } 

  catch (err) {
    console.error(err)
    res.send('error occured')
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});