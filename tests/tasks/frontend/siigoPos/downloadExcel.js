const MenuAndCatalogPage = require('../../../pages/menuAndCatalogPage.js');

const downloadTimeout = 30000;

class DownloadExcel {
    constructor(pageContext) {
        this.page = pageContext;
        this.menuAndCatalogPage = new MenuAndCatalogPage(this.page);
    }

    async siigoPos() {
        const downloadPromise = this.page.waitForEvent('download', { timeout: downloadTimeout });
        await this.page.locator(this.menuAndCatalogPage.downloadExcel).click({ force: true });
        return downloadPromise;
    }
}
module.exports = DownloadExcel;
