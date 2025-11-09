const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const session = require('express-session');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: 'supersecretkey',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using https
}));
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Authentication Middleware ---
const checkAuth = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    res.redirect('/login.html');
};

// --- Login Endpoint ---
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const users = readData('users');
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        req.session.user = user;
        return res.redirect('/admin.html');
    }
    res.status(401).send('Invalid credentials');
});

// Serve admin page only if authenticated
app.get('/admin.html', checkAuth, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Helper function to read JSON files
const readData = (fileName) => {
    const filePath = path.join(__dirname, `${fileName}.json`);
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
};

// Helper function to write JSON files
const writeData = (fileName, data) => {
    const filePath = path.join(__dirname, `${fileName}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 4));
};

// File Upload Setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, 'uploads/');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const productName = req.body.name.toLowerCase().replace(/\s+/g, '-');
        const extension = path.extname(file.originalname);
        const fileName = `${productName}${extension}`;
        cb(null, fileName);
    }
});
const upload = multer({ storage: storage });

// --- API GET Endpoints ---
app.get('/api/products', (req, res) => {
    res.json(readData('products'));
});

app.get('/api/blog', (req, res) => {
    res.json(readData('blog'));
});

app.get('/api/categories', (req, res) => {
    res.json(readData('categories'));
});

app.get('/api/settings', (req, res) => {
    res.json(readData('settings'));
});

// --- API POST Endpoints ---
app.post('/api/products', checkAuth, upload.single('image'), (req, res) => {
    try {
        const products = readData('products');
        const newProduct = {
            id: uuidv4(),
            name: req.body.name,
            code: req.body.code,
            image: `/uploads/${req.file.filename}`,
            description: req.body.description,
            colors: req.body.colors.split(',').map(color => color.trim()),
        };

        const categories = Array.isArray(req.body.category) ? req.body.category : [req.body.category];
        const allCategories = readData('categories');
        const categoryNames = allCategories
            .filter(c => categories.includes(c.id.toString()))
            .map(c => c.name);

        newProduct.category = categoryNames;

        products.push(newProduct);
        writeData('products', products);
        res.status(201).json({ message: 'Product added successfully', product: newProduct });
    } catch (error) {
        res.status(500).json({ message: 'Error adding product', error: error.message });
    }
});

// --- API DELETE Endpoints ---
app.delete('/api/products/:id', checkAuth, (req, res) => {
    try {
        const products = readData('products');
        const productId = req.params.id;
        const updatedProducts = products.filter(p => p.id !== productId);

        if (products.length === updatedProducts.length) {
            return res.status(404).json({ message: 'Product not found' });
        }

        writeData('products', updatedProducts);
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting product', error: error.message });
    }
});

// --- API PUT Endpoints ---
app.put('/api/products/:id', checkAuth, upload.single('image'), (req, res) => {
    try {
        const products = readData('products');
        const productId = req.params.id;
        const productIndex = products.findIndex(p => p.id === productId);

        if (productIndex === -1) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const updatedProduct = {
            ...products[productIndex],
            name: req.body.name,
            code: req.body.code,
            description: req.body.description,
            colors: req.body.colors.split(',').map(color => color.trim()),
        };

        if (req.file) {
            updatedProduct.image = `/uploads/${req.file.filename}`;
        }

        const categories = Array.isArray(req.body.category) ? req.body.category : [req.body.category];
        const allCategories = readData('categories');
        const categoryNames = allCategories
            .filter(c => categories.includes(c.id.toString()))
            .map(c => c.name);

        updatedProduct.category = categoryNames;

        products[productIndex] = updatedProduct;
        writeData('products', products);

        res.status(200).json({ message: 'Product updated successfully', product: updatedProduct });
    } catch (error) {
        res.status(500).json({ message: 'Error updating product', error: error.message });
    }
});

app.put('/api/settings', checkAuth, (req, res) => {
    try {
        const settings = readData('settings');
        settings.socialLinks = req.body;
        writeData('settings', settings);
        res.status(200).json({ message: 'Settings updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating settings', error: error.message });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
