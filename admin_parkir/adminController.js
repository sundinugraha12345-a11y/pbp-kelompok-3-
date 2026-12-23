const express = require('express');
const router = express.Router();
const { db } = require('../utils/firebase');

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi' });
  }

  const snapshot = await db.collection('admin_parkir')
    .where('username', '==', username)
    .where('password', '==', password)
    .get();

  if (snapshot.empty) {
    return res.status(401).json({ message: 'Username atau password salah' });
  }

  const doc = snapshot.docs[0];
  await doc.ref.update({ is_login: true });

  console.log(`[NOTIF] ${doc.data().nama} (${doc.data().role}) baru saja LOGIN`);
  res.json({
    notif: `Halo ${doc.data().nama}, kamu berhasil login sebagai ${doc.data().role}!`,
  });
});

router.post('/logout', async (req, res) => {
  const snapshot = await db.collection('admin_parkir')
    .where('is_login', '==', true)
    .get();

  if (snapshot.empty) {
    return res.status(400).json({ message: 'Tidak ada admin/petugas yang sedang login' });
  }

  for (const doc of snapshot.docs) {
    await doc.ref.update({ is_login: false });
  }

  console.log('[NOTIF] Logout berhasil');

  res.json({
    notif: 'Logout berhasil',
  });
});

router.post('/register', async (req, res) => {
  const { nama, username, password, role } = req.body;
  if (!nama || !username || !password) {
    return res.status(400).json({ message: 'Nama, username, dan password wajib diisi' });
  }

  const cek = await db.collection('admin_parkir').where('username', '==', username).get();
  if (!cek.empty) {
    return res.status(409).json({ message: 'Username sudah dipakai' });
  }

  const docRef = await db.collection('admin_parkir').add({
    nama,
    username,
    password,
    role: role || 'admin',
    is_login: false
  });

  res.status(201).json({
    message: 'Akun berhasil dibuat',
    id_admin: docRef.id,
    nama,
    username,
    role: role || 'admin'
  });
});

router.get('/', async (req, res) => {
  const snapshot = await db.collection('admin_parkir').get();
  const data = snapshot.docs.map(doc => ({
    id_admin: doc.id,
    nama: doc.data().nama,
    username: doc.data().username,
    role: doc.data().role,
    is_login: doc.data().is_login
  }));
  res.json(data);
});

module.exports = router;
