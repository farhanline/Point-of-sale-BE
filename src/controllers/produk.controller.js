const db = require("../config/db");

// GET ALL PRODUK
exports.getAllProduk = (req, res) => {

  db.query(
    "SELECT * FROM produk",
    (err, result) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({
        success: true,
        data: result
      });

    }
  );

};


// SEARCH PRODUK
exports.searchProduk = (req, res) => {

  const { q } = req.query;

  db.query(
    "SELECT * FROM produk WHERE nama LIKE ?",
    [`%${q}%`],
    (err, result) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({
        success: true,
        data: result
      });

    }
  );

};


// CREATE PRODUK
exports.createProduk = (req, res) => {

  const {
    nama,
    harga,
    stok
  } = req.body;

  db.query(
    "INSERT INTO produk (nama, harga, stok) VALUES (?, ?, ?)",
    [nama, harga, stok],
    (err, result) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({
        success: true,
        message: "Produk berhasil ditambah"
      });

    }
  );

};


// UPDATE PRODUK
exports.updateProduk = (req, res) => {

  const { id } = req.params;

  const {
    nama,
    harga,
    stok
  } = req.body;

  db.query(
    "UPDATE produk SET nama=?, harga=?, stok=? WHERE id=?",
    [nama, harga, stok, id],
    (err, result) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({
        success: true,
        message: "Produk berhasil diupdate"
      });

    }
  );

};


// DELETE PRODUK
exports.deleteProduk = (req, res) => {

  const { id } = req.params;

  db.query(
    "DELETE FROM produk WHERE id=?",
    [id],
    (err, result) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({
        success: true,
        message: "Produk berhasil dihapus"
      });

    }
  );

};