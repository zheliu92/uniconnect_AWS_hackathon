#!/bin/bash

# UniConnect Quick Start Script
# This script helps you start all services in the correct order

echo "🚀 UniConnect Quick Start"
echo "=========================="
echo ""

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

echo "✓ Node.js $(node --version) detected"
echo ""

# Check if backend dependencies are installed
if [ ! -d "backend/node_modules" ]; then
    echo "📥 Installing backend dependencies..."
    cd backend && npm install && cd ..
    echo ""
fi

# Check if frontend dependencies are installed
if [ ! -d "frontend/node_modules" ]; then
    echo "📥 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
    echo ""
fi

echo "✅ Setup complete!"
echo ""
echo "📋 Quick Start Instructions (Run these in separate terminals):"
echo ""
echo "Terminal 1 - Start DynamoDB Local:"
echo "   cd backend && npm install -g dynamodb-local && dynamodb-local"
echo ""
echo "Terminal 2 - Seed the database (after DynamoDB is running):"
echo "   cd backend && npm run seed"
echo ""
echo "Terminal 3 - Start the backend server:"
echo "   cd backend && npm run dev"
echo ""
echo "Terminal 4 - Start the frontend:"
echo "   cd frontend && npm run dev"
echo ""
echo "Then open http://localhost:3000 in your browser"
echo ""
echo "🎉 Happy coding!"
