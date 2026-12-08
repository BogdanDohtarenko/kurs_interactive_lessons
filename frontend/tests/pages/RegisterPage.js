import { BasePage } from './BasePage.js';

export class RegisterPage extends BasePage {
  get usernameInput() { return 'input[type="text"]'; }
  get emailInput() { return 'input[type="email"]'; }
  get passwordInput() { return 'input[type="password"]'; }
  get submitBtn() { return 'button[type="submit"]'; }
  
  // Селектор для текста ошибки (серверной или клиентской)
  get errorMessage() { return '.text-red-600, .text-xs, .bg-red-50'; } 

  async register(username, email, password) {
    await this.type(this.usernameInput, username);
    await this.type(this.emailInput, email);
    await this.type(this.passwordInput, password);
    await this.click(this.submitBtn);
  }
}