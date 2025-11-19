const express = require("express");
const AddressController = require("../controller/AddressController");
const { authUserMiddleWare } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/:userId", authUserMiddleWare, AddressController.createAddress);
router.get("/:userId", authUserMiddleWare, AddressController.getAddresses);
router.put("/:userId/:addressId", authUserMiddleWare, AddressController.updateAddress);
router.delete("/:userId/:addressId", authUserMiddleWare, AddressController.deleteAddress);
router.patch(
  "/:userId/:addressId/default",
  authUserMiddleWare,
  AddressController.setDefaultAddress
);

module.exports = router;
