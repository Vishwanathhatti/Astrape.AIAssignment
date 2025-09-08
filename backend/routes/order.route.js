import express from "express";
import {
  placeOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
  getDailyEarnings
} from "../controllers/order.controller.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const orderRouter = express.Router();

// User Routes
orderRouter.post("/", protect, placeOrder);
orderRouter.get("/", protect, getOrders);

// Admin Routes (must come before parameterized routes)
orderRouter.get("/admin", protect, admin, getAllOrders);
orderRouter.get("/admin/daily-earnings", protect, admin, getDailyEarnings);
orderRouter.put("/:id/status", protect, admin, updateOrderStatus);

// User Routes (parameterized routes must come last)
orderRouter.get("/:id", protect, getOrderById);

export default orderRouter;
