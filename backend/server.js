import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import jsPDF from 'jspdf';
import path from 'path';
import { fileURLToPath } from 'url';
import Stripe from 'stripe';
import autotable from 'jspdf-autotable';


const upload = multer();
const productPhotoUpload = multer({ dest: 'uploads/' });
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/ecommerce', { useNewUrlParser: true, useUnifiedTopology: true });

// Admin schema
const adminSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true }
});
const Admin = mongoose.model('Admin', adminSchema);

// User schema
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  name: String,
  phone: String,
  age: Number,
  gender: String,
  address: String,
  email: { type: String, unique: true, required: true },
  password: String,
  photo: Buffer,
  photoType: String,
});
const User = mongoose.model('User', userSchema);

// Product schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: Number,
  category: String,
  subcategory: String,
  photo: String,
  photos: [String],
  description: String,
  stock: { type: Number, default: 0 },
  discount: Number,
  colours: [
    {
      name: String,
      hex: String,
      photo: String
    }
  ],
  createdAt: { type: Date, default: Date.now }
});
const Product = mongoose.model('Product', productSchema);

// Contact schema
const contactSchema = new mongoose.Schema({
  name: String,
  email: String,
  message: String,
  date: { type: Date, default: Date.now }
});
const Contact = mongoose.model('Contact', contactSchema);

// Order schema
const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{ 
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productName: String,
    quantity: Number,
    finalPrice: Number,
    size: String,
    colour: String // Added colour field
  }],
  userDetails: {
    name: String,
    address: String,
    phone: String
  },
  paymentMethod: String,
  onlineMethod: String,
  total: Number,
  status: { type: String, default: 'Placed' },
  createdAt: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', orderSchema);

// Cart schema
const cartItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  quantity: Number,
  size: String,
  colour: String // Added colour field
});
const cartSchema = new mongoose.Schema({
  userId: String,
  items: [cartItemSchema]
});
const Cart = mongoose.model('Cart', cartSchema);

/* --- ADMIN & USER AUTH --- */
app.post('/api/admin/register', async (req, res) => {
  const { username, password } = req.body;
  const existingAdmin = await Admin.findOne({ username });
  if (existingAdmin) return res.status(400).send({ message: 'Admin already exists' });
  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = new Admin({ username, password: hashedPassword });
  await admin.save();
  res.send({ message: 'Admin registered' });
});

app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });
  if (!admin) return res.status(400).send({ message: 'Invalid credentials' });
  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) return res.status(400).send({ message: 'Invalid credentials' });
  const token = jwt.sign({ adminId: admin._id }, 'ADMIN_SECRET_KEY');
  res.send({ token, username: admin.username });
});

app.post('/api/register', async (req, res) => {
  const { username, name, phone, age, gender, address, email, password } = req.body;
  const existingEmail = await User.findOne({ email });
  if (existingEmail) return res.status(400).send({ message: 'Email already exists' });
  const existingUsername = await User.findOne({ username });
  if (existingUsername) return res.status(400).send({ message: 'Username already exists' });
  const existingPhone = await User.findOne({ phone });
  if (existingPhone) return res.status(400).send({ message: 'Phone number already exists' });
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ username, name, phone, age, gender, address, email, password: hashedPassword });
  await user.save();
  res.send({ message: 'User registered' });
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).send({ message: 'Invalid credentials' });
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).send({ message: 'Invalid credentials' });
  const token = jwt.sign({ userId: user._id }, 'SECRET_KEY');
  res.send({ token, username: user.username, userId: user._id });
});

/* --- PROFILE --- */
app.get('/api/profile/:userId', async (req, res) => {
  const user = await User.findById(req.params.userId).select('-password');
  if (!user) return res.status(404).send({ message: 'User not found' });
  res.send(user);
});

app.put('/api/profile/:userId', async (req, res) => {
  const { name, phone, age, gender, address } = req.body;
  if (phone) {
    const existingPhone = await User.findOne({ phone, _id: { $ne: req.params.userId } });
    if (existingPhone) return res.status(400).send({ message: 'Phone number already exists' });
  }
  const user = await User.findByIdAndUpdate(
    req.params.userId,
    { name, phone, age, gender, address },
    { new: true }
  ).select('-password');
  if (!user) return res.status(404).send({ message: 'User not found' });
  res.send(user);
});

/* --- CONTACT --- */
app.post('/api/contact', async (req, res) => {
  try {
    const contact = new Contact(req.body);
    await contact.save();
    res.status(200).json({ message: 'Contact saved!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* --- ORDER --- */
app.post('/api/orders', async (req, res) => {
  const { userId, items, userDetails, paymentMethod, onlineMethod, total } = req.body;

  // Fetch product names for each item
  const itemsWithNames = await Promise.all(items.map(async item => {
    let name = item.productName;
    if (!name && item.product) {
      const productDoc = await Product.findById(item.product);
      name = productDoc ? productDoc.name : 'Unnamed Product';
    }
    return {
      ...item,
      productName: name,
      colour: item.colour || 'N/A', // Ensure colour is included
      size: item.size || 'N/A', // Ensure size is included
    };
  }));

  const order = new Order({
    userId,
    items: itemsWithNames,
    userDetails,
    paymentMethod,
    onlineMethod,
    total
  });
  await order.save();
    if (paymentMethod === 'stripe' || paymentMethod === 'cod') {
  for (const item of itemsWithNames) {
    console.log('Reducing stock for product:', item.product, 'by', item.quantity);
    const updated = await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
    if (!updated) {
      console.log('Product not found or not updated:', item.product);
    } else {
      console.log('Updated product stock:', updated.stock);
    }
  }
}

  res.send({ message: 'Order placed', order });
});
// Place this FIRST
app.get('/api/orders/new', async (req, res) => {
  const orders = await Order.find({ status: 'Pending' }).sort({ createdAt: -1 });
  res.send(orders);
});


// Get order history for a user
app.get('/api/orders/:userId', async (req, res) => {
  const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
  res.send(orders);
});

// Get all orders (admin)
app.get('/api/orders', async (req, res) => {
  const orders = await Order.find().populate('userId').populate('items.product');
  res.send(orders);
});

// Update order status
app.patch('/api/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });



  res.send(order);
});

/* --- PDF BILL GENERATION (for reference, not used as endpoint) --- */
function generatePdfBill(order) {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setTextColor(123, 47, 242);
  doc.text('Order Bill', 105, 18, { align: 'center' });

  // User Details
  doc.setFontSize(12);
  doc.setTextColor(40, 40, 40);
  doc.text(`Name: ${order.userDetails.name}`, 14, 32);
  doc.text(`Address: ${order.userDetails.address}`, 14, 40);
  doc.text(`Phone: ${order.userDetails.phone}`, 14, 48);
  doc.text(`Payment: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.onlineMethod}`, 14, 56);

  // Table with jspdf-autotable
  autotable(doc, {
    startY: 65,
    head: [['S.No', 'Product', 'Colour', 'Qty', 'Price', 'Total']],
    body: order.items.map((item, idx) => [
      idx + 1,
      item.productName || item.product?.name,
      item.colour || '',                // <-- Show colour
      item.quantity,
      `₹${item.finalPrice}`,
      `₹${item.finalPrice * item.quantity}`
    ]),
    theme: 'grid',
    headStyles: { fillColor: [123, 47, 242], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 12, cellPadding: 3 }
  });

  // Total
  const finalY = doc.lastAutoTable.finalY || 80;
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text(`Total: ₹${order.total}`, 170, finalY + 12, { align: 'right' });

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text('Thank you for shopping with us!', 105, finalY + 24, { align: 'center' });

  doc.save('order-bill.pdf');
}

/* --- PROFILE PHOTO --- */
app.post('/api/profile/photo/:userId', upload.single('photo'), async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).send({ message: 'User not found' });
    if (!req.file) return res.status(400).send({ message: 'No file uploaded' });
    user.photo = req.file.buffer;
    user.photoType = req.file.mimetype;
    await user.save();
    res.send({ message: 'Photo uploaded' });
  } catch (err) {
    res.status(500).send({ message: 'Server error', error: err.message });
  }
});

app.get('/api/profile/photo/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user || !user.photo) return res.status(404).send();
    res.set('Content-Type', user.photoType);
    res.send(user.photo);
  } catch (err) {
    res.status(500).send();
  }
});

app.delete('/api/profile/photo/:userId', async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) return res.status(404).send({ message: 'User not found' });
  user.photo = undefined;
  user.photoType = undefined;
  await user.save();
  res.send({ message: 'Photo removed' });
});

/* --- PASSWORD --- */
app.post('/api/update-password', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).send({ message: 'Email not found' });
  const hashedPassword = await bcrypt.hash(password, 10);
  user.password = hashedPassword;
  await user.save();
  res.send({ message: 'Password updated' });
});

/* --- CART --- */
app.post('/api/cart', async (req, res) => {
  try {
    const { userId, productId, quantity, size, colour } = req.body;
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }
    const existing = cart.items.find(item => item.productId == productId && item.size == size);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.items.push({ productId, quantity, size, colour });
    }
    await cart.save();
    res.send(cart);
  } catch (err) {
    res.status(500).send({ message: 'Error adding to cart', error: err.message });
  }
});

app.put('/api/cart/:userId', async (req, res) => {
  try {
    const { items } = req.body;
    let cart = await Cart.findOne({ userId: req.params.userId });
    if (!cart) {
      cart = new Cart({ userId: req.params.userId, items: [] });
    }
    // Make sure each item includes colour
    cart.items = items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      size: item.size,
      colour: item.colour // <-- ENSURE THIS IS INCLUDED
    }));
    await cart.save();
    await cart.populate('items.productId');
    res.send(cart);
  } catch (err) {
    res.status(500).send({ message: 'Error updating cart', error: err.message });
  }
});

app.get('/api/cart/:userId', async (req, res) => {
  const cart = await Cart.findOne({ userId: req.params.userId }).populate('items.productId');
  res.send(cart || { items: [] });
});

/* --- PRODUCT CRUD --- */
app.post('/api/products', productPhotoUpload.array('photos', 20), async (req, res) => {
  try {
    const { name, price, category, subcategory, description, stock, discount, colours } = req.body;
    let photosArr = [];
    if (req.files && req.files.length > 0) {
      photosArr = req.files.map(f => `/uploads/${f.filename}`);
    }
    let coloursArr = [];
    if (colours) {
      coloursArr = typeof colours === 'string' ? JSON.parse(colours) : colours;
    }
    const product = new Product({
      name,
      price,
      category,
      subcategory,
      photos: photosArr,
      description,
      stock,
      discount,
      colours: coloursArr
    });
    await product.save();
    res.send(product);
  } catch (err) {
    res.status(500).send({ message: 'Error adding product', error: err.message });
  }
});

app.get('/api/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.send(products);
});

app.get('/api/products/category/:category', async (req, res) => {
  const products = await Product.find({ category: req.params.category }).sort({ createdAt: -1 });
  res.send(products);
});

app.get('/api/products/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).send({ message: 'Product not found' });
  res.send(product);
});

app.put('/api/products/:id', productPhotoUpload.single('photo'), async (req, res) => {
  try {
    const { name, price, category, subcategory, description, stock, discount, colours } = req.body;
    let update = { name, price, category, subcategory, description, stock, discount };
    if (req.file) {
      update.photo = `/uploads/${req.file.filename}`;
    }
    if (colours) {
      update.colours = typeof colours === 'string' ? JSON.parse(colours) : colours;
    }
    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!product) return res.status(404).send({ message: 'Product not found' });
    res.send(product);
  } catch (err) {
    res.status(500).send({ message: 'Error updating product', error: err.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).send({ message: 'Product not found' });
  res.send({ message: 'Product deleted' });
});

/* --- STATIC FILES --- */
app.use('/uploads', express.static('uploads'));

/* --- EMAIL CHECK --- */
app.post('/api/check-email', async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).send({ message: 'Email not found' });
  res.send({ message: 'Email exists' });
});
app.post('/api/create-stripe-session', async (req, res) => {
  const { items, user } = req.body;
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: items.map(item => ({
      price_data: {
        currency: 'inr',
        product_data: { name: item.name },
        unit_amount: item.amount,
      },
      quantity: item.quantity,
    })),
    mode: 'payment',
    success_url: 'http://localhost:4200/order-success', // Change to your success page
    cancel_url: 'http://localhost:4200/order-cancel',   // Change to your cancel page
    metadata: {
      userId: user.userId,
      userName: user.name,
      userPhone: user.phone
    }
  });
  res.json({ id: session.id });
});
/* --- SERVER START --- */
app.listen(3000, () => console.log('Server running on port 3000'));