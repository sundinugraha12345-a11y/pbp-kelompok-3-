const { db } = require('../utils/firebase');

const getAllTarif = async (req, res) => {
  try {
    const snapshot = await db.collection('tarif').get();
    const data = snapshot.docs.map(doc => ({
      id_tarif: doc.id,
      ...doc.data()
    }));
    res.status(200).json({ status: 'success', data });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

const getTarifById = async (req, res) => {
  const { id } = req.params;
  try {
    const doc = await db.collection('tarif').doc(id).get();
    if (!doc.exists) {
      return res.status(404).json({ status: 'error', message: 'Data tarif tidak ditemukan' });
    }
    res.status(200).json({
      status: 'success',
      data: { id_tarif: doc.id, ...doc.data() }
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

const createTarif = async (req, res) => {
  const { jenis_kendaraan, tarif_kendaraan } = req.body;
  try {
    const docRef = await db.collection('tarif').add({
      jenis_kendaraan,
      tarif_kendaraan: Number(tarif_kendaraan)
    });
    res.status(201).json({
      status: 'success',
      data: {
        id_tarif: docRef.id,
        jenis_kendaraan,
        tarif_kendaraan: Number(tarif_kendaraan)
      }
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

const updateTarif = async (req, res) => {
  const { id } = req.params;
  const { jenis_kendaraan, tarif_kendaraan } = req.body;
  try {
    const docRef = db.collection('tarif').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) {
      return res.status(404).json({ status: 'error', message: 'Data tarif tidak ditemukan' });
    }
    await docRef.update({
      jenis_kendaraan,
      tarif_kendaraan: Number(tarif_kendaraan)
    });
    res.status(200).json({
      status: 'success',
      data: {
        id_tarif: id,
        jenis_kendaraan,
        tarif_kendaraan: Number(tarif_kendaraan)
      }
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

const deleteTarif = async (req, res) => {
  const { id } = req.params;
  try {
    const docRef = db.collection('tarif').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) {
      return res.status(404).json({ status: 'error', message: 'Data tarif tidak ditemukan' });
    }
    await docRef.delete();
    res.status(200).json({
      status: 'success',
      message: 'Data tarif berhasil dihapus'
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

module.exports = {
  getAllTarif,
  getTarifById,
  createTarif,
  updateTarif,
  deleteTarif
};