import Order from "../models/order.model.js";
import Cart from "../models/cart.model.js";
import Item from "../models/item.model.js";
import Address from "../models/address.model.js";

// @desc Place new order
export const placeOrder = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.item");
    if (!cart || cart.items.length === 0) return res.status(400).json({ message: "Cart is empty" });

    // Find the user's default address
    const defaultAddress = await Address.findOne({ 
      user: req.user._id, 
      isDefault: true 
    });
    
    if (!defaultAddress) {
      return res.status(400).json({ 
        message: "No default address found. Please add a default address before placing an order.",
        code: "NO_DEFAULT_ADDRESS"
      });
    }

    // Check stock availability for all items before processing the order
    const stockErrors = [];
    for (const cartItem of cart.items) {
      if (cartItem.item.stock < cartItem.quantity) {
        stockErrors.push({
          itemName: cartItem.item.name,
          requested: cartItem.quantity,
          available: cartItem.item.stock
        });
      }
    }

    // If there are stock issues, return error with details
    if (stockErrors.length > 0) {
      return res.status(400).json({
        message: "Insufficient stock for some items",
        stockErrors: stockErrors
      });
    }

    const orderItems = cart.items.map(i => ({
      item: i.item._id,
      quantity: i.quantity,
      price: i.item.price
    }));

    const totalAmount = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    // Create the order
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress: defaultAddress._id,
      totalAmount
    });

    // Update stock for each item (now safe to do so)
    for (const orderItem of orderItems) {
      await Item.findByIdAndUpdate(orderItem.item, { $inc: { stock: -orderItem.quantity } });
    }

    // Clear cart after successful order
    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc Get user orders
export const getOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate("items.item shippingAddress");
  res.json(orders);
};

// @desc Get single order
export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate("items.item shippingAddress");
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
};

// @desc Update order status (Admin only)
export const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });

  order.status = status;
  await order.save();
  res.json(order);
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("items.item")
      .populate("shippingAddress")
      .populate("user", "name email");
    
    // Debug info (can be removed in production)
    console.log("Fetched orders:", orders.length);
    if (orders.length > 0) {
      console.log("First order user:", orders[0].user?.name || 'No user');
      console.log("First order shippingAddress:", orders[0].shippingAddress ? 'Has address' : 'No address');
    }
    
    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

// @desc Get daily earnings (Admin only)
export const getDailyEarnings = async (req, res) => {
  try {
    const { days = 30 } = req.query; // Default to last 30 days
    
    // Calculate the start date
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    startDate.setHours(0, 0, 0, 0); // Start of day
    
    // Aggregate orders by day
    const dailyEarnings = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $ne: "Cancelled" } // Exclude cancelled orders
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" }
          },
          totalEarnings: { $sum: "$totalAmount" },
          orderCount: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 }
      },
      {
        $project: {
          _id: 0,
          date: {
            $dateFromParts: {
              year: "$_id.year",
              month: "$_id.month",
              day: "$_id.day"
            }
          },
          earnings: "$totalEarnings",
          orders: "$orderCount"
        }
      }
    ]);

    // Fill in missing days with zero earnings
    const result = [];
    const currentDate = new Date(startDate);
    const endDate = new Date();
    
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const existingData = dailyEarnings.find(item => 
        item.date.toISOString().split('T')[0] === dateStr
      );
      
      result.push({
        date: dateStr,
        earnings: existingData ? existingData.earnings : 0,
        orders: existingData ? existingData.orders : 0
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }

    res.json({
      success: true,
      data: result,
      totalDays: parseInt(days),
      totalEarnings: result.reduce((sum, day) => sum + day.earnings, 0),
      totalOrders: result.reduce((sum, day) => sum + day.orders, 0)
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: "Failed to fetch daily earnings",
      error: error.message 
    });
  }
};


