let dataProduk = [
  { id: 1, nama: "Ayam Bakar Madu Dan Nasi", harga: 25000, stok: 100 },
  { id: 2, nama: "Ayam Bakar Pedas Dan Nasi", harga: 23000, stok: 100 },
  { id: 3, nama: "Ayam Bakar Original Dan Nasi", harga: 20000, stok: 100 },
  { id: 4, nama: "Es Teh Manis", harga: 5000, stok: 100 },
  { id: 5, nama: "Jus Jeruk", harga: 10000, stok: 100 },
  { id: 6, nama: "Es Coklat", harga: 12000, stok: 100 },
  {id: 7, nama: "Nasi Goreng Spesial", harga: 15000, stok: 100},
  {id: 8, nama: "Mie Goreng Ayam", harga: 12000, stok: 100},
  {id: 9, nama: "Sate Ayam Madura", harga: 20000, stok: 100},
  {id: 10, nama: "Sate Kambing", harga: 25000, stok: 100},
  {id: 11, nama: "Air Putih", harga : 2000, stok: 100},
];

exports.dataProduk = dataProduk;

exports.getAllProduk = (req, res) => {
  res.json({
    success: true,
    data: dataProduk
  });
};

exports.searchProduk = (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({
      success: false,
      message: "Query pencarian wajib diisi"
    });
  }

  const hasil = dataProduk.filter(item =>
    item.nama.toLowerCase().includes(q.toLowerCase())
  );

  res.json({
    success: true,
    data: hasil
  });
};

exports.createProduk = (req, res) => {
  const { nama, harga } = req.body || {};

  if (!nama || !harga) {
    return res.status(400).json({
      success: false,
      message: "Nama dan harga wajib diisi"
    });
  }

  const isExist = dataProduk.find(
    item => item.nama.toLowerCase() === nama.toLowerCase()
  );

  if (isExist) {
    return res.status(400).json({
      success: false,
      message: "Produk dengan nama tersebut sudah ada"
    });
  }

  const produkBaru = {
    id: dataProduk.length + 1,
    nama,
    harga,
    gambar: "..."
  };

  dataProduk.push(produkBaru);

  res.json({
    success: true,
    message: "Produk berhasil ditambahkan",
    data: produkBaru
  });
};


// ✏️ UPDATE PRODUK (TS007)
exports.updateProduk = (req, res) => {
  const { id } = req.params;
  const { nama, harga } = req.body || {};

  const produk = dataProduk.find(item => item.id == id);

  if (!produk) {
    return res.status(404).json({
      success: false,
      message: "Produk tidak ditemukan"
    });
  }

  if (nama) produk.nama = nama;
  if (harga) produk.harga = harga;

  res.json({
    success: true,
    message: "Produk berhasil diupdate",
    data: produk
  });
};


// ❌ DELETE PRODUK
exports.deleteProduk = (req, res) => {
  const { id } = req.params;

  const index = dataProduk.findIndex(item => item.id == id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Produk tidak ditemukan"
    });
  }

  const produkDihapus = dataProduk[index];

  dataProduk.splice(index, 1);

  res.json({
    success: true,
    message: "Produk berhasil dihapus",
    data: produkDihapus
  });
};