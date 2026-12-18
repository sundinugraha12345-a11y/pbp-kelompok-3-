module.exports = (req, res, next) => {
  const waktu = new Date().toLocaleString('id-ID');
  console.log(`[LOG] ${req.method} ${req.url} - ${waktu}`);
  next();
};