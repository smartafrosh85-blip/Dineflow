# Restaurant Management System

A full-stack restaurant management platform with real-time order tracking, menu management, customer delivery location capture, and sales statistics.

## Features

- **Multi-role authentication**: Manager, Staff, Customer
- **User registration** and login
- **Menu management**: Add/update menu items
- **Order placement** with cart and bill calculation
- **Delivery location** capture with geolocation support
- **Bill calculation** with tax and delivery fees
- **Payment methods**: Momo and Bank transfer (simulated)
- **Order tracking**: Real-time status updates (pending → in progress → completed)
- **Statistics dashboard**: Top ordered foods, revenue tracking
- **Persistent data** storage with JSON file backend

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript (vanilla)
- **Backend**: Node.js + Express.js
- **Database**: JSON file persistence

## Getting Started

### Prerequisites

- Node.js and npm installed

### Installation

```bash
npm install
```

### Running the Server

```bash
npm start
```

Server will run on `http://localhost:3000`

### Demo Accounts

- **Manager**: `manager / manager123`
- **Staff**: `staff / staff123`
- **Customer**: `customer / customer123`

## Project Structure

```
.
├── index.html          # Frontend (single-page app)
├── server.js           # Express backend
├── package.json        # Dependencies
├── data.json           # Persistent data (auto-generated)
└── README.md           # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Menu
- `GET /api/menu` - Get all menu items
- `POST /api/menu` - Add menu item (manager only)
- `PATCH /api/menu/:id` - Update menu item (manager only)

### Orders
- `POST /api/orders` - Place an order
- `GET /api/orders` - Get orders (role-based filtering)
- `PATCH /api/orders/:id` - Update order status

### Statistics
- `GET /api/stats` - Get sales statistics

## Deployment

### Deploy to Heroku

1. Create a Heroku account at https://www.heroku.com
2. Install Heroku CLI
3. In project directory:
   ```bash
   heroku login
   heroku create your-app-name
   git push heroku main
   ```

### Deploy to Vercel (Frontend Only)

For frontend-only hosting, use Vercel with `npm start` configured as build command.

## License

MIT
