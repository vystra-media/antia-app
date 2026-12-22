import dashboardRoutes from './routes/dashboardRoutes.js';
import feedbackRoutes, { orderFeedbackRouter } from './routes/feedbackRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import productRoutes from './routes/productRoutes.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js'; 
import paymentRoutes from './routes/paymentRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import branchRoutes from './routes/branchRoutes.js';
import ensureSchema from './utils/ensureSchema.js';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();
const app = express();

// CORS Setup (Vercel URL added)
app.use(cors({
  origin: [
    'http://localhost:5173', 
    'http://127.0.0.1:5173', 
    'https://antia-app.vercel.app' // Aapka Live Frontend
  ],
  credentials: true
}));

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/catalogue', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/offers', offerRoutes);
app.use('/api/v1/enquiries', enquiryRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/branches', branchRoutes);
app.use('/api/v1/leads', leadRoutes);

// Serve uploaded files statically
const __dirname = path.resolve();
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

app.get('/', (req, res) => {
  res.json({ message: 'Antia Backend API is running successfully!' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
// Database mein nayi cheez jod kar server chalu karo. Fail ho to bhi server chale.
ensureSchema()
  .catch((error) => console.error('SCHEMA UPDATE FAILED:', error))
  .finally(() => app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)));