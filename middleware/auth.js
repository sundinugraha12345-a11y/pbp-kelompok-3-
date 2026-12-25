const { db } = require('../utils/firebase');

const authMiddleware = async (req, res, next) => {
  try {
    // Cek langsung ke Firestore apakah ada admin yang sedang login
    const snapshot = await db.collection('admin_parkir')
      .where('is_login', '==', true)
      .get();

    if (snapshot.empty) {
      return res.status(401).json({
        message: 'Akses ditolak. Kamu sudah logout, silakan login kembali.'
      });
    }

    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = authMiddleware;