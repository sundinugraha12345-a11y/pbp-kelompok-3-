const { db } = require('../utils/firebase');

const authMiddleware = async (req, res, next) => {
  try {
    // 1. Cek header token
    const token = req.headers.token;
    if (token !== 'admin123') {
      return res.status(403).json({
        message: 'Akses ditolak. Token tidak valid.'
      });
    }

    // 2. Cek apakah masih ada admin yang sedang login di Firestore
    const snapshot = await db.collection('admin_parkir')
      .where('is_login', '==', true)
      .get();

    if (snapshot.empty) {
      return res.status(401).json({
        message: 'Akses ditolak. Kamu sudah logout, silakan login kembali.'
      });
    }

    // Lanjut ke controller kalau token valid & masih login
    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = authMiddleware;