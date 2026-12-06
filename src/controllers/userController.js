/** @format */

function handleUserData(req, res) {
  res.status(200).json({
    success: true,
    message: "here is the user data",
  });
}

function handleUserSignup(req, res) {
  const data = req.body;
  return res.status(201).json({ status: "success", data: data });
}

module.exports = { handleUserData, handleUserSignup };
