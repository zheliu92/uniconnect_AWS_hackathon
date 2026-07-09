#!/bin/bash

# Setup DynamoDB Local
# This script downloads and sets up DynamoDB Local

echo "📦 Setting up DynamoDB Local..."

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "❌ Java is not installed. Please install Java first."
    exit 1
fi

echo "✓ Java detected: $(java -version 2>&1 | head -1)"

# Create dynamodb directory if it doesn't exist
if [ ! -d "DynamoDBLocal" ]; then
    echo "📥 Downloading DynamoDB Local..."
    mkdir -p DynamoDBLocal
    cd DynamoDBLocal
    
    # Download the latest DynamoDB Local
    curl -o dynamodb_local_latest.tar.gz https://s3.us-west-2.amazonaws.com/dynamodb-local/dynamodb_local_latest.tar.gz
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to download DynamoDB Local"
        exit 1
    fi
    
    echo "📦 Extracting DynamoDB Local..."
    tar -xzf dynamodb_local_latest.tar.gz
    rm dynamodb_local_latest.tar.gz
    cd ..
fi

echo "✅ DynamoDB Local is ready!"
echo ""
echo "To start DynamoDB Local, run:"
echo "  cd backend && java -Djava.library.path=./DynamoDBLocal/DynamoDBLocal_lib -jar ./DynamoDBLocal/DynamoDBLocal.jar -sharedDb"
echo ""
echo "Or use npm:"
echo "  npm run dynamodb"
