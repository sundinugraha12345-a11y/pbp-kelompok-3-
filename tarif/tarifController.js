const express = require('express');
const router = express.Router();
const { db } = require('../utils/firebase');
const auth= require('../middleware/auth');

router.get('/', async (req, res) => {
  const snapshot = await db.collection('tarif').get();
  const data = snapshot.docs.map(doc => ({ id_tarif: doc.id, ...doc.data() }));
  res.json(data);
});

router.get('/cari', async (req, res) => {
  const { jenis } = req.query;
  const snapshot = await db.collection('tarif').get();
  const hasil = snapshot.docs.find(
    doc => doc.data().jenis_kendaraan.toLowerCase() === jenis.toLowerCase()
  );
  if (!hasil) return res.status(404).json({ message: 'Jenis tidak ditemukan' });
  res.json({ id_tarif: hasil.id, ...hasil.data() });
});

router.get('/:id', async (req, res) => {
  const doc = await db.collection('tarif').doc(req.params.id).get();
  if (!doc.exists) return res.status(404).json({ message: 'Tarif tidak ditemukan' });
  res.json({ id_tarif: doc.id, ...doc.data() });
});

router.post('/', async (req, res) => {
  const { jenis_kendaraan, tarif_kendaraan } = req.body;
  if (!jenis_kendaraan || Number(tarif_kendaraan) <= 0) {
    return res.status(400).json({ message: 'Data tidak valid' });
  }
  const docRef = await db.collection('tarif').add({
    jenis_kendaraan,
    tarif_kendaraan: Number(tarif_kendaraan)
  });
  res.status(201).json({ id_tarif: docRef.id, jenis_kendaraan, tarif_kendaraan });
});

router.put('/:id', async (req, res) => {
  const docRef = db.collection('tarif').doc(req.params.id);
  const doc = await docRef.get();
  if (!doc.exists) return res.status(404).json({ message: 'Tarif tidak ditemukan' });

  await docRef.update(req.body);
  res.json({ message: 'Tarif berhasil diubah' });
});

router.delete('/:id', async (req, res) => {
  const docRef = db.collection('tarif').doc(req.params.id);
  const doc = await docRef.get();
  if (!doc.exists) return res.status(404).json({ message: 'Tarif tidak ditemukan' });

  const dipakai = await db.collection('kendaraan').where('id_tarif', '==', req.params.id).get();
  if (!dipakai.empty) return res.status(409).json({ message: 'Tarif masih dipakai kendaraan' });

  await docRef.delete();
  res.json({ message: 'Tarif berhasil dihapus' });
});

module.exports = router;