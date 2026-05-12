const dataMember = [
  {
    id: 1,
    nama: "Seva",
    saldo: 100000
  },
  {
    id: 2,
    nama: "Fauzan",
    saldo: 50000
  }
];

exports.getAllMember = (req, res) => {

  res.json({
    success: true,
    data: dataMember
  });
};

// export data
exports.dataMember = dataMember;