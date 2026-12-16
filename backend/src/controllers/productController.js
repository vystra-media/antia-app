import prisma from '../utils/prisma.js';

export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const category = await prisma.category.create({ data: { name } });
    res.status(201).json({ success: true, data: category });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const createProduct = async (req, res) => {
  try {
    const { categoryId, name, description, material } = req.body;
    let imageUrl = null;
    if (req.file) {
      imageUrl = `https://antia-backend-avga.onrender.com/uploads/${req.file.filename}`;
    }
    const product = await prisma.product.create({
      data: { categoryId, name, description, material, imageUrl }
    });
    res.status(201).json({ success: true, data: product });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

export const getProducts = async (req, res) => {
  try {
    const { categoryId } = req.query;
    const filter = categoryId ? { categoryId } : {};
    let products = await prisma.product.findMany({
      where: filter, include: { category: true }
    });

    // Purani images ka URL fix
    products = products.map(product => {
      if (product.imageUrl) {
        let cleanPath = product.imageUrl.replace('http://localhost:5000', '').replace('https://antia-backend-avga.onrender.com', '');
        product.imageUrl = `https://antia-backend-avga.onrender.com${cleanPath}`;
      }
      return product;
    });

    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// FIXED: Delete Product with all dependencies
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 1. Pehle dependencies delete karo
    await prisma.orderItem.deleteMany({ where: { productId: id } });
    await prisma.enquiry.deleteMany({ where: { productId: id } });
    
    // 2. Phir main product delete karo
    await prisma.product.delete({ where: { id: id } });
    
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) { 
    console.error("DELETE PRODUCT ERROR:", error); // Render logs mein dikhega
    res.status(500).json({ message: error.message }); 
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { name, description, material, categoryId } = req.body;
    let updateData = { name, description, material, categoryId };
    
    if (req.file) {
      updateData.imageUrl = `https://antia-backend-avga.onrender.com/uploads/${req.file.filename}`;
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: updateData
    });
    res.status(200).json({ success: true, data: product });
  } catch (error) { res.status(500).json({ message: error.message }); }
};