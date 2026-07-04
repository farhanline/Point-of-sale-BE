const db = require("../config/db");
const { isShiftOpen } = require("./shift.controller");

let dataTransaksi = [];
let dataHold = [];
let dataHistory = [];

exports.createTransaksi = (req, res) => {
  if (!isShiftOpen()) {
    return res.status(400).json({
      success: false,
      message: "Kasir belum dibuka. Buka shift terlebih dahulu."
    });
  }

  const { items, bayar, metode_pembayaran } = req.body;

  const METODE_VALID = ["cash", "qris", "dana", "gopay", "ovo"];
  const metode = (metode_pembayaran || "cash").toLowerCase();

  if (!METODE_VALID.includes(metode)) {
    return res.status(400).json({
      success: false,
      message: "Metode pembayaran tidak valid"
    });
  }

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

        const subtotal = produk.harga * item.qty;
        total += subtotal;

        detail.push({
          id: produk.id,
          nama: produk.nama,
          harga: produk.harga,
          qty: item.qty,
          subtotal
        });

        selesai++;

        if (selesai === items.length) {
          let uangBayar;
          let kembalian;

          if (metode === "cash") {
            uangBayar = Number(bayar);

            if (uangBayar < total) {
              return res.status(400).json({
                success: false,
                message: "Uang kurang"
              });
            }

            kembalian = uangBayar - total;
          } else {
            uangBayar = total;
            kembalian = 0;
          }

          items.forEach((item2) => {
            db.query(
              "UPDATE produk SET stok = stok - ? WHERE id=?",
              [item2.qty, item2.id]
            );
          });

          db.query(
            "INSERT INTO transaksi (total, metode_pembayaran, bayar, kembalian) VALUES (?, ?, ?, ?)",
            [total, metode, uangBayar, kembalian],
            (insertErr) => {
              if (insertErr) {
                db.query(
                  "INSERT INTO transaksi (total) VALUES (?)",
                  [total],
                  () => {}
                );
              }
            }
          );

          const transaksi = {
            id: dataTransaksi.length + 1,
            items: detail,
            total,
            bayar: uangBayar,
            kembalian,
            metode_pembayaran: metode
          };

          db.query(
            `INSERT INTO history_transaksi (total, bayar, kembalian) VALUES (?, ?, ?)`,
            [total, uangBayar, kembalian],
            () => {}
          );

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

exports.holdTransaksi = (req, res) => {
  const { items } = req.body || {};

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Item tidak boleh kosong"
    });
  }

  const fixedItems = [];
  let processed = 0;
  let hasError = false;

  items.forEach((item) => {
    db.query(
      "SELECT * FROM produk WHERE id=?",
      [item.id],
      (err, result) => {
        if (hasError) return;

        if (err) {
          hasError = true;
          return res.status(500).json({
            success: false,
            message: err.message
          });
        }

        if (result.length === 0) {
          hasError = true;
          return res.status(404).json({
            success: false,
            message: `Produk id ${item.id} tidak ditemukan`
          });
        }

        const produk = result[0];
        const qty = Number(item.qty);

        fixedItems.push({
          id: produk.id,
          nama: produk.nama,
          harga: produk.harga,
          qty,
          subtotal: produk.harga * qty
        });

        processed++;

        if (processed === items.length && !hasError) {
          const hold = {
            id: dataHold.length + 1,
            items: fixedItems,
            total: fixedItems.reduce((sum, i) => sum + i.subtotal, 0),
            createdAt: new Date().toISOString()
          };

          dataHold.push(hold);

          res.json({
            success: true,
            message: "Transaksi di-hold",
            data: hold
          });
        }
      }
    );
  });
};

exports.getHold = (req, res) => {
  res.json({
    success: true,
    data: dataHold
  });
};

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
  dataHold.splice(index, 1);

  res.json({
    success: true,
    data: hold
  });
};

exports.getHistory = (req, res) => {
  db.query(
    "SELECT * FROM transaksi ORDER BY created_at DESC LIMIT 100",
    (err, result) => {
      if (err) {
        return res.json({
          success: true,
          data: dataHistory
        });
      }

      res.json({
        success: true,
        data: result
      });
    }
  );
};

exports.getAllTransaksi = (req, res) => {
  res.json({
    success: true,
    data: dataTransaksi
  });
};

exports.getKas = (req, res) => {
  db.query(
    `SELECT COALESCE(SUM(total), 0) AS kas
     FROM transaksi
     WHERE DATE(created_at) = CURDATE()`,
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

exports.getDashboard = (req, res) => {
  const now = new Date();
  const tanggal = now.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  db.query(
    `SELECT
       COUNT(*) AS jumlah_transaksi,
       COALESCE(SUM(total), 0) AS pemasukan
     FROM transaksi
     WHERE DATE(created_at) = CURDATE()`,
    (err, summary) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message
        });
      }

      db.query(
        `SELECT id, total, metode_pembayaran, bayar, kembalian, created_at
         FROM transaksi
         WHERE DATE(created_at) = CURDATE()
         ORDER BY created_at DESC`,
        (err2, transaksiHariIni) => {
          if (err2) {
            return res.status(500).json({
              success: false,
              message: err2.message
            });
          }

          res.json({
            success: true,
            data: {
              tanggal,
              tanggalIso: now.toISOString().split("T")[0],
              catatanHarian: `Pemasukan pada hari ini, ${tanggal}`,
              jumlahTransaksi: summary[0].jumlah_transaksi || 0,
              pemasukanHariIni: summary[0].pemasukan || 0,
              transaksiHariIni: transaksiHariIni || [],
              resetInfo: "Total kas direset otomatis setiap pukul 00:00"
            }
          });
        }
      );
    }
  );
};
