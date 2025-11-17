const express = require("express");
const env = require("../config/env");
const router = express.Router();


router.get('/config', (req, res) => {
  return res.status(200).json({
    status: 'OK',
    data: env.client.id
  })
})


module.exports = router
