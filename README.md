# Posture&Co

Posture&Co is an e-commerce website for ergonomic furniture and workspace essentials such as chairs, desks, work pods and accessories. It has a customer storefront and an admin panel for managing the store.

## Features

### Customer

- Browse products with category filter, search, sorting and pagination
- Product details with stock status, quantity selector and customer reviews
- Register and sign in (blocked accounts cannot sign in)
- Shopping cart and wishlist saved for each user
- Checkout with saved delivery address and PIN code validation
- Free delivery above ₹10,000, flat ₹499 below that
- Order history with order cancellation (stock is returned to inventory)
- Account page to edit profile and delivery address

### Admin

- Dashboard with revenue, sales, order status chart and revenue histogram
- Product management: add, edit, delete, activate or deactivate, image upload
- Order management: view order details and update status (Placed, Confirmed, Processing, Shipped, Delivered, Cancelled, Return Requested, Returned, Refunded)
- Customer management: profiles, order history, block or unblock accounts
- Inventory management: monitor and replenish stock, low-stock alerts
- Review management: view and delete customer reviews

## Tech stack

React, Vite, Redux Toolkit, React Query, React Router, Tailwind CSS, Zod, Axios and JSON Server (mock backend).