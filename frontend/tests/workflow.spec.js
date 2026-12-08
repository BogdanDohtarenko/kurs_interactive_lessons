import {test, expect} from '@playwright/test';
test.describe.configure({mode:'serial'});
const api = process.env.API_URL || 'http://localhost:5000/api';
const password = process.env.DEMO_PASSWORD;
const login = async (page, username) => {
  await page.goto('/login');
  await page.locator('input[type=email]').fill(`${username}@example.test`);
  await page.locator('input[type=password]').fill(password);
  await page.getByRole('button',{name:'Войти'}).click();
  await expect(page).toHaveURL(/\/dashboard$/);
};
test('student learns, passes test, saves task, and sees persistent progress',async({page})=>{
  test.skip(!password,'Set DEMO_PASSWORD and seed a dedicated demo database');
  await login(page,'demo_student');
  await page.getByRole('link',{name:/Основы JavaScript/}).click();
  await page.getByRole('link',{name:/Переменные и типы данных/}).click();
  const markComplete = page.getByRole('button', { name: 'Отметить урок пройденным', exact: true });
  const completed = page.getByRole('button', { name: 'Урок пройден', exact: true });
  await expect(markComplete.or(completed)).toBeVisible();
  if (await markComplete.isVisible()) await markComplete.click();
  await expect(completed).toBeVisible();
  await page.getByRole('button',{name:'Тест',exact:true}).click();
  await page.getByText('let',{exact:true}).click();await page.getByText('String',{exact:true}).click();await page.getByText('===',{exact:true}).click();
  await page.getByRole('button',{name:'Завершить тест'}).click();await expect(page.getByText(/Ваш результат: 100%/)).toBeVisible();
  await page.getByRole('button',{name:'Практика',exact:true}).click();await page.locator('textarea').fill('const name = "Alex";');await page.getByRole('button',{name:/Проверить себя/}).click();await page.locator('input[type=number]').fill('8');await page.getByRole('button',{name:'Сохранить самооценку'}).click();await expect(page.getByText('Самооценка сохранена')).toBeVisible();
  await page.getByRole('link',{name:'Мой прогресс'}).click();await expect(page.getByText(/Пройдено уроков: 1 из 3/)).toBeVisible();await page.reload();await expect(page.getByText(/Пройдено уроков: 1 из 3/)).toBeVisible();
});
test('student cannot access management route or modify course API',async({page,request})=>{
  test.skip(!password,'Seed demo database first');await login(page,'demo_student');await page.goto('/admin');await expect(page).toHaveURL(/\/dashboard$/);
  const loginResponse=await request.post(`${api}/auth/login`,{data:{email:'demo_student@example.test',password}});expect(loginResponse.ok()).toBeTruthy();const {token}=await loginResponse.json();
  const denied=await request.post(`${api}/courses`,{headers:{Authorization:`Bearer ${token}`},data:{title:'Forbidden'}});expect(denied.status()).toBe(403);
});
test('teacher sees drafts and can publish and delete their own course',async({page})=>{
  test.skip(!password,'Seed demo database first');await login(page,'demo_teacher');await page.goto('/admin');await expect(page.getByText('Черновик: алгоритмы')).toBeVisible();
  const title=`E2E ${Date.now()}`;await page.locator('input[type=text]').fill(title);await page.getByRole('button',{name:'Создать курс'}).click();const card=page.locator('div.bg-white').filter({has:page.getByRole('heading',{name:title,exact:true})}).last();await expect(card.getByText(/Опубликован: нет/)).toBeVisible();await card.getByRole('button',{name:'Опубликовать',exact:true}).click();await expect(card.getByText(/Опубликован: да/)).toBeVisible();page.once('dialog',d=>d.accept());await card.getByRole('button',{name:'Удалить'}).click();await expect(page.getByRole('heading',{name:title,exact:true})).toHaveCount(0);
});
