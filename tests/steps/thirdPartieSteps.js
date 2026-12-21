const { Before, After, Given, When, Then } = require('playwright-bdd').createBdd();
const MenuAndCatalogPage = require("../pages/menuAndCatalogPage.js");
const ThirdPartiesPage = require("../pages/thirdPartiesPage.js");
const ShiftPage = require("../pages/shiftPage.js");
const LoginMultiaccess = require('../tasks/frontend/siigoPos/loginMultiaccess.js');
const { expect } = require('@playwright/test');
const { initBrowser, closeBrowser, urlDefine, reloadPageNube, scrollToRange } = require('../support/utils.js');
const LoginPage = require('../tasks/frontend/siigoPos/loginPage.js');
const SiigoNubePage = require('../pages/siigoNubePage.js');
const DeleteFlutter = require('../support/deleteFlutter.js');
const ImgToText = require('../support/imgToText.js');
const ShiftValidate = require('../tasks/frontend/siigoPos/shiftValidate.js');
const Authentication = require('../tasks/frontend/siigoPos/authentication.js');
const { getUser } = require("../support/user.js");
const ThirdPartyNube = require('../tasks/frontend/siigoPos/thirdPartyNube.js');
const GetThirdParty = require('../tasks/backend/siigoPos/getThirdParty.js');
const DeleteThirdParty = require('../tasks/backend/siigoPos/deleteThirdParty.js');
const AuthenticatePosB2c = require('../tasks/backend/b2c/authenticatePosB2c.js');
const AdvanceAndBalancePage = require("../pages/advanceAndBalancePage.js");
const Shift = require('../tasks/frontend/siigoPos/shift.js');

async function readEditPanelField(fieldLabel, textareaSelector) {
    await this.page.getByLabel(fieldLabel, { exact: true }).last().click({ force: true });
    await this.page.waitForSelector(textareaSelector);
    const locator = this.page.locator(textareaSelector);
    const text = await this.imgToText.siigoPOS(locator);
    return text.replace(/\n/g, ' ').trim();
};

async function buildThirdPartyData(ctx, type) {
    const identification = '1088' + String(Math.floor(Math.random() * 10000000)).padStart(5, '0');
    const names = 'Cliente AUT ' + Math.floor(Math.random() * 1000);
    const lastNames = 'Prueba AUT' + Math.floor(Math.random() * 10);
    const socialReason = 'Empresa AUT ' + Math.floor(Math.random() * 1000);
    const email = 'cliente' + Math.floor(Math.random() * 100) + '.prueba@yopmail.com';
    const phone = '310' + String(Math.floor(Math.random() * 10000000)).padStart(7, '0');

    const data = {
        identification,
        names,
        lastNames,
        socialReason,
        email,
        phone,
        city: 'Medellín',
        address: 'No aplica',
        observations: 'Registro AUT',
    };

    const thirdPartyDataNube = data;
    const thirdPartySearchName = type === 'persona' ? names : socialReason;

    return { thirdPartyDataNube, thirdPartySearchName };
};
Given('que el usuario de Siigo Nube {string} un tercero tipo {string}', async function ({ }, nubeAction, nubeThirdPartyType) {
    await initializePageElements.call(this);
    this.userNube = this.user;
    this.nubeAction = nubeAction;
    this.nubeThirdPartyType = nubeThirdPartyType;
    await this.shiftValidate.siigoPos('Cerrado');
    await this.page.waitForTimeout(1000);

    await this.page.close();
    this.page = await initBrowser();
    this.loginPage = new LoginPage(this.page);
    await this.loginPage.siigo(await urlDefine('siigoNube', this.env));
    const loginMultiaccess = new LoginMultiaccess(this.page, this.env);
    this.siigoNubePage = new SiigoNubePage(this.page);
    this.thirdPartyNubeTask = new ThirdPartyNube(this.page, this.env);
    await loginMultiaccess.siigoNube(
        this.username, process.env.POS_PASSWORD, this.userNube.company
    );
    await reloadPageNube.call(this);
});

When('se completan todos los campos obligatorios y no obligatorios', async function ({ }) {
    const { thirdPartyDataNube } = await buildThirdPartyData.call(this, null, this.nubeThirdPartyType);
    this.thirdPartyDataNube = thirdPartyDataNube;

    if (this.nubeAction === 'edita') {
        this.thirdPartySearchName = this.nubeThirdPartyType === 'persona'
            ? this.typePerson
            : this.typeCompany;
        await this.thirdPartyNubeTask.edit(
            this.nubeThirdPartyType,
            this.thirdPartyDataNube,
            this.thirdPartySearchName
        );
    } else {
        this.thirdPartySearchName = thirdPartyDataNube.identification;
        await this.thirdPartyNubeTask.create(this.nubeThirdPartyType, this.thirdPartyDataNube);
    }
});

Then('se guardarán los datos exitosamente en Siigo Nube y Siigo POS', async function ({ }) {
    const activeStatus = await this.siigoNubePage.statusThirdParty.innerText();
    await expect(activeStatus).toContain('Activo');

    await closeBrowser();
    this.page = await initBrowser();
    this.loginPage = new LoginPage(this.page);
    await this.loginPage.siigo(await urlDefine('siigoPos', this.env));

    await initializePageElements.call(this);
    await this.shiftValidate.siigoPos('Cerrado');
    await this.page.waitForTimeout(500);
    await this.authentication.loginPos(this.cashRegisterIndex);
    await this.deleteFlutter.siigoPOS();
    await this.page.waitForSelector(this.menuAndCatalogPage.searchProduct);
    await expect(this.page.locator(this.menuAndCatalogPage.searchProduct)).toBeVisible();
    await this.page.waitForTimeout(1000);

    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyClient)).toBeVisible();
    await this.page.locator(this.thirdPartiesPage.thirdPartyClient).click({ force: true });
    await editThirdParty.call(this, this.page, this.thirdPartySearchName);

    this.panelData = {};
    if (this.nubeThirdPartyType === 'persona') {
        this.panelData.names = await readEditPanelField.call(this, 'Nombres', this.thirdPartiesPage.thirdPartyName);
        this.panelData.lastNames = await readEditPanelField.call(this, 'Apellidos', this.thirdPartiesPage.thirdPartyLastName);
    } else {
        this.panelData.socialReason = await readEditPanelField.call(this, 'Razón social', this.thirdPartiesPage.thirdPartySocialReason);
    }
    this.panelData.phone = await readEditPanelField.call(this, 'Teléfono / Celular', this.thirdPartiesPage.thirdPartyPhone);
});
Then('se mostrará la información completa en todos los datos del tercero diligenciado', async function ({ }) {
    const isPerson = this.nubeThirdPartyType === 'persona';
    const isEdit = this.nubeAction === 'edita';
    if (isPerson) {
        await expect(this.panelData.names).toMatch(isEdit ? new RegExp(this.typePerson) : /Cliente.* AUT/);

        if (!isEdit) {
            await expect(this.panelData.lastNames).toMatch(/Prueba AUT./);
        }
        return;
    }
    await expect(this.panelData.socialReason).toMatch(isEdit ? new RegExp(this.typeCompany) : /Empresa.* AUT/);
});

Then('se visualizaran los datos en Siigo POS', async function ({ }) {
    const data = this.thirdPartyDataNube;
    await expect(this.panelData.phone.replace(/\s/g, '')).toContain(data.phone);
});

Given('que el usuario ha ingresado datos obligatorios para un nuevo cliente tipo empresa', async function ({ }) {
    await initializePageElements.call(this);
    await this.shiftValidate.siigoPos('Cerrado');
    await this.page.waitForTimeout(500);
    await this.authentication.loginPos(this.cashRegisterIndex);
    await this.deleteFlutter.siigoPOS();
    await this.page.waitForSelector(this.menuAndCatalogPage.searchProduct);
    await expect(this.page.locator(this.menuAndCatalogPage.searchProduct)).toBeVisible();
    await this.page.locator(this.thirdPartiesPage.thirdPartyCreate).click({ force: true });
    await this.page.waitForTimeout(1000);
    await this.page.locator(this.thirdPartiesPage.buttonCustomerTypeCompany).click({ force: true });
    await this.page.waitForTimeout(500);
    this.pendingClientType = 'empresa';
    this.pendingIdentification = this.numId;
    this.pendingSocialReason = 'Empresa' + Math.floor(Math.random() * 1000) + ' AUT';
    await this.page.getByLabel('Número de identificación', { exact: true }).last().click({ force: true });
    await this.page.waitForSelector(this.thirdPartiesPage.thirdParIdentification);
    await this.page.locator(this.thirdPartiesPage.thirdParIdentification).click({ force: true });
    await this.page.keyboard.type(this.pendingIdentification, { delay: 30 });
    await this.page.keyboard.press('Tab');
    await this.page.waitForTimeout(500);
    await this.page.getByLabel('Razón social', { exact: true }).last().click({ force: true });
    await this.page.waitForSelector(this.thirdPartiesPage.thirdPartySocialReason);
    await this.page.locator(this.thirdPartiesPage.thirdPartySocialReason).click({ force: true });
    await this.page.keyboard.type(this.pendingSocialReason, { delay: 30 });
    await this.page.keyboard.press('Tab');
    await this.page.waitForTimeout(500);
});

Given('que el usuario ha ingresado datos obligatorios para un nuevo cliente tipo persona', async function ({ }) {
    await initializePageElements.call(this);
    await this.shiftValidate.siigoPos('Cerrado');
    await this.page.waitForTimeout(500);
    await this.authentication.loginPos(this.cashRegisterIndex);
    await this.deleteFlutter.siigoPOS();
    await this.page.waitForSelector(this.menuAndCatalogPage.searchProduct);
    await expect(this.page.locator(this.menuAndCatalogPage.searchProduct)).toBeVisible();
    await this.page.locator(this.thirdPartiesPage.thirdPartyCreate).click({ force: true });
    await this.page.waitForTimeout(500);
    await this.page.waitForSelector(this.thirdPartiesPage.createThirdPartyText);
    await expect(this.page.locator(this.thirdPartiesPage.createThirdPartyText)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.thirdParIdentification)).toBeVisible();
    this.pendingClientType = 'persona';
    this.pendingIdentification = this.thirdPartyDoc;
    this.pendingFirstName = this.thirdPartyName;
    this.pendingLastName = this.thirdPartyLastName;
    await this.page.locator(this.thirdPartiesPage.thirdParIdentification).click({ force: true });
    await this.page.locator(this.thirdPartiesPage.thirdParIdentification).fill(this.pendingIdentification);
    await this.page.waitForTimeout(500);
    await this.page.locator(this.thirdPartiesPage.thirdPartyName).click({ force: true });
    await this.page.locator(this.thirdPartiesPage.thirdPartyName).fill(this.pendingFirstName);
    await this.page.waitForTimeout(500);
    await this.page.locator(this.thirdPartiesPage.thirdPartyLastName).click({ force: true });
    await this.page.locator(this.thirdPartiesPage.thirdPartyLastName).fill(this.pendingLastName);
    await this.page.waitForTimeout(500);
});

When('decide cancelar la creación del cliente', async function ({ }) {
    await this.page.waitForSelector(this.thirdPartiesPage.sidePanelCloseX);
    await expect(this.page.locator(this.thirdPartiesPage.sidePanelCloseX)).toBeVisible();
    await this.page.locator(this.thirdPartiesPage.sidePanelCloseX).click({ force: true });
    await this.page.waitForSelector(this.thirdPartiesPage.cancelCreationModal);
    const cancelCreationModal = await this.page.locator(this.thirdPartiesPage.cancelCreationModal).isVisible();
    await expect(cancelCreationModal).toBeTruthy();
});

When('confirma el descarte de los cambios en la advertencia', async function ({ }) {
    await this.page.locator(this.thirdPartiesPage.cancelCreationModal).click({ force: true });
});

When('elige continuar editando', async function ({ }) {
    await this.page.locator(this.thirdPartiesPage.cancelCreationCerrarBtn).click({ force: true });
});

Then('no se guarda el cliente', async function ({ }) {
    await expect(this.page.locator(this.thirdPartiesPage.cancelCreationModal)).toBeHidden();
    await expect(this.page.locator(this.thirdPartiesPage.sidePanelCreateClientHeader)).toBeHidden();
});

Then('el usuario regresa a la vista de ventas e ingresos', async function ({ }) {
    await this.page.waitForTimeout(500);
    const searchProductVisible = await this.page.locator(this.menuAndCatalogPage.searchProduct).isVisible();
    await expect(searchProductVisible).toBeTruthy();
});

Then('el formulario de creación permanece abierto con los datos ingresados', async function ({ }) {
    await this.page.waitForSelector(this.thirdPartiesPage.createThirdPartyText);
    await expect(this.page.locator(this.thirdPartiesPage.createThirdPartyText)).toBeVisible();

    let getTextareaText = async (textareaSelector) => {
        const locator = this.page.locator(textareaSelector);
        const text = await this.imgToText.siigoPOS(locator);
        return text.replace(/\n/g, ' ').trim();
    };

    if (this.pendingClientType === 'empresa') {
        const identification = await getTextareaText(this.thirdPartiesPage.thirdParIdentification);
        const socialReason = await getTextareaText(this.thirdPartiesPage.thirdPartySocialReason);
        await expect(identification).toBe(this.pendingIdentification);
        await expect(socialReason).toBe(this.pendingSocialReason);
    } else {
        const identification = await getTextareaText(this.thirdPartiesPage.thirdParIdentification);
        const firstName = await getTextareaText(this.thirdPartiesPage.thirdPartyName);
        const lastName = await getTextareaText(this.thirdPartiesPage.thirdPartyLastName);
        await expect(identification).toBe(this.pendingIdentification);
        await expect(firstName).toBe(this.pendingFirstName);
        await expect(lastName).toBe(this.pendingLastName);
    }
});

Then('se visualizara el side panel con los campos del cliente tipo persona', async function ({ }) {
    await this.page.waitForSelector(this.thirdPartiesPage.thirdParIdentification, { state: 'visible' });
    await expect(this.page.locator(this.thirdPartiesPage.thirdParIdentification)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyDv)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyName)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyLastName)).toBeVisible();
    await this.page.locator(this.thirdPartiesPage.thirdPartyEmail).scrollIntoViewIfNeeded();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyEmail)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyPhone)).toBeVisible();
});

When('realiza la acción de crear el cliente sin diligenciar datos', async function ({ }) {
    await this.page.locator(this.thirdPartiesPage.buttonCreateClient).click({ force: true });
    await this.page.waitForTimeout(500);
});

Then('al crear deberá marcarse como {string} los campos Numero de identificacion, Nombres y Apellidos', async function ({ }, requiredFieldMessage) {
    await expect(this.page.locator(this.thirdPartiesPage.hintIdentificationNumber)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.hintIdentificationNumber)).toContainText(requiredFieldMessage);
    await expect(this.page.locator(this.thirdPartiesPage.hintNamesTypePerson)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.hintNamesTypePerson)).toContainText(requiredFieldMessage);
    await expect(this.page.locator(this.thirdPartiesPage.hintSurnamesTypePerson)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.hintSurnamesTypePerson)).toContainText(requiredFieldMessage);
});

Then('se visualizara el side panel con los campos del cliente tipo empresa', async function ({ }) {
    await this.page.waitForSelector(this.thirdPartiesPage.thirdParIdentification, { state: 'visible' });
    await expect(this.page.locator(this.thirdPartiesPage.thirdParIdentification)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyDv)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyDv)).toBeDisabled();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartySocialReason)).toBeVisible();
    await this.page.locator(this.thirdPartiesPage.thirdPartyEmail).scrollIntoViewIfNeeded();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyEmail)).toBeVisible();
    await expect(this.page.locator(this.thirdPartiesPage.thirdPartyPhone)).toBeVisible();
});
