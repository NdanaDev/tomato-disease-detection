# Tomato Disease Detection System - Startup Guide

## Quick Start

### Windows Users

#### Option 1: Batch Script (Recommended)
1. Double-click `START_TOMATO_SYSTEM.bat`
2. Two command windows will open:
   - Backend API Server
   - Frontend Web Application
3. Wait for "Compiled successfully" message
4. Browser will automatically open to http://localhost:3000

#### Option 2: PowerShell Script
1. Right-click `START_TOMATO_SYSTEM.ps1`
2. Select "Run with PowerShell"
3. If you get an execution policy error, run:
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
   ```

## What Happens When You Start

### Backend Server (Port 8000)
- Loads AI model (tomato-disease-detection-model.h5)
- Starts FastAPI server
- Ready to process disease predictions

### Frontend Application (Port 3000)
- Compiles React application
- Opens web interface in default browser
- Connects to backend API

## Stopping the System

### Method 1: Stop Script
Double-click `STOP_TOMATO_SYSTEM.bat`

### Method 2: Manual
Close both command/PowerShell windows that opened

### Method 3: Task Manager
- Press `Ctrl + Shift + Esc`
- End tasks: `python.exe` and `node.exe`

## Accessing the Application

Once started, open your browser to:
- **Web Interface**: http://localhost:3000
- **API Documentation**: http://localhost:8000/docs
- **API Health Check**: http://localhost:8000/ping

## Troubleshooting

### Port Already in Use
If you get a port error:
```bash
# Check what's using port 8000
netstat -ano | findstr :8000

# Check what's using port 3000
netstat -ano | findstr :3000

# Kill the process using the port (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Backend Won't Start
1. Check if Python is installed: `python --version`
2. Check if dependencies are installed:
   ```bash
   cd E:\tomato-disease-detection-main\apis\local
   pip install -r requirements.txt
   ```

### Frontend Won't Start
1. Check if Node.js is installed: `node --version`
2. Install dependencies:
   ```bash
   cd E:\tomato-disease-detection-main\web-page
   npm install --legacy-peer-deps
   ```

### Model Loading Error
Verify model file exists:
```
E:\tomato-disease-detection-main\models\tomato-disease-detection-model.h5
```

## System Requirements

- **Python**: 3.8 or higher
- **Node.js**: 14.0 or higher
- **RAM**: Minimum 4GB
- **Disk Space**: 500MB free space
- **Internet**: Required for first-time dependency installation

## Manual Startup (Advanced)

If you prefer to start services manually:

### Start Backend
```bash
cd E:\tomato-disease-detection-main\apis\local
python main.py
```

### Start Frontend (New Terminal)
```bash
cd E:\tomato-disease-detection-main\web-page
npm start
```

## Using the Application

1. **Upload Image**: Click "Choose File" or drag-and-drop tomato leaf image
2. **Wait**: AI processes image (2-3 seconds)
3. **View Results**:
   - Disease name
   - Confidence percentage
   - Treatment recommendations

## Supported Disease Detections

✅ Bacterial Spot
✅ Early Blight
✅ Late Blight
✅ Leaf Mold
✅ Septoria Leaf Spot
✅ Tomato Mosaic Virus
✅ Yellow Leaf Curl Virus
✅ Healthy Leaf Verification

## Support

For issues or questions:
- Check logs in the command windows
- Review troubleshooting section above
- Contact: info@tomato-health.zm

---

**Version**: 1.0
**Last Updated**: November 2025
