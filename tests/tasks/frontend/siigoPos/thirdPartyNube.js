const SiigoNubePage = require('../../../pages/siigoNubePage.js');

class ThirdPartyNube {
    constructor(pageContext, env) {
        this.page = pageContext;
        this.env = env;
        this.siigoNubePage = new SiigoNubePage(this.page);
    }

    async openNewThirdPartyPanel(type) {
        await this.siigoNubePage.thirdPartiesMenuLink.click();
        await this.page.waitForURL(/#\/third-party\//);
        await this.page.waitForTimeout(1000);
        await this.siigoNubePage.thirdPartiesTitle.waitFor({ state: 'visible', timeout: 10000 });
        await this.siigoNubePage.thirdPartyTypeSelect.click();
        await this.page.waitForTimeout(500);
        if (type === 'persona') {
            await this.siigoNubePage.thirdPartyTypePersonOption.click();
        } else {
            await this.siigoNubePage.thirdPartyTypeCompanyOption.click();
        }
        await this.page.waitForTimeout(500);
    };

    async selectIdentificationType(type) {
        const optionLabel = type === 'persona' ? 'Cédula de ciudadanía' : 'NIT';
        await this.siigoNubePage.thirdPartyIdentificationTypeSelect.waitFor({ state: 'visible', timeout: 15000 });
        await this.siigoNubePage.thirdPartyIdentificationTypeSelect.click();
        await this.page.waitForTimeout(500);
        await this.siigoNubePage.thirdPartyIdentificationTypeOption(optionLabel).click();
        await this.page.waitForTimeout(500);
    };

    async fillIdentificationNumber(value) {
        const input = this.siigoNubePage.thirdPartyIdentificationNumberInput;
        await input.waitFor({ state: 'visible', timeout: 15000 });
        await input.scrollIntoViewIfNeeded();
        await input.click();
        await input.fill(String(value));
        await input.press('Tab');
        await this.page.waitForTimeout(300);
    };

    async fillPhone(value) {
        const phone = this.siigoNubePage.thirdPartyPhoneInput;
        await phone.waitFor({ state: 'visible', timeout: 15000 });
        await phone.click();
        await phone.fill(String(value));
        await this.page.waitForTimeout(300);
    };

    async fillEmail(value) {
        const email = this.siigoNubePage.thirdPartyEmailInput;
        await email.waitFor({ state: 'visible', timeout: 15000 });
        await email.click();
        await email.fill(String(value));
        await this.page.waitForTimeout(300);
    };

    async fillPersonFields(data) {
        await this.selectIdentificationType('persona');
        await this.fillIdentificationNumber(data.identification);

        await this.siigoNubePage.thirdPartyNamesInput.click();
        await this.siigoNubePage.thirdPartyNamesInput.fill(data.names);
        await this.page.waitForTimeout(300);

        await this.siigoNubePage.thirdPartyLastNamesInput.click();
        await this.siigoNubePage.thirdPartyLastNamesInput.fill(data.lastNames);
        await this.page.waitForTimeout(300);

        await this.fillPhone(data.phone);
    };

    async fillCompanyFields(data) {
        await this.fillIdentificationNumber(data.identification);

        await this.siigoNubePage.thirdPartySocialReasonInput.click();
        await this.siigoNubePage.thirdPartySocialReasonInput.fill(data.socialReason);
        await this.page.waitForTimeout(300);

        await this.fillPhone(data.phone);
    };

    async save() {
        const saveBtn = this.siigoNubePage.thirdPartySaveBtnNube;
        await saveBtn.waitFor({ state: 'visible', timeout: 15000 });
        await saveBtn.click();
        await this.siigoNubePage.thirdPartySavedNotificationNube
            .waitFor({ state: 'visible', timeout: 20000 });
    };

    async create(type, data) {
        await this.openNewThirdPartyPanel(type);
        if (type === 'persona') {
            await this.fillPersonFields(data);
        } else {
            await this.fillCompanyFields(data);
        }
        await this.fillEmail(data.email);
        await this.save();
    };

    async edit(type, data, searchName) {
        await this.siigoNubePage.navigateThirdPartiesQA(searchName);
        await this.siigoNubePage.thirdPartyClient(searchName)
            .waitFor({ state: 'visible', timeout: 15000 });
        await this.siigoNubePage.editThirdPartyBtnNube
            .waitFor({ state: 'visible', timeout: 15000 });
        await this.siigoNubePage.editThirdPartyBtnNube.click();
        await this.page.waitForTimeout(500);

        await this.fillEmail(data.email);
        await this.fillPhone(data.phone);
        await this.save();
    };
}

module.exports = ThirdPartyNube;
