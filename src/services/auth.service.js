const jwt = require('jsonwebtoken');

exports.login = ({ email, password }) => {

  // nanti diganti database
  if (email === "admin@gmail.com" && password === "123456") {

    const token = jwt.sign(
      { email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return {
      success: true,
      message: "Login berhasil",
      data: { token }
    };
  }

  return {
    success: false,
    message: "Email atau password salah"
  };
};