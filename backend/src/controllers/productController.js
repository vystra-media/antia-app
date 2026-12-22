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
      imageUrl = req.file.path; // Cloudinary URL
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
    const filter = { isActive: true, ...(categoryId ? { categoryId } : {}) };
    const products = await prisma.product.findMany({
      where: filter, include: { category: true }
    });
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

// Order/enquiry/offer mein use hua product sirf chhupate hain, taaki purana record na mite
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const used = await Promise.all([
      prisma.orderItem.count({ where: { productId: id } }),
      prisma.enquiry.count({ where: { productId: id } }),
      prisma.offer.count({ where: { productId: id } }),
    ]);
    if (used.some(n => n > 0)) {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
    } else {
      await prisma.product.delete({ where: { id } });
    }
    res.status(200).json({ success: true, message: 'Product removed from catalogue' });
  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { name, description, material, categoryId } = req.body;
    let updateData = { name, description, material, categoryId };

    if (req.file) {
      updateData.imageUrl = req.file.path; // Cloudinary URL
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: updateData
    });
    res.status(200).json({ success: true, data: product });
  } catch (error) { res.status(500).json({ message: error.message }); }
};