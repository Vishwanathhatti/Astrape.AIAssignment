import Item from "../models/item.model.js";

// @desc Get all items with filters
export const getItems = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, sort, featured, search } = req.query;
    let query = {};
    
    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }
    
    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    
    // Featured filter
    if (featured === 'true') {
      query.featured = true;
    }
    
    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let items = Item.find(query);
    
    // Sorting
    if (sort) {
      switch (sort) {
        case 'price-asc':
          items = items.sort({ price: 1 });
          break;
        case 'price-desc':
          items = items.sort({ price: -1 });
          break;
        case 'newest':
          items = items.sort({ createdAt: -1 });
          break;
        case 'oldest':
          items = items.sort({ createdAt: 1 });
          break;
        case 'name-asc':
          items = items.sort({ name: 1 });
          break;
        case 'name-desc':
          items = items.sort({ name: -1 });
          break;
        default:
          items = items.sort({ createdAt: -1 }); // Default to newest
      }
    } else {
      items = items.sort({ createdAt: -1 }); // Default to newest
    }

    const results = await items;
    res.json(results);
  } catch (err) {
    console.error('Error fetching items:', err);
    res.status(500).json({ message: "Failed to fetch items", error: err.message });
  }
};

// @desc Get single item
export const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    console.error('Error fetching item:', err);
    res.status(500).json({ message: "Failed to fetch item", error: err.message });
  }
};

// @desc Get featured items
export const getFeaturedItems = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const items = await Item.find({ featured: true })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    res.json(items);
  } catch (err) {
    console.error('Error fetching featured items:', err);
    res.status(500).json({ message: "Failed to fetch featured items", error: err.message });
  }
};

// @desc Create item (Admin only)
export const createItem = async (req, res) => {
  try {
    const { name, description, price, category, image, stock, featured } = req.body;
    
    // Validation
    if (!name || !price || !category) {
      return res.status(400).json({ 
        message: "Missing required fields: name, price, and category are required" 
      });
    }
    
    if (price <= 0) {
      return res.status(400).json({ 
        message: "Price must be greater than 0" 
      });
    }
    
    if (stock !== undefined && stock < 0) {
      return res.status(400).json({ 
        message: "Stock cannot be negative" 
      });
    }
    
    // Create item with validated data
    const itemData = {
      name: name.trim(),
      description: description?.trim() || '',
      price: parseFloat(price),
      category: category.trim(),
      image: image?.trim() || undefined,
      stock: parseInt(stock) || 0,
      featured: Boolean(featured)
    };
    
    const item = await Item.create(itemData);
    res.status(201).json(item);
  } catch (err) {
    console.error('Error creating item:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        message: "Validation error", 
        errors: Object.values(err.errors).map(e => e.message) 
      });
    }
    res.status(500).json({ message: "Failed to create item", error: err.message });
  }
};

// @desc Update item (Admin only)
export const updateItem = async (req, res) => {
  try {
    const { name, description, price, category, image, stock, featured } = req.body;
    
    // Check if item exists
    const existingItem = await Item.findById(req.params.id);
    if (!existingItem) {
      return res.status(404).json({ message: "Item not found" });
    }
    
    // Validation
    if (price !== undefined && price <= 0) {
      return res.status(400).json({ 
        message: "Price must be greater than 0" 
      });
    }
    
    if (stock !== undefined && stock < 0) {
      return res.status(400).json({ 
        message: "Stock cannot be negative" 
      });
    }
    
    // Prepare update data
    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (price !== undefined) updateData.price = parseFloat(price);
    if (category !== undefined) updateData.category = category.trim();
    if (image !== undefined) updateData.image = image.trim() || undefined;
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (featured !== undefined) updateData.featured = Boolean(featured);
    
    const item = await Item.findByIdAndUpdate(req.params.id, updateData, { 
      new: true, 
      runValidators: true 
    });
    
    res.json(item);
  } catch (err) {
    console.error('Error updating item:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        message: "Validation error", 
        errors: Object.values(err.errors).map(e => e.message) 
      });
    }
    res.status(500).json({ message: "Failed to update item", error: err.message });
  }
};

// @desc Delete item (Admin only)
export const deleteItem = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }
    res.json({ message: "Item removed successfully" });
  } catch (err) {
    console.error('Error deleting item:', err);
    res.status(500).json({ message: "Failed to delete item", error: err.message });
  }
};
