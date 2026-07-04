require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const produkRoutes = require('./routes/produk.routes');
const transaksiRoutes = require('./routes/transaksi.routes'); // ✅ cuma sekali
const memberRoutes = require('./routes/member.routes');
const shiftRoutes = require('./routes/shift.routes');

app.use(express.json());
app.use(cors());

// routes
app.use('/auth', authRoutes);
app.use('/produk', produkRoutes);
app.use('/transaksi', transaksiRoutes);
app.use('/member', memberRoutes);
app.use('/shift', shiftRoutes);

// test
app.get('/', (req, res) => {
  res.send('API POS jalan');
});

module.exports = app;