# Astrape AI - E-commerce Platform

A full-stack e-commerce platform built with React, Node.js, and MongoDB, featuring role-based access control for customers and administrators.

**GitHub Repository**: [https://github.com/Vishwanathhatti/Astrape.AIAssignment.git](https://github.com/Vishwanathhatti/Astrape.AIAssignment.git)

## 🚀 Tech Stack

### Frontend
- **React 18** - UI Framework
- **Redux Toolkit** - State Management
- **React Router** - Client-side Routing
- **Tailwind CSS** - Styling
- **Shadcn/ui** - UI Components
- **React Hook Form** - Form Management
- **Zod** - Schema Validation
- **Axios** - HTTP Client
- **Recharts** - Data Visualization
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime Environment
- **Express.js** - Web Framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password Hashing
- **CORS** - Cross-Origin Resource Sharing

## 📁 Project Structure

```
├── astrape-ai/                 # Frontend React Application
│   ├── src/
│   │   ├── components/         # Reusable UI Components
│   │   │   ├── admin/          # Admin-specific Components
│   │   │   └── ui/             # Base UI Components
│   │   ├── pages/              # Page Components
│   │   ├── redux/              # Redux Store & Slices
│   │   ├── hooks/              # Custom React Hooks
│   │   ├── utils/              # Utility Functions
│   │   └── lib/                # Library Configurations
│   ├── public/                 # Static Assets
│   └── package.json
├── backend/                    # Backend Node.js Application
│   ├── controllers/            # Route Controllers
│   ├── models/                 # Database Models
│   ├── routes/                 # API Routes
│   ├── middleware/             # Custom Middleware
│   ├── database/               # Database Configuration
│   └── package.json
└── README.md
```

## 🗄️ Database Models

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required),
  role: String (enum: ['user', 'admin'], default: 'user'),
  createdAt: Date,
  updatedAt: Date
}
```

### Item Model
```javascript
{
  name: String (required),
  description: String,
  price: Number (required),
  category: String (required),
  image: String,
  stock: Number (default: 0),
  featured: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Order Model
```javascript
{
  user: ObjectId (ref: 'User'),
  items: [{
    item: ObjectId (ref: 'Item'),
    quantity: Number
  }],
  shippingAddress: ObjectId (ref: 'Address'),
  totalAmount: Number,
  status: String (enum: ['Pending', 'Shipped', 'Delivered', 'Cancelled']),
  createdAt: Date,
  updatedAt: Date
}
```

### Address Model
```javascript
{
  user: ObjectId (ref: 'User'),
  fullName: String (required),
  street: String (required),
  city: String (required),
  state: String (required),
  postalCode: String (required),
  country: String (required),
  phone: String (required),
  isDefault: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Cart Model
```javascript
{
  user: ObjectId (ref: 'User'),
  items: [{
    item: ObjectId (ref: 'Item'),
    quantity: Number
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Role-Based Access Control

### User Roles
- **User (Customer)**: Can browse products, add to cart, place orders, manage addresses
- **Admin**: Can access admin dashboard, manage products, view orders, manage users

### Creating an Admin User
To create an admin user, follow these steps:

1. **Sign up a regular user** through the application's signup page (`/signup`)
2. **Access MongoDB** (either through MongoDB Compass, mongo shell, or your preferred MongoDB client)
3. **Find the user** in the `users` collection
4. **Update the role** from `"user"` to `"admin"`:
   ```javascript
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { role: "admin" } }
   )
   ```
5. **Restart the application** to ensure the changes take effect

### Access Control Implementation
- **Frontend**: `AdminRedirect` component automatically redirects admins to `/admin`
- **Backend**: `protect` and `admin` middleware protect routes
- **Authentication**: JWT tokens with role-based permissions

## 📱 Pages & Features

### Public Pages (All Users)
- **Home (`/`)**: Landing page with featured products
- **Products (`/items`)**: Product listing with filters and search
- **Product Detail (`/items/:id`)**: Individual product information
- **Login (`/login`)**: User authentication
- **Signup (`/signup`)**: User registration

### Customer Pages (Authenticated Users Only)
- **Cart (`/cart`)**: Shopping cart management
- **Orders (`/orders`)**: Order history
- **Order Detail (`/orders/:id`)**: Individual order details
- **Addresses (`/addresses`)**: Address management

### Admin Pages (Admin Users Only)
- **Admin Dashboard (`/admin`)**: 
  - Sales analytics with daily earnings chart
  - Order management with status updates
  - Product management (CRUD operations)
  - Customer overview

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   - Copy `env-example.txt` to `.env`
   - Configure the following variables:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/astrape-ai
   JWT_SECRET=your_jwt_secret_key
   NODE_ENV=development
   ```

4. **Start the server**
   ```bash
   npm start
   ```
   Server will run on `http://localhost:5000`

5. **Create an Admin User** (Optional)
   - Sign up a regular user through the application
   - Access MongoDB and update the user's role to "admin":
   ```javascript
   db.users.updateOne(
     { email: "your-admin-email@example.com" },
     { $set: { role: "admin" } }
   )
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd astrape-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Application will run on `http://localhost:5173`

## 🔌 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /signup` - User registration
- `POST /login` - User login
- `GET /me` - Get current user profile

### Item Routes (`/api/items`)
- `GET /` - Get all items (with filters: category, price, featured, search, sort)
- `GET /featured` - Get featured items
- `GET /:id` - Get single item
- `POST /` - Create item (Admin only)
- `PUT /:id` - Update item (Admin only)
- `DELETE /:id` - Delete item (Admin only)

### Order Routes (`/api/orders`)
- `GET /` - Get user orders
- `GET /admin/all` - Get all orders (Admin only)
- `GET /admin/daily-earnings` - Get daily earnings (Admin only)
- `POST /` - Create new order
- `PUT /:id/status` - Update order status (Admin only)

### Cart Routes (`/api/cart`)
- `GET /` - Get user cart
- `POST /add` - Add item to cart
- `PUT /update` - Update cart item quantity
- `DELETE /remove/:itemId` - Remove item from cart
- `DELETE /clear` - Clear entire cart

### Address Routes (`/api/addresses`)
- `GET /` - Get user addresses
- `POST /` - Create new address
- `PUT /:id` - Update address
- `DELETE /:id` - Delete address
- `PUT /:id/default` - Set as default address

## 🎯 Key Features

### Customer Features
- **Product Browsing**: Filter by category, price, featured status
- **Search**: Text search across product names and descriptions
- **Shopping Cart**: Add/remove items, quantity management
- **Order Management**: Place orders, track order status
- **Address Management**: Multiple addresses with default selection
- **Responsive Design**: Mobile-first approach

### Admin Features
- **Dashboard Analytics**: 
  - Daily earnings chart (7/30/90 days)
  - Total orders, customers, products
  - Recent orders overview
- **Product Management**:
  - Add/edit/delete products
  - Featured product toggle
  - Stock management
- **Order Management**:
  - View all orders
  - Update order status
  - Detailed order information
- **Customer Overview**: View customer details and order history

### Security Features
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Role-based Access**: Admin and user role separation
- **Input Validation**: Zod schema validation on frontend
- **Error Handling**: Comprehensive error handling and user feedback

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or local MongoDB instance
2. Configure environment variables for production
3. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment
1. Build the production bundle: `npm run build`
2. Deploy to platforms like Vercel, Netlify, or AWS S3

## 📊 Database Indexes

Recommended MongoDB indexes for optimal performance:
```javascript
// User collection
db.users.createIndex({ email: 1 }, { unique: true })

// Item collection
db.items.createIndex({ category: 1 })
db.items.createIndex({ featured: 1 })
db.items.createIndex({ price: 1 })

// Order collection
db.orders.createIndex({ user: 1 })
db.orders.createIndex({ status: 1 })
db.orders.createIndex({ createdAt: -1 })

// Address collection
db.addresses.createIndex({ user: 1 })
db.addresses.createIndex({ user: 1, isDefault: 1 })
```

## 🔧 Development Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 📝 Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/astrape-ai
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
JWT_EXPIRES_IN=1d
```

### Frontend
Update API base URL in `src/utils/api.js` if needed:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request
