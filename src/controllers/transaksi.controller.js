const db = require("../config/db");

// DATA SEMENTARA
let dataTransaksi = [];
let dataHold = [];
let dataHistory = [];


// =======================================
// CREATE TRANSAKSI
// =======================================
exports.createTransaksi = (req, res) => {

  const { items, bayar } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Item tidak boleh kosong"
    });
  }

  let total = 0;
  let detail = [];

  let selesai = 0;

  items.forEach((item) => {

    db.query(
      "SELECT * FROM produk WHERE id=?",
      [item.id],
      (err, result) => {

        if (err) {
          return res.status(500).json({
            success: false,
            message: err.message
          });
        }

        if (result.length === 0) {
          return res.status(404).json({
            success: false,
            message: "Produk tidak ditemukan"
          });
        }

        const produk = result[0];

        if (produk.stok < item.qty) {
          return res.status(400).json({
            success: false,
            message: `Stok ${produk.nama} tidak cukup`
          });
        }

        const subtotal =
          produk.harga * item.qty;

        total += subtotal;

        detail.push({
          id: produk.id,
          nama: produk.nama,
          harga: produk.harga,
          qty: item.qty,
          subtotal
        });

        selesai++;

        // JIKA SEMUA PRODUK SUDAH DICEK
        if (selesai === items.length) {

          const uangBayar = Number(bayar);

          if (uangBayar < total) {
            return res.status(400).json({
              success: false,
              message: "Uang kurang"
            });
          }

          const kembalian =
            uangBayar - total;

          // KURANGI STOK
          items.forEach((item2) => {

            db.query(
              "UPDATE produk SET stok = stok - ? WHERE id=?",
              [item2.qty, item2.id]
            );

          });

          // TAMBAH KAS
          db.query(
  "INSERT INTO transaksi (total) VALUES (?)",
  [total]
);

          const transaksi = {

            id: dataTransaksi.length + 1,

            items: detail,

            total,

            bayar: uangBayar,

            kembalian

          };

          dataTransaksi.push(transaksi);

          dataHistory.push(transaksi);

          res.json({

            success: true,

            message: "Transaksi berhasil",

            data: transaksi

          });

        }

      }
    );

  });

};


// =======================================
// HOLD TRANSAKSI
// =======================================
exports.holdTransaksi = (req, res) => {

  const { items } = req.body || {};

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Item tidak boleh kosong"
    });
  }

const itemsFix = items.map(item => {

  return {
    id: Number(item.id),
    nama: item.nama,
    harga: Number(item.harga),
    qty: Number(item.qty),
    subtotal:
      Number(item.harga) * Number(item.qty)
  };

});

const hold = {

  id: dataHold.length + 1,

  items: itemsFix

};

  dataHold.push(hold);

  res.json({
    success: true,
    message: "Transaksi di-hold",
    data: hold
  });

};


// =======================================
// GET HOLD
// =======================================
exports.getHold = (req, res) => {

  res.json({
    success: true,
    data: dataHold
  });

};

// =======================================
// RECALL HOLD
// =======================================
exports.recallHold = (req, res) => {

  const { id } = req.params;

  const index = dataHold.findIndex(
    item => item.id == id
  );

  if (index === -1) {

    return res.status(404).json({
      success: false,
      message: "Hold tidak ditemukan"
    });

  }

  const hold = dataHold[index];

  // HAPUS DARI HOLD
  dataHold.splice(index, 1);

  res.json({
    success: true,
    data: hold
  });

};


// =======================================
// HISTORY
// =======================================
exports.getHistory = (req, res) => {

  res.json({
    success: true,
    data: dataHistory
  });

};


// =======================================
// GET TRANSAKSI
// =======================================
exports.getAllTransaksi = (req, res) => {

  res.json({
    success: true,
    data: dataTransaksi
  });

};


// =======================================
// GET KAS
// =======================================
exports.getKas = (req, res) => {

  db.query(
    "SELECT SUM(total) AS kas FROM transaksi",
    (err, result) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      res.json({
        success: true,
        kas: result[0].kas || 0
      });

    }
  );

};