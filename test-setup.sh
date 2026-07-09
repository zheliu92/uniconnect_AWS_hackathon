#!/bin/bash

echo "🔍 Testing UniConnect Setup"
echo "============================"
echo ""

# Test 1: Check if DynamoDB is running
echo "1. Testing DynamoDB Local (port 8000)..."
if nc -z localhost 8000 2>/dev/null; then
    echo "   ✅ DynamoDB Local is running"
else
    echo "   ❌ DynamoDB Local is NOT running"
    echo "      Start it with: cd backend && npm run dynamodb"
fi
echo ""

# Test 2: Check if backend is running
echo "2. Testing Backend API (port 3001)..."
if nc -z localhost 3001 2>/dev/null; then
    echo "   ✅ Backend server is running"
    
    # Test users endpoint
    echo "   Testing /users endpoint..."
    curl -s http://localhost:3001/users > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "   ✅ /users endpoint responding"
        USER_COUNT=$(curl -s http://localhost:3001/users | grep -o '"userId"' | wc -l)
        echo "      Found $USER_COUNT users"
    else
        echo "   ❌ /users endpoint not responding"
    fi
    
    # Test events endpoint
    echo "   Testing /events endpoint..."
    curl -s http://localhost:3001/events > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "   ✅ /events endpoint responding"
        EVENT_COUNT=$(curl -s http://localhost:3001/events | grep -o '"eventId"' | wc -l)
        echo "      Found $EVENT_COUNT events"
    else
        echo "   ❌ /events endpoint not responding"
    fi
else
    echo "   ❌ Backend server is NOT running"
    echo "      Start it with: cd backend && npm run dev"
fi
echo ""

# Test 3: Check if frontend is running
echo "3. Testing Frontend (port 3000)..."
if nc -z localhost 3000 2>/dev/null; then
    echo "   ✅ Frontend is running"
    echo "      Visit: http://localhost:3000"
else
    echo "   ❌ Frontend is NOT running"
    echo "      Start it with: cd frontend && npm run dev"
fi
echo ""

# Summary
echo "============================"
echo "📋 Summary:"
echo ""
DDB_STATUS="❌"
BACKEND_STATUS="❌"
FRONTEND_STATUS="❌"

nc -z localhost 8000 2>/dev/null && DDB_STATUS="✅"
nc -z localhost 3001 2>/dev/null && BACKEND_STATUS="✅"
nc -z localhost 3000 2>/dev/null && FRONTEND_STATUS="✅"

echo "   DynamoDB:  $DDB_STATUS"
echo "   Backend:   $BACKEND_STATUS"
echo "   Frontend:  $FRONTEND_STATUS"
echo ""

if [ "$DDB_STATUS" = "✅" ] && [ "$BACKEND_STATUS" = "✅" ] && [ "$FRONTEND_STATUS" = "✅" ]; then
    echo "🎉 All services are running!"
    echo "   Open http://localhost:3000 in your browser"
else
    echo "⚠️  Some services are not running."
    echo "   Follow the instructions above to start them."
fi
echo ""
