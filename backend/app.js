const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('./routes');
const path = require('path');

const app = express();

app.use(cors()); 
app.use(helmet({
  crossOriginResourcePolicy: false, 
}));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api', routes);

app.use((req, res) => {
  res.status(404).json({ loi: 'API Endpoint không tồn tại' });
});

module.exports = app;