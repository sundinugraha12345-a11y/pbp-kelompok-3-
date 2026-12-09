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

const searchTarifByJenis = async (req, res) => {
  const { jenis } = req.query;
  if (!jenis) {
    return res.status(400).json({ status: 'error', message: 'Parameter query jenis wajib diisi' });
  }
  try {
    const snapshot = await db.collection('tarif').get();
    const match = snapshot.docs.find(
      doc => doc.data().jenis_kendaraan.toLowerCase() === jenis.toLowerCase()
    );
    if (!match) {
      return res.status(404).json({ status: 'error', message: 'Jenis kendaraan tidak ditemukan' });
    }
    res.status(200).json({
      status: 'success',
      data: { id_tarif: match.id, ...match.data() }
    });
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
  const tarifNum = Number(tarif_kendaraan);

  if (!jenis_kendaraan || typeof jenis_kendaraan !== 'string' || isNaN(tarifNum) || tarifNum <= 0) {
    return res.status(400).json({ status: 'error', message: 'Data kosong atau tarif tidak valid' });
  }

  try {
    const snapshot = await db.collection('tarif').get();
    const duplicate = snapshot.docs.some(
      doc => doc.data().jenis_kendaraan.toLowerCase() === jenis_kendaraan.trim().toLowerCase()
    );
    if (duplicate) {
      return res.status(400).json({ status: 'error', message: 'Jenis kendaraan sudah ada' });
    }

    const docRef = await db.collection('tarif').add({
      jenis_kendaraan: jenis_kendaraan.trim(),
      tarif_kendaraan: tarifNum
    });

    res.status(201).json({
      status: 'success',
      data: {
        id_tarif: docRef.id,
        jenis_kendaraan: jenis_kendaraan.trim(),
        tarif_kendaraan: tarifNum
      }
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

const updateTarif = async (req, res) => {
  const { id } = req.params;
  const { jenis_kendaraan, tarif_kendaraan } = req.body;

  if (jenis_kendaraan === undefined && tarif_kendaraan === undefined) {
    return res.status(400).json({ status: 'error', message: 'Data yang diubah tidak boleh kosong' });
  }

  const updateData = {};
  if (jenis_kendaraan !== undefined) {
    if (!jenis_kendaraan || typeof jenis_kendaraan !== 'string') {
      return res.status(400).json({ status: 'error', message: 'Jenis kendaraan tidak valid' });
    }
    updateData.jenis_kendaraan = jenis_kendaraan.trim();
  }
  if (tarif_kendaraan !== undefined) {
    const tarifNum = Number(tarif_kendaraan);
    if (isNaN(tarifNum) || tarifNum <= 0) {
      return res.status(400).json({ status: 'error', message: 'Tarif kendaraan harus lebih dari 0' });
    }
    updateData.tarif_kendaraan = tarifNum;
  }

  try {
    const docRef = db.collection('tarif').doc(id);
    const doc = await docRef.get();
    if (!doc.exists) {
      return res.status(404).json({ status: 'error', message: 'Data tarif tidak ditemukan' });
    }

    await docRef.update(updateData);
    const updated = await docRef.get();

    res.status(200).json({
      status: 'success',
      data: { id_tarif: updated.id, ...updated.data() }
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

    const kendaraanSnap = await db.collection('kendaraan').where('id_tarif', '==', id).limit(1).get();
    if (!kendaraanSnap.empty) {
      return res.status(409).json({ status: 'error', message: 'Tarif masih dipakai oleh data kendaraan' });
    }

    await docRef.delete();
    res.status(200).json({
      status: 'success',
      message: 'Tarif berhasil dihapus'
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

module.exports = {
  getAllTarif,
  searchTarifByJenis,
  getTarifById,
  createTarif,
  updateTarif,
  deleteTarif
};