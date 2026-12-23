const express = require('express');
const router = express.Router();
const { db } = require('../utils/firebase');
const auth= require('../middleware/auth');


router.get('/', async (req, res) => {
  const snapshot = await db.collection('transaksi').get();
  const data = snapshot.docs.map(doc => ({ id_parkir: doc.id, ...doc.data() }));
  res.json(data);
});

router.get('/:id', async (req, res) => {
  const doc = await db.collection('transaksi').doc(req.params.id).get();
  if (!doc.exists) return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
  res.json({ id_parkir: doc.id, ...doc.data() });
});

router.post('/', async (req, res) => {
  const { id_kendaraan } = req.body;
  const cekKendaraan = await db.collection('kendaraan').doc(id_kendaraan).get();
  if (!cekKendaraan.exists) return res.status(404).json({ message: 'Kendaraan tidak ditemukan' });

  const detailRef = await db.collection('detail_transaksi').add({
    waktu_masuk: new Date().toISOString(),
    waktu_keluar: null
  });

  const transaksiRef = await db.collection('transaksi').add({
    id_kendaraan,
    id_transaksi: detailRef.id,
    durasi: 0,
    total_biaya: 0
  });

  res.status(201).json({
    message: 'Kendaraan masuk tercatat',
    id_parkir: transaksiRef.id,
    id_transaksi: detailRef.id
  });
});

router.put('/keluar/:id', async (req, res) => {
  const transaksiRef = db.collection('transaksi').doc(req.params.id);
  const transaksiDoc = await transaksiRef.get();
  if (!transaksiDoc.exists) return res.status(404).json({ message: 'Transaksi tidak ditemukan' });

  const { id_kendaraan, id_transaksi } = transaksiDoc.data();

  const detailRef = db.collection('detail_transaksi').doc(id_transaksi);
  const detailDoc = await detailRef.get();
  const kendaraanDoc = await db.collection('kendaraan').doc(id_kendaraan).get();
  const tarifDoc = await db.collection('tarif').doc(kendaraanDoc.data().id_tarif).get();

  const waktuMasuk = new Date(detailDoc.data().waktu_masuk);
  const waktuKeluar = new Date();
  const durasi = Math.max(1, Math.ceil((waktuKeluar - waktuMasuk) / (1000 * 60 * 60)));
  const total_biaya = durasi * tarifDoc.data().tarif_kendaraan;

  await detailRef.update({ waktu_keluar: waktuKeluar.toISOString() });
  await transaksiRef.update({ durasi, total_biaya });

  res.json({
    message: 'Kendaraan keluar selesai',
    durasi,
    total_biaya
  });
});

router.delete('/:id', async (req, res) => {
  const docRef = db.collection('transaksi').doc(req.params.id);
  const doc = await docRef.get();
  if (!doc.exists) return res.status(404).json({ message: 'Transaksi tidak ditemukan' });

  await docRef.delete();
  res.json({ message: 'Transaksi berhasil dihapus' });
});

module.exports = router;