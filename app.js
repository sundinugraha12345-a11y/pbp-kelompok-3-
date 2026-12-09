const express = require('express');
const cors = require('cors');
const tarifRoutes = require('./tarif/tarifRoutes');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use('/api/tarif', tarifRoutes);

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});