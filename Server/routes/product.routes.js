const router = require("express").Router();
const verifyToken = require("../middlewares/verifyToken");
const verifyAdmin = require("../middlewares/verifyAdmin");

const {
  addProduct,
  getAllProductsRandom,
  searchProducts,
  getProducts,
  getSingleProduct,
  getCategories,
  getPopularCategories,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

/* =====================
   PRODUCT ROUTES
===================== */

// Add product (admin)
router.post("/products", verifyToken, verifyAdmin, addProduct);

// Get random products
router.get("/all-products", getAllProductsRandom);

// Search products
router.get("/products/search", searchProducts);

// Get products (all / category wise)
router.get("/products", getProducts);

// Get single product
router.get("/products/:id", getSingleProduct);

// Get categories
router.get("/categories", getCategories);

// Get popular categories
router.get("/popular-categories", getPopularCategories);

// Update product (admin)
router.put("/products/:id", verifyToken, verifyAdmin, updateProduct);

// Delete product (admin)
router.delete("/products/:id", verifyToken, verifyAdmin, deleteProduct);

module.exports = router;
