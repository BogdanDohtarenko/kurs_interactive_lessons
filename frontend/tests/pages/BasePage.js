// frontend/tests/pages/BasePage.js
export class BasePage {
  constructor(page) {
    this.page = page;
  }

    async navigate(path) {
    await this.page.goto(path);
  }

  async click(selector) {
    await this.page.locator(selector).click();
  }

  async type(selector, text) {
    await this.page.locator(selector).fill(text);
  }

  async getText(selector) {
    return await this.page.locator(selector).textContent();
  }
}