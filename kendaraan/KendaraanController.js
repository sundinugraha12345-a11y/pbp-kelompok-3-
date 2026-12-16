const express = require('express');
const router = express.Router();
const { db } = require('../utils/firebase');

router.get('/', async (req, res) => {
  const snapshot = await db.collection('kendaraan').get();
  const data = snapshot.docs.map(doc => ({ id_kendaraan: doc.id, ...doc.data() }));
  res.json(data);
});

router.get('/cari', async (req, res) => {
  const { plat } = req.query;
  const snapshot = await db.collection('kendaraan').get();
  const hasil = snapshot.docs.find(
    doc => doc.data().plat_nomor.toUpperCase() === plat.toUpperCase()
  );
  if (!hasil) return res.status(404).json({ message: 'Kendaraan tidak ditemukan' });
  res.json({ id_kendaraan: hasil.id, ...hasil.data() });
});

router.get('/:id', async (req, res) => {
  const doc = await db.collection('kendaraan').doc(req.params.id).get();
  if (!doc.exists) return res.status(404).json({ message: 'Kendaraan tidak ditemukan' });
  res.json({ id_kendaraan: doc.id, ...doc.data() });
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