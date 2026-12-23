const express = require('express');
const router = express.Router();
const { db } = require('../utils/firebase');
const auth= require('../middleware/auth');


router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('kendaraan').get();
    const data = [];

    for (const doc of snapshot.docs) {
      const kendaraan = doc.data();
      let jenis_kendaraan = null;
      let tarif_per_jam = null;

      // Ambil detail dari koleksi 'tarif' berdasarkan id_tarif
      if (kendaraan.id_tarif) {
        const tarifDoc = await db.collection('tarif').doc(kendaraan.id_tarif).get();
        if (tarifDoc.exists) {
          const tarifData = tarifDoc.data();
          jenis_kendaraan = tarifData.jenis_kendaraan || tarifData.jenis || null;
          tarif_per_jam = tarifData.tarif_per_jam || tarifData.harga || tarifData.tarif || null;
        }
      }

      data.push({
        id_kendaraan: doc.id,
        plat_nomor: kendaraan.plat_nomor,
        jenis_kendaraan,
        tarif_per_jam
      });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { plat_nomor, id_tarif } = req.body;
  const cekTarif = await db.collection('tarif').doc(id_tarif).get();
  if (!cekTarif.exists) return res.status(404).json({ message: 'id_tarif tidak ditemukan' });

  const docRef = await db.collection('kendaraan').add({
    plat_nomor: plat_nomor.toUpperCase(),
    id_tarif
  });
  res.status(201).json({ id_kendaraan: docRef.id, plat_nomor, id_tarif });
});

router.put('/:id', async (req, res) => {
  const docRef = db.collection('kendaraan').doc(req.params.id);
  const doc = await docRef.get();
  if (!doc.exists) return res.status(404).json({ message: 'Kendaraan tidak ditemukan' });

  await docRef.update(req.body);
  res.json({ message: 'Kendaraan berhasil diubah' });
});

router.delete('/:id', async (req, res) => {
  const docRef = db.collection('kendaraan').doc(req.params.id);
  const doc = await docRef.get();
  if (!doc.exists) return res.status(404).json({ message: 'Kendaraan tidak ditemukan' });

  const dipakai = await db.collection('transaksi').where('id_kendaraan', '==', req.params.id).get();
  if (!dipakai.empty) return res.status(409).json({ message: 'Kendaraan masih punya transaksi' });

  await docRef.delete();
  res.json({ message: 'Kendaraan berhasil dihapus' });
});

module.exports = router;