// const UserRouter = require('./UserRouter')
// const ProductRouter = require('./ProductRouter')
// const ChatBotRouter = require('./ChatBotRouter');
// const OrderRouter = require('./OrderRouter')

// const routes = (app) => {
//     app.use('/api/user', UserRouter)
//     app.use('/api/product', ProductRouter)
//     app.use('/api/chatbot', ChatBotRouter);
//     app.use('/api/order', OrderRouter)
// }

// module.exports = routes

const express = require("express");
const UserRouter = require("./UserRouter");
const ProductRouter = require("./ProductRouter");
const OrderRouter = require("./OrderRouter");
const PaymentRouter = require("./PaymentRouter");
const ChatbotRouter = require("./ChatBotRouter");
const AdminRouter = require("./AdminRouter");
const AddressRouter = require("./AddressRouter");

const router = express.Router();

router.use("/user", UserRouter);
router.use("/product", ProductRouter);
router.use("/order", OrderRouter);
router.use("/payment", PaymentRouter);
router.use("/chatbot", ChatbotRouter);
router.use("/admin", AdminRouter);
router.use("/address", AddressRouter);

module.exports = router;
