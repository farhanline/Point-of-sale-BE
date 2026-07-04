let currentShift = null;
let shiftHistory = [];

exports.isShiftOpen = () => !!currentShift;

exports.getCurrentShift = () => currentShift;

exports.getShiftStatus = (req, res) => {
  res.json({
    success: true,
    isOpen: !!currentShift,
    data: currentShift
  });
};

exports.openShift = (req, res) => {
  const { username, saldoAwal, catatan } = req.body;

  if (currentShift) {
    return res.status(400).json({
      success: false,
      message: "Shift masih terbuka. Tutup shift terlebih dahulu."
    });
  }

  currentShift = {
    id: shiftHistory.length + 1,
    username: username || "Kasir",
    saldoAwal: Number(saldoAwal) || 0,
    catatanBuka: catatan || "",
    openedAt: new Date().toISOString()
  };

  res.json({
    success: true,
    message: "Kasir berhasil dibuka",
    data: currentShift
  });
};

exports.closeShift = (req, res) => {
  const { catatan, pemasukanHariIni } = req.body;

  if (!currentShift) {
    return res.status(400).json({
      success: false,
      message: "Tidak ada shift yang sedang terbuka"
    });
  }

  const closed = {
    ...currentShift,
    closedAt: new Date().toISOString(),
    catatanTutup: catatan || "",
    pemasukanHariIni: Number(pemasukanHariIni) || 0
  };

  shiftHistory.unshift(closed);
  currentShift = null;

  res.json({
    success: true,
    message: "Kasir berhasil ditutup",
    data: closed
  });
};

exports.getShiftHistory = (req, res) => {
  res.json({
    success: true,
    data: shiftHistory
  });
};
