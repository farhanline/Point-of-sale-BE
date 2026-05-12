// 🔥 AMBIL DATA PRODUK
const { dataProduk } = require("./produk.controller");

// 🔥 AMBIL DATA USER
const { users } = require("./auth.controller");

// 🧱 DATA SEMENTARA (RAM)
let dataTransaksi = [];
let dataHold = [];
let dataHistory = [];


// =======================================
// 🧾 CREATE TRANSAKSI
// =======================================
exports.createTransaksi = (req, res) => {

  const {
    items,
    userId
  } = req.body;

  // =======================================
  // VALIDASI ITEM
  // =======================================
  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Item tidak boleh kosong"
    });
  }

  // =======================================
  // CEK USER
  // =======================================
  const user = users.find(
    u => u.id == userId
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User tidak ditemukan"
    });
  }

  let total = 0;
  let detail = [];

  // =======================================
  // CEK PRODUK & STOK
  // =======================================
  for (let item of items) {

    const produk = dataProduk.find(
      p => p.id == item.id
    );

    // produk tidak ditemukan
    if (!produk) {
      return res.status(404).json({
        success: false,
        message: `Produk ID ${item.id} tidak ditemukan`
      });
    }

    // stok habis
    if (produk.stok < item.qty) {
      return res.status(400).json({
        success: false,
        message: `Stok produk ${produk.nama} tidak cukup`
      });
    }

    // subtotal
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
  }

  // =======================================
  // VALIDASI SALDO
  // =======================================
  if (user.saldo < total) {
    return res.status(400).json({
      success: false,
      message: "Saldo tidak cukup"
    });
  }

  // =======================================
  // POTONG SALDO USER
  // =======================================
  user.saldo -= total;

  // =======================================
  // KURANGI STOK
  // =======================================
  for (let item of items) {

    const produk = dataProduk.find(
      p => p.id == item.id
    );

    produk.stok -= item.qty;
  }

  // =======================================
  // OBJECT TRANSAKSI
  // =======================================
  const transaksi = {

    id: dataTransaksi.length + 1,

    user: {
      id: user.id,
      username: user.username
    },

    items: detail,

    total,

    saldoSisa: user.saldo
  };

  // simpan transaksi
  dataTransaksi.push(transaksi);

  // simpan history
  dataHistory.push(transaksi);

  // =======================================
  // RESPONSE
  // =======================================
  res.json({
    success: true,
    message: "Transaksi berhasil",
    data: transaksi
  });

};


// =======================================
// 🧊 HOLD TRANSAKSI
// =======================================
exports.holdTransaksi = (req, res) => {

  const { items } = req.body || {};

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Item tidak boleh kosong"
    });
  }

  const hold = {
    id: dataHold.length + 1,
    items
  };

  dataHold.push(hold);

  res.json({
    success: true,
    message: "Transaksi di-hold",
    data: hold
  });

};


// =======================================
// 📦 GET SEMUA HOLD
// =======================================
exports.getHold = (req, res) => {

  res.json({
    success: true,
    data: dataHold
  });

};


// =======================================
// 🔄 RECALL HOLD
// =======================================
exports.recallHold = (req, res) => {

  const { id } = req.params;

  const index = dataHold.findIndex(
    item => item.id == id
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Data hold tidak ditemukan"
    });
  }

  const hold = dataHold[index];

  // hapus dari hold
  dataHold.splice(index, 1);

  res.json({
    success: true,
    message: "Hold berhasil dipanggil kembali",
    data: hold
  });

};


// =======================================
// ❌ DELETE HOLD
// =======================================
exports.deleteHold = (req, res) => {

  const { id } = req.params;

  const index = dataHold.findIndex(
    item => item.id == id
  );

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Data hold tidak ditemukan"
    });
  }

  const deleted = dataHold[index];

  dataHold.splice(index, 1);

  res.json({
    success: true,
    message: "Hold berhasil dihapus",
    data: deleted
  });

};


// =======================================
// 🔢 HITUNG ULANG TOTAL
// =======================================
exports.hitungTotal = (req, res) => {

  const { items } = req.body || {};

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Item tidak boleh kosong"
    });
  }

  let total = 0;
  let detail = [];

  for (let item of items) {

    const produk = dataProduk.find(
      p => p.id == item.id
    );

    if (!produk) {
      return res.status(404).json({
        success: false,
        message: `Produk ID ${item.id} tidak ditemukan`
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
  }

  res.json({
    success: true,
    total,
    data: detail
  });

};


// =======================================
// 📜 GET HISTORY
// =======================================
exports.getHistory = (req, res) => {

  res.json({
    success: true,
    data: dataHistory
  });

};


// =======================================
// 📦 GET ALL TRANSAKSI
// =======================================
exports.getAllTransaksi = (req, res) => {

  res.json({
    success: true,
    data: dataTransaksi
  });

};