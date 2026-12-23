const express = require('express');
const router = express.Router();
const { db } = require('../utils/firebase');
const auth= require('../middleware/auth');


router.get('/', async (req, res) => {
  const snapshot = await db.collection('detail_transaksi').get();
  const data = snapshot.docs.map(doc => ({ id_transaksi: doc.id, ...doc.data() }));
  res.json(data);
});

router.get('/:id', async (req, res) => {
  const doc = await db.collection('detail_transaksi').doc(req.params.id).get();
  if (!doc.exists) return res.status(404).json({ message: 'Detail tidak ditemukan' });
  res.json({ id_transaksi: doc.id, ...doc.data() });
});

router.post('/', async (req, res) => {
  const waktu_masuk = new Date().toISOString();
  const docRef = await db.collection('detail_transaksi').add({
    waktu_masuk,
    waktu_keluar: null
  });
  res.status(201).json({ id_transaksi: docRef.id, waktu_masuk, waktu_keluar: null });
});

router.put('/:id', async (req, res) => {
  const docRef = db.collection('detail_transaksi').doc(req.params.id);
  const doc = await docRef.get();
  if (!doc.exists) return res.status(404).json({ message: 'Detail tidak ditemukan' });

  const waktu_keluar = new Date().toISOString();
  await docRef.update({ waktu_keluar });
  res.json({ message: 'Waktu keluar dicatat', waktu_keluar });
});

router.delete('/:id', async (req, res) => {
  const docRef = db.collection('detail_transaksi').doc(req.params.id);
  const doc = await docRef.get();
  if (!doc.exists) return res.status(404).json({ message: 'Detail tidak ditemukan' });

  await docRef.delete();
  res.json({ message: 'Detail berhasil dihapus' });
});

module.exports = router;