const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const { exec, execFile } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('fs');

// Load simple KEY=value entries from .env without requiring an extra package.
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
        const entry = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (entry && process.env[entry[1]] === undefined) {
            process.env[entry[1]] = entry[2].replace(/^(['"])(.*)\1$/, '$2');
        }
    }
}

const app = express();
const PORT = process.env.PORT || 3000;
const PYTHON_BIN = process.env.PYTHON_BIN || 'python';
const PINATA_JWT = process.env.PINATA_JWT;

if (!PINATA_JWT) {
    console.error('PINATA_JWT is missing from .env');
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// File upload configuration
const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 15 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
        const allowed = new Set(['application/pdf', 'image/jpeg', 'image/png']);
        callback(allowed.has(file.mimetype) ? null : new Error('Only PDF, JPG, and PNG files are allowed'), allowed.has(file.mimetype));
    }
});

// Serve static files from frontend
app.use(express.static(path.join(__dirname, 'frontend')));

// Upload file to IPFS
app.post('/upload-ipfs', upload.single('file'), async (req, res) => {
    const uploadedFilePath = req.file?.path;
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file uploaded' });
        }

        if (!PINATA_JWT) {
            return res.status(500).json({ success: false, error: 'Pinata JWT is not configured in .env' });
        }

        const fileBuffer = fs.readFileSync(req.file.path);
        const formData = new FormData();
        formData.append('file', new Blob([fileBuffer], { type: req.file.mimetype }), req.file.originalname);

        const response = await fetch('https://uploads.pinata.cloud/v3/files', {
            method: 'POST',
            headers: { Authorization: `Bearer ${PINATA_JWT}` },
            body: formData
        });
        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            console.error('Pinata upload failed with status:', response.status);
            return res.status(response.status).json({ success: false, error: 'Pinata upload failed', details: result });
        }

        const cid = result?.data?.cid;
        if (!cid) {
            console.error('Pinata response did not contain a CID');
            return res.status(502).json({ success: false, error: 'Pinata did not return a CID' });
        }

        res.json({
            success: true,
            cid: cid,
            size: req.file.size,
            name: req.file.originalname,
            gatewayUrl: `https://gateway.pinata.cloud/ipfs/${cid}`
        });
    } catch (error) {
        console.error('Pinata upload error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
            fs.unlinkSync(uploadedFilePath);
        }
    }
});

app.use((error, _req, res, next) => {
    if (error instanceof multer.MulterError || error.message === 'Only PDF, JPG, and PNG files are allowed') {
        return res.status(400).json({ success: false, error: error.message });
    }
    return next(error);
});

// Analyze single insurance claim
app.post('/analyze-claim', async (req, res) => {
    const tempDataPath = path.join(os.tmpdir(), `claim-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
    try {
        const claimData = req.body;
        const pythonScript = path.join(__dirname, 'ai-model', 'predict.py');

        fs.writeFileSync(tempDataPath, JSON.stringify(claimData));

        execFile(PYTHON_BIN, [pythonScript, tempDataPath], (error, stdout, stderr) => {
            if (fs.existsSync(tempDataPath)) {
                fs.unlinkSync(tempDataPath);
            }

            if (error) {
                console.error('Python execution error:', error);
                return res.status(500).json({ 
                    success: false, 
                    error: 'AI analysis failed',
                    details: stderr 
                });
            }
            
            try {
                const result = JSON.parse(stdout);
                res.json(result);
            } catch (parseError) {
                console.error('JSON parse error:', parseError);
                res.status(500).json({ 
                    success: false, 
                    error: 'Failed to parse AI result' 
                });
            }
        });
    } catch (error) {
        if (fs.existsSync(tempDataPath)) {
            fs.unlinkSync(tempDataPath);
        }
        console.error('Claim analysis error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Batch analyze claims from CSV
app.post('/batch-analyze', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file uploaded' });
        }

        const pythonScript = path.join(__dirname, 'ai-model', 'batch_predict.py');
        
        // Execute Python script with CSV file path
        exec(`python "${pythonScript}" "${req.file.path}"`, (error, stdout, stderr) => {
            // Clean up uploaded file
            if (fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
            
            if (error) {
                console.error('Python execution error:', error);
                return res.status(500).json({ 
                    success: false, 
                    error: 'Batch analysis failed',
                    details: stderr 
                });
            }
            
            try {
                const result = JSON.parse(stdout);
                res.json(result);
            } catch (parseError) {
                console.error('JSON parse error:', parseError);
                res.status(500).json({ 
                    success: false, 
                    error: 'Failed to parse batch result' 
                });
            }
        });
    } catch (error) {
        console.error('Batch analysis error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Health check endpoint
app.get('/health', async (req, res) => {
    res.json({ 
        status: 'ok',
        pinata: PINATA_JWT ? 'configured' : 'not configured',
        timestamp: new Date().toISOString()
    });
});

// Create necessary directories
const dirs = ['uploads', 'ai-model'];
dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Frontend available at http://localhost:${PORT}/index.html`);
    console.log(`Pinata configured: ${PINATA_JWT ? 'YES' : 'NO'}`);
});
