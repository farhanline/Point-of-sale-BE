ALTER TABLE transaksi
  ADD COLUMN metode_pembayaran VARCHAR(20) DEFAULT 'cash' AFTER total,
  ADD COLUMN bayar INT DEFAULT NULL AFTER metode_pembayaran,
  ADD COLUMN kembalian INT DEFAULT NULL AFTER bayar;
