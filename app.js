const express = require('express');
const cors = require('cors');
const logging = require('./middleware/logging');
const tarifController = require('./tarif/tarifController');
const kendaraanController = require('./kendaraan/kendaraanController');
const detailController = require('./detail_transaksi/detailController');
const transaksiController = require('./transaksi/transaksiController');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(logging);

app.use('/api/tarif', tarifController);
app.use('/api/kendaraan', kendaraanController);
app.use('/api/detail-transaksi', detailController);
app.use('/api/transaksi', transaksiController);

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});