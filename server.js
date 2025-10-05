const express = require('express');
const bodyParser = require('body-parser');
const md5 = require('md5');
const db = require('./db');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

app.post('/register', (req, res) => {
  const { name, age, email, phone, password } = req.body;

  if (name.length < 9 || name.length > 900)
    return res.send("Некоректне ім'я");
  if (age < 16 || age > 95)
    return res.send("Некоректний вік");
  if (email.length < 12 || email.length > 1000)
    return res.send("Некоректний email");
  if (phone.length !== 10 || isNaN(phone))
    return res.send("Телефон має складатись з 10 цифр");
  if (password.length < 9 || password.length > 100)
    return res.send("Пароль повинен бути від 9 до 100 символів");

  const password_md5 = md5(password);
  const sql = `INSERT INTO users (name, age, email, phone, password_md5) VALUES (?, ?, ?, ?, ?)`;

  db.query(sql, [name, age, email, phone, password_md5], (err) => {
    if (err) return res.send("Помилка: " + err.message);
    res.send("Реєстрація успішна!");
  });
});

app.post('/login', (req, res) => {
  const { phone, password } = req.body;
  const password_md5 = md5(password);

  db.query('SELECT * FROM users WHERE phone = ? AND password_md5 = ?', [phone, password_md5], (err, results) => {
    if (err) return res.send("Помилка бази даних");
    if (results.length > 0)
      res.send("Успішна авторизація!");
    else
      res.send("Невірний телефон або пароль");
  });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
