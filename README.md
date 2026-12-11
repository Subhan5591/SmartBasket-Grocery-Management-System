# 🛒 SmartBasket – Grocery Management System

A modern online grocery shopping web application developed as part of the **Infosys Springboard Internship – Milestone 2**.

SmartBasket provides customers with a convenient digital shopping experience, including product browsing, barcode scanning, shopping cart management, checkout, demo payment options, and order tracking.

## 📌 Project Overview

SmartBasket is designed to simplify grocery shopping through an easy-to-use web application. Customers can explore grocery products, add items to their cart, place orders, and view their order history.

The application uses Firebase Authentication and Cloud Firestore for user authentication, order management, and inventory data.

## ✨ Key Features

- **User Authentication:** Customer registration and login.
- **Product Catalogue:** Browse grocery products and product categories.
- **Smart Scanner:** Barcode scanning functionality.
- **Shopping Cart:** Add products, manage quantities, and calculate totals.
- **Checkout System:** Customer details and order placement.
- **Demo Payment:** UPI QR simulation, Cash on Delivery demo, and simulated online payment.
- **Order Confirmation:** Display order ID and verified order amount.
- **Order History:** View previously placed orders.
- **Inventory Management:** Update product stock when orders are placed.
- **Firebase Integration:** Store application data in Cloud Firestore.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| Vite | Development server and build tool |
| Firebase Authentication | User authentication |
| Cloud Firestore | Database and order storage |
| CSS | User interface styling |
| ZXing Browser | Barcode scanning |
| JsBarcode | Barcode generation |
| QRCode | Demo UPI QR generation |
| Git & GitHub | Version control and collaboration |

## 📂 Project Structure

```text
SmartBasket-Grocery-Management-System/
│
├── public/
│   └── images/
│       └── products/
│
├── scripts/
│   └── seedProducts.js
│
├── src/
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── CartContext.jsx
│   │
│   ├── data/
│   │   └── products.js
│   │
│   ├── pages/
│   │   ├── AccountPage.jsx
│   │   ├── CartPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── OrderHistoryPage.jsx
│   │   ├── ProductsPage.jsx
│   │   ├── ScannerPage.jsx
│   │   └── SignUpPage.jsx
│   │
│   ├── services/
│   │   ├── authService.js
│   │   ├── orderService.js
│   │   └── productService.js
│   │
│   ├── firebase.js
│   ├── main.jsx
│   └── index.css
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- Git
- Visual Studio Code
- Firebase project

### 1. Clone the repository

```bash
git clone https://github.com/Subhan5591/SmartBasket-Grocery-Management-System.git
```

### 2. Open the project folder

```bash
cd SmartBasket-Grocery-Management-System
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure Firebase

Create a `.env` file in the project root using `.env.example` as a template.

Fill in the Firebase configuration values required by the project.

Enable Firebase Authentication and Cloud Firestore in your Firebase project. Configure Firestore security rules before using the application.

**Important:** Never upload `.env` files or Firebase Admin SDK private keys to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open the localhost URL displayed in your terminal.

## 🏗️ Build for Production

To create a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## 💳 Payment Information

SmartBasket currently demonstrates payment workflows for project purposes.

Available demo payment methods:

- Demo UPI QR
- Cash on Delivery (Demo)
- Simulated Online Payment (Demo)

**Note:** These demo payment methods do not process real financial transactions.

## 🔐 Security Notes

- Environment variables must remain private.
- Firebase Admin SDK credentials must never be committed.
- Firestore security rules should restrict access to authorized users.
- Product and inventory administration should use trusted permissions.

## 👥 Project Information

**Project Name:** SmartBasket – Grocery Management System

**Program:** Infosys Springboard Internship

**Milestone:** Milestone 2

**Project Type:** Online Grocery Shopping Web Application

**Repository:** [SmartBasket-Grocery-Management-System](https://github.com/Subhan5591/SmartBasket-Grocery-Management-System)

## 🚀 Future Enhancements

- Real payment gateway integration.
- Admin dashboard for product and inventory management.
- Improved order tracking.
- Enhanced product search and filtering.
- Deployment to a cloud hosting platform.

---

**Developed as part of the Infosys Springboard Internship – Milestone 2.**
