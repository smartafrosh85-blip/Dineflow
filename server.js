const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(__dirname));

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    const defaultData = {
      nextOrderId: 1,
      nextMenuId: 7,
      users: [
        { id: 1, username: 'manager', password: 'manager123', role: 'manager', name: 'Manager Ana' },
        { id: 2, username: 'staff', password: 'staff123', role: 'staff', name: 'Staff John' },
        { id: 3, username: 'customer', password: 'customer123', role: 'customer', name: 'Customer Lee' }
      ],
      menu: [
        { id: 1, name: 'Cheese Burger', category: 'Fast Food', price: 7.99 },
        { id: 2, name: 'Margherita Pizza', category: 'Pizza', price: 11.5 },
        { id: 3, name: 'Caesar Salad', category: 'Salad', price: 5.25 },
        { id: 4, name: 'Grilled Chicken', category: 'Main Course', price: 13.0 },
        { id: 5, name: 'French Fries', category: 'Sides', price: 3.5 },
        { id: 6, name: 'Mango Juice', category: 'Drinks', price: 2.8 }
      ],
      orders: []
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    return data;
  } catch (error) {
    console.error('Error loading data file:', error);
    process.exit(1);
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

const data = loadData();

app.get('/api/menu', (req, res) => {
  res.json({ menu: data.menu });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password, role } = req.body;
  const user = data.users.find(u => u.username === username && u.password === password && u.role === role);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  return res.json({ user: { id: user.id, username: user.username, role: user.role, name: user.name } });
});

app.post('/api/auth/register', (req, res) => {
  const { username, password, role, name } = req.body;
  if (!username || !password || !role || !name) {
    return res.status(400).json({ message: 'Missing registration details' });
  }
  if (data.users.some(u => u.username === username)) {
    return res.status(409).json({ message: 'Username already exists' });
  }
  const newUser = {
    id: data.users.length + 1,
    username,
    password,
    role,
    name
  };
  data.users.push(newUser);
  saveData(data);
  res.status(201).json({ user: { id: newUser.id, username: newUser.username, role: newUser.role, name: newUser.name } });
});

app.post('/api/menu', (req, res) => {
  const { name, category, price } = req.body;
  if (!name || !category || typeof price !== 'number') {
    return res.status(400).json({ message: 'Missing menu item data' });
  }
  const newItem = { id: data.nextMenuId++, name, category, price };
  data.menu.push(newItem);
  saveData(data);
  res.status(201).json({ menu: data.menu });
});

app.patch('/api/menu/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = data.menu.find(menu => menu.id === id);
  if (!item) return res.status(404).json({ message: 'Menu item not found' });
  const { name, category, price } = req.body;
  if (name) item.name = name;
  if (category) item.category = category;
  if (typeof price === 'number') item.price = price;
  saveData(data);
  res.json({ menu: data.menu });
});

app.post('/api/orders', (req, res) => {
  const { customerName, location, paymentMethod, paymentReference, instructions, items, userId } = req.body;
  if (!customerName || !location || !paymentMethod || !paymentReference || !items || !items.length) {
    return res.status(400).json({ message: 'Missing order fields' });
  }
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = +(subtotal * 0.1).toFixed(2);
  const deliveryFee = 2.5;
  const total = +(subtotal + tax + deliveryFee).toFixed(2);
  const order = {
    id: data.nextOrderId++,
    customerName,
    location,
    paymentMethod,
    paymentReference,
    instructions,
    items,
    subtotal,
    tax,
    deliveryFee,
    total,
    status: 'pending',
    createdAt: new Date().toISOString(),
    userId,
    coordinates: req.body.coordinates || null
  };
  data.orders.push(order);
  saveData(data);
  res.status(201).json({ order });
});

app.get('/api/orders', (req, res) => {
  const { role, userId } = req.query;
  if (role === 'customer') {
    return res.json({ orders: data.orders.filter(order => String(order.userId) === String(userId)) });
  }
  res.json({ orders: data.orders });
});

app.patch('/api/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const order = data.orders.find(order => order.id === id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const { status } = req.body;
  if (status) order.status = status;
  saveData(data);
  res.json({ order });
});

app.get('/api/stats', (req, res) => {
  const totalOrders = data.orders.length;
  const deliveredOrders = data.orders.filter(o => o.status === 'completed').length;
  const pendingOrders = data.orders.filter(o => o.status !== 'completed').length;
  const totalRevenue = data.orders.reduce((sum, order) => sum + order.total, 0);
  const counts = {};
  data.orders.forEach(order => {
    order.items.forEach(item => {
      counts[item.name] = (counts[item.name] || 0) + item.quantity;
    });
  });
  const topFoods = Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  res.json({ totalOrders, deliveredOrders, pendingOrders, totalRevenue, topFoods });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
