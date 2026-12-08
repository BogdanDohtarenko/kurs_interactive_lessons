import { test, expect } from '@playwright/test';
import { RegisterPage } from './pages/RegisterPage.js';

test.describe('Lab 4: Автоматизация регистрации EduPlatform', () => {

  // 1. ПОЗИТИВНЫЙ СЦЕНАРИЙ (TC-REG-001)
  test('Успешная регистрация с валидными данными', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.navigate('/register');
    
    const uniqueId = Date.now();
    await registerPage.register(`user_${uniqueId}`, `test_${uniqueId}@mail.ru`, '123456');
    
    // Ждем редирект на dashboard
    await expect(page).toHaveURL(/.*\/dashboard/, { timeout: 5000 });
  });

  // 2. НЕГАТИВНЫЙ СЦЕНАРИЙ (TC-REG-005): Занятый email
  test('Ошибка при регистрации с занятым email', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.navigate('/register');
    
    const id=Date.now();
    const email=`duplicate_${id}@example.test`;
    await registerPage.register(`first_${id}`, email, '123456');
    await expect(page).toHaveURL(/dashboard$/);
    await page.getByRole('button',{name:'Выйти'}).click();
    await registerPage.navigate('/register');
    await registerPage.register(`second_${id}`, email, '123456');
    
    // Серверная ошибка выводится в блоке div с классом bg-red-50
    await expect(page.locator('div.bg-red-50')).toContainText('Пользователь с таким email уже существует');
  });

  // 3. НЕГАТИВНЫЙ СЦЕНАРИЙ (TC-REG-008): Пароль 5 символов (граница -1)
  test('Ошибка при пароле длиной 5 символов', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.navigate('/register');
    
    await registerPage.register(`user5_${Date.now()}`, 'u5@mail.ru', '12345'); 
    
    // Playwright сам найдет текст на странице, игнорируя input
    await expect(page.getByText('Пароль минимум 6 символов')).toBeVisible();
  });

  // 4. НЕГАТИВНЫЙ СЦЕНАРИЙ (TC-REG-002): Пустой username
  test('Ошибка при пустом поле username', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.navigate('/register');
    
    await registerPage.register('', `empty_${Date.now()}@mail.ru`, '123456');
    
    await expect(page.getByText('Введите имя пользователя')).toBeVisible();
  });

});