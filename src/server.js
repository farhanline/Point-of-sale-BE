const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const produkRoutes = require("./routes/produk.routes");
const authRoutes = require("./routes/auth.routes");
const transaksiRoutes = require("./routes/transaksi.routes");

app.use("/produk", produkRoutes);
app.use("/auth", authRoutes);
app.use("/transaksi", transaksiRoutes);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(
    `Server jalan di http://localhost:${PORT}`
  );
});