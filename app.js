const express = require('express');
const cors = require('cors');
const logging = require('./middleware/logging');
const auth = require('./middleware/auth'); // <-- Tambahkan import ini

const tarifController = require('./tarif/tarifController');
const kendaraanController = require('./kendaraan/kendaraanController');
const detailController = require('./detail_transaksi/detailController');
const transaksiController = require('./transaksi/transaksiController');
const adminController = require('./admin_parkir/adminController');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(logging);

// Admin tidak dipasang auth agar tetap bisa register & login
app.use('/api/admin', adminController);

// Semua entitas ini wajib login (kena middleware auth)
app.use('/api/tarif', auth, tarifController);
app.use('/api/kendaraan', auth, kendaraanController);
app.use('/api/detail-transaksi', auth, detailController);
app.use('/api/transaksi', auth, transaksiController);

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});