#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/**
 * Setup script for Baja Craps API
 * Generates secure tokens and creates .env file
 */

console.log('🎲 Setting up Baja Craps API...\n');

// Generate secure random tokens
function generateSecureToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, '..', '.env');
const envExamplePath = path.join(__dirname, '..', '.env.example');

if (fs.existsSync(envPath)) {
  console.log('✅ .env file already exists');
} else {
  console.log('📝 Creating .env file...');
  
  // Read example file
  let envContent = fs.readFileSync(envExamplePath, 'utf8');
  
  // Generate secure tokens
  const apiSecretKey = generateSecureToken(32);
  const bearerToken = generateSecureToken(24);
  
  // Replace placeholder values
  envContent = envContent.replace('your-super-secret-key-change-this-in-production', apiSecretKey);
  envContent = envContent.replace('your-bearer-token-change-this-in-production', bearerToken);
  
  // Write .env file
  fs.writeFileSync(envPath, envContent);
  
  console.log('✅ Created .env file with secure tokens');
  console.log(`🔑 Bearer Token: ${bearerToken}`);
  console.log('   ⚠️  Save this token - you\'ll need it for API calls!\n');
}

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Dependencies not installed. Run: npm install\n');
} else {
  console.log('✅ Dependencies are installed\n');
}

// Display next steps
console.log('🚀 Next steps:');
console.log('1. Install dependencies: npm install');
console.log('2. Start development server: npm run dev');
console.log('3. Test the API: curl http://localhost:3001/health');
console.log('4. Use the bearer token in Authorization header for protected endpoints\n');

console.log('📚 Documentation: See README.md for API usage examples');
console.log('🔧 Configuration: Edit .env file to customize settings\n');

console.log('✨ Setup complete! Happy coding! 🎲');
