import { AuthService } from './services/auth.service';
import dotenv from 'dotenv';
dotenv.config();

async function testSignup() {
  try {
    console.log('Testing signup...');
    const result = await AuthService.signup({
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
      role: 'STUDENT'
    });
    console.log('Signup successful:', result.user.email);
    
    console.log('Testing login...');
    const loginResult = await AuthService.login({
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Login successful:', loginResult.user.email);
    console.log('Token generated:', !!loginResult.token);
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testSignup();
