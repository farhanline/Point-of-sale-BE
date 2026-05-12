let users = [
  {
    id: 1,
    username: "admin",
    email: "admin@gmail.com",
    password: "123",
    saldo: 999999,
    role: "admin"
  },

  {
    id: 2,
    username: "seva",
    email: "seva@gmail.com",
    password: "123",
    saldo: 100000,
    role: "buyer"
  }
];

// ==============================
// REGISTER
// ==============================
exports.register = (req, res) => {

  const {
    username,
    email,
    password
  } = req.body;

  if (!username || !email || !password) {

    return res.status(400).json({
      success: false,
      message: "Data belum lengkap"
    });

  }

  const isExist = users.find(
    u => u.email === email
  );

  if (isExist) {

    return res.status(400).json({
      success: false,
      message: "Email sudah digunakan"
    });

  }

  const newUser = {

    id: users.length + 1,

    username,

    email,

    password,

    saldo: 0,

    role: "buyer"

  };

  users.push(newUser);

  res.json({
    success: true,
    message: "Register berhasil",
    data: newUser
  });

};

// ==============================
// LOGIN
// ==============================
exports.login = (req, res) => {

  const { username, password } = req.body;

  const user = users.find(
    u =>
      u.username === username &&
      u.password === password
  );

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Username atau password salah"
    });
  }

  res.json({
  success: true,
  message: "Login berhasil",

  data: {
    token: "123456",

    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      saldo: user.saldo,
      role: user.role
    }
  }
});

};

exports.getUser = (req, res) => {

  const { id } = req.params;

  const user = users.find(
    u => u.id == id
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User tidak ditemukan"
    });
  }

  res.json({
    success: true,
    data: user
  });
};

exports.topupSaldo = (req, res) => {

  const { userId, nominal } = req.body;

  const user = users.find(
    u => u.id == userId
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User tidak ditemukan"
    });
  }

  if (!nominal || nominal <= 0) {
    return res.status(400).json({
      success: false,
      message: "Nominal tidak valid"
    });
  }

  user.saldo += Number(nominal);

  res.json({
    success: true,
    message: "Top up berhasil",

    data: {
      saldo: user.saldo
    }
  });
};

exports.users = users;