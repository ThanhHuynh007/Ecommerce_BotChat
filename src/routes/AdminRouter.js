const express = require("express");
const { authMiddleWare } = require("../middleware/authMiddleware");
const UserController = require("../controller/UserController");
const ProductController = require("../controller/ProductController");
const OrderController = require("../controller/OrderController");

const router = express.Router();

router.post("/sign-in", UserController.loginAdmin);

router.use(authMiddleWare);

// User management
router.get("/users", UserController.getAllUser);
router.get("/users/:id", UserController.getDetailsUser);
router.delete("/users/:id", UserController.deleteUser);
router.post("/users/delete-many", UserController.deleteMany);

// Product management
router.get("/products", ProductController.getAllProduct);
router.post("/products", ProductController.createProduct);
router.put("/products/:id", ProductController.updateProduct);
router.delete("/products/:id", ProductController.deleteProduct);
router.post("/products/delete-many", ProductController.deleteMany);
router.get("/products/types", ProductController.getAllType);
router.post("/products/types", ProductController.createProductType);

// Order management
router.get("/orders", OrderController.getAllOrder);
router.get("/orders/:id", OrderController.getDetailsOrder);
router.post("/orders/cancel", OrderController.cancelOrderDetails);

module.exports = router;
