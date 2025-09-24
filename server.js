const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Get the correct root directory path
const rootDir = __dirname;
console.log('Root directory:', rootDir);

// Ensure uploads directory exists in public folder
const uploadsDir = path.join(rootDir, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('Created uploads directory:', uploadsDir);
}

// Configure multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        console.log('Multer destination called');
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        console.log('Multer filename called for:', file.originalname);
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        console.log('Generated filename:', uniqueName);
        cb(null, uniqueName);
    }
});

// Configure multer with better error handling
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        files: 1
    },
    fileFilter: (req, file, cb) => {
        console.log('File filter called:', file.mimetype);
        
        // Check if it's an image
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(uploadsDir));

// Debug middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    if (req.method === 'POST') {
        console.log('Headers:', req.headers);
    }
    next();
});

// Routes
app.get('/', (req, res) => {
    const indexPath = path.join(__dirname, 'views', 'index.html');
    console.log('Serving index.html from:', indexPath);
    
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        console.error('index.html not found at:', indexPath);
        res.status(404).send(`
            <h1>index.html not found</h1>
            <p>Looking for: ${indexPath}</p>
            <p>Current directory structure:</p>
            <pre>${JSON.stringify(fs.readdirSync(__dirname), null, 2)}</pre>
        `);
    }
});

// Test endpoint
app.get('/test', (req, res) => {
    res.json({ 
        message: 'Server is working!', 
        timestamp: new Date().toISOString(),
        uploadsDir: uploadsDir,
        uploadsDirExists: fs.existsSync(uploadsDir)
    });
});

// Upload endpoint with comprehensive error handling
app.post('/upload', (req, res) => {
    console.log('=== UPLOAD REQUEST START ===');
    console.log('Content-Type:', req.headers['content-type']);
    console.log('Content-Length:', req.headers['content-length']);
    
    // Use multer middleware
    upload.single('image')(req, res, (err) => {
        console.log('=== MULTER PROCESSING ===');
        
        // Handle multer errors
        if (err) {
            console.error('Multer error occurred:', err);
            
            if (err instanceof multer.MulterError) {
                console.error('MulterError details:', {
                    code: err.code,
                    field: err.field,
                    message: err.message
                });
                
                switch (err.code) {
                    case 'LIMIT_FILE_SIZE':
                        return res.status(400).json({
                            success: false,
                            message: 'File too large. Maximum size is 5MB.'
                        });
                    case 'LIMIT_UNEXPECTED_FILE':
                        return res.status(400).json({
                            success: false,
                            message: 'Unexpected field name. Expected "image".'
                        });
                    case 'LIMIT_FILE_COUNT':
                        return res.status(400).json({
                            success: false,
                            message: 'Too many files. Only 1 file allowed.'
                        });
                    default:
                        return res.status(400).json({
                            success: false,
                            message: `Upload error: ${err.message}`
                        });
                }
            } else {
                // Custom validation error (like file type)
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            }
        }
        
        // Check if file was received
        if (!req.file) {
            console.log('No file in request');
            console.log('req.body:', req.body);
            console.log('req.files:', req.files);
            
            return res.status(400).json({
                success: false,
                message: 'No file uploaded. Please select an image file.',
                debug: {
                    hasFile: !!req.file,
                    contentType: req.headers['content-type'],
                    bodyKeys: Object.keys(req.body || {}),
                    filesKeys: req.files ? Object.keys(req.files) : 'no files object'
                }
            });
        }
        
        console.log('=== FILE UPLOAD SUCCESS ===');
        console.log('File details:', {
            originalname: req.file.originalname,
            filename: req.file.filename,
            mimetype: req.file.mimetype,
            size: req.file.size,
            destination: req.file.destination,
            path: req.file.path
        });
        
        // Verify file was actually saved
        const filePath = req.file.path;
        if (fs.existsSync(filePath)) {
            console.log('File successfully saved to:', filePath);
            
            // Return success response
            res.json({
                success: true,
                filePath: `/uploads/${req.file.filename}`,
                message: 'File uploaded successfully!',
                fileInfo: {
                    originalName: req.file.originalname,
                    size: req.file.size,
                    type: req.file.mimetype
                }
            });
        } else {
            console.error('File was not saved properly');
            res.status(500).json({
                success: false,
                message: 'File upload failed - file not saved'
            });
        }
        
        console.log('=== UPLOAD REQUEST END ===');
    });
});

// Global error handling middleware
app.use((error, req, res, next) => {
    console.error('=== UNHANDLED ERROR ===');
    console.error('Error:', error);
    console.error('Stack:', error.stack);
    
    res.status(500).json({
        success: false,
        message: 'Internal server error: ' + error.message,
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
});

// 404 handler
app.use((req, res) => {
    console.log('404 - Route not found:', req.url);
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.url}`
    });
});

// Start server
app.listen(PORT, () => {
    console.log('=== SERVER STARTUP ===');
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📁 Root directory: ${rootDir}`);
    console.log(`📁 Views directory: ${path.join(rootDir, 'views')}`);
    console.log(`📁 Public directory: ${path.join(rootDir, 'public')}`);
    console.log(`📁 Uploads directory: ${uploadsDir}`);
    console.log(`📁 Uploads directory exists: ${fs.existsSync(uploadsDir)}`);
    
    // Log directory contents for debugging
    try {
        console.log('\n=== DIRECTORY STRUCTURE ===');
        console.log('Root files:', fs.readdirSync(rootDir).filter(f => fs.statSync(path.join(rootDir, f)).isFile()));
        console.log('Root directories:', fs.readdirSync(rootDir).filter(f => fs.statSync(path.join(rootDir, f)).isDirectory()));
        
        const viewsDir = path.join(rootDir, 'views');
        if (fs.existsSync(viewsDir)) {
            console.log('Views files:', fs.readdirSync(viewsDir));
        } else {
            console.log('Views directory does not exist');
        }
        
        const publicDir = path.join(rootDir, 'public');
        if (fs.existsSync(publicDir)) {
            console.log('Public files:', fs.readdirSync(publicDir));
        } else {
            console.log('Public directory does not exist');
        }
        
    } catch (err) {
        console.error('Error reading directories:', err);
    }
    
    console.log('=== SERVER READY ===\n');
});