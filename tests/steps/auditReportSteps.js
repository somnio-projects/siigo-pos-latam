const { Before, Given, When, Then } = require('playwright-bdd').createBdd();
const { expect } = require('@playwright/test');
const { getUser } = require("../support/user.js");
const MenuAndCatalogPage = require("../pages/menuAndCatalogPage.js");
const ReportPage = require("../pages/reportPage.js");
const AuditReportPage = require("../pages/auditReportPage.js");
const ShiftPage = require("../pages/shiftPage.js");
const InvoicePage = require("../pages/invoicePage.js");
const LoginPage = require('../tasks/frontend/siigoPos/loginPage.js');
const { initBrowser, urlDefine } = require('../support/utils.js');
const Authentication = require('../tasks/frontend/siigoPos/authentication.js');
const GetFormattedDateTime = require('../tasks/frontend/siigoPos/getFormattedDateTime.js');
const ReadExcel = require('../support/readExcel.js');



Before({ tags: "@RegressionCycle6 and @auditReport", priority: 1 }, async function ({ }) {
    const env = process.env.ENV;
    this.env = env;
    this.username = 'pow.auto.qa@siigo.com';
});


const userAndCashRegisterIndex = {
    QA: {
        premium: {
            userIndex: 1,
            cashRegisterIndex: 0
        }
    },
    ST: {
        premium: {
            userIndex: 3,
            cashRegisterIndex: 0
        }
    },
    PRO: {
        premium: {
            userIndex: 1,
            cashRegisterIndex: 2
        }
    }
};

const dateWithoutRecords = '01/01/2020';

const customPeriod = 'Personalizado';

const yesterdayPeriod = 'Ayer';

const periodMaxAttempts = 3;

const activityMaxAttempts = 3;

const nonexistentDocumentPrefix = 'DocInexistente';

const clearFiltersOption = 'Limpiar';

const userFilterLabel = 'Usuario';

const preAccountBillingActivity = 'Facturación de precuenta';

const thisMonthPeriod = 'Este mes';

const searchMaxAttempts = 5;

const downloadTimeout = 30000;

const blockedDownloadWait = 1000;

const cancelInvoiceActivity = 'Anulación de factura';

const auditActivityTypes = ['Edición de cantidades', 'Edición de propina', 'Cierre de turno', 'Apertura de turno', 'Eliminación de item', 'Edición de impuesto', 'Edición de tercero'];

const auditMonthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const initializePageElements = async function () {
    const config = userAndCashRegisterIndex[this.env]['premium'];
    this.user = await getUser(this.env, config.userIndex);
    this.cashRegisterIndex = config.cashRegisterIndex;

    this.menuAndCatalogPage = new MenuAndCatalogPage(this.page);
    this.reportPage = new ReportPage(this.page);
    this.auditReportPage = new AuditReportPage(this.page);
    this.shiftPage = new ShiftPage(this.page);
    this.invoicePage = new InvoicePage(this.page);
    this.authentication = new Authentication(this.page, this.env, this.username, this.user);
};

async function initBrowserPos() {
    this.page = await initBrowser();
    this.loginPage = new LoginPage(this.page);
    await this.loginPage.siigo(await urlDefine('siigoPos', this.env));
};

async function loginPos(cashRegisterIndex) {
    await this.authentication.loginPos(cashRegisterIndex);
};

async function openAuditReport() {
    await this.page.waitForSelector(this.menuAndCatalogPage.option);
    await this.page.locator(this.menuAndCatalogPage.option).click({ force: true });
    await this.page.waitForSelector(this.menuAndCatalogPage.report);
    await this.page.locator(this.menuAndCatalogPage.report).click({ force: true });
    await this.page.waitForSelector(this.reportPage.reportAudit);
    await this.page.locator(this.reportPage.reportAudit).click({ force: true });
    await expect(this.auditReportPage.searchField).toBeVisible();
};

async function typeCalendarDate(dateField, date) {
    await this.page.locator(dateField).click({ force: true });
    await this.page.waitForSelector(this.shiftPage.editDateRange);
    await this.page.locator(this.shiftPage.editDateRange).click({ force: true });
    await this.page.waitForSelector(this.shiftPage.dateinput);
    await this.page.locator(this.shiftPage.dateinput).fill(date);
    await this.page.locator(this.shiftPage.acceptCalendarButton).click({ force: true });
    await this.page.waitForSelector(this.shiftPage.dateinput, { state: 'hidden' });
};

async function waitAuditResults() {
    await this.page.locator(this.auditReportPage.emptyTitle).or(this.page.locator(this.auditReportPage.rows).first()).waitFor();
};

async function selectPeriod(period) {
    const periodDropdown = this.page.locator(this.reportPage.periodDropdown);
    for (let attempt = 1; attempt <= periodMaxAttempts; attempt++) {
        await periodDropdown.click({ force: true });
        await this.page.waitForSelector(this.reportPage.filterOptionButton(period));
        await this.page.locator(this.reportPage.filterOptionButton(period)).click({ force: true });
        await this.page.waitForSelector(this.reportPage.filterOptionButton(yesterdayPeriod), { state: 'hidden' });
        await this.page.waitForTimeout(1000);
        if ((await periodDropdown.textContent()).includes(period)) {
            break;
        }
    }
    await expect(periodDropdown).toContainText(period);
};

async function openAuditFilters() {
    await waitAuditResults.call(this);
    await this.page.waitForSelector(this.invoicePage.reportFilter);
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodDropdown);
};

async function selectActivityType(activityType) {
    const selectedActivity = this.page.locator(this.auditReportPage.selectedActivityType);
    const activityOption = this.page.locator(this.reportPage.filterOptionButton(activityType)).first();
    for (let attempt = 1; attempt <= activityMaxAttempts; attempt++) {
        if (await selectedActivity.count() <= 1) {
            await this.page.locator(this.auditReportPage.activityTypeDropdown).click({ force: true });
        }
        await activityOption.click({ force: true });
        await this.page.waitForTimeout(1000);
        if (await selectedActivity.count() === 1) {
            break;
        }
    }
    await expect(selectedActivity).toHaveCount(1);
    await expect(selectedActivity).toContainText(activityType);
};

function todayFilterDate(formattedDateNum) {
    return formattedDateNum.split('/').reverse().join('-');
};

async function filterAuditByCustomPeriod(date) {
    await openAuditFilters.call(this);
    await selectPeriod.call(this, customPeriod);
    await this.page.waitForSelector(this.invoicePage.startDate);
    await typeCalendarDate.call(this, this.invoicePage.startDate, date);
    await typeCalendarDate.call(this, this.reportPage.endDate, date);
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await waitAuditResults.call(this);
};

async function searchRelatedDocument(term) {
    const search = this.auditReportPage.searchField;
    await expect(search).toBeVisible();
    await search.click({ force: true });
    await search.fill(term);
    await expect(search).toHaveValue(term);
};

async function readCellTexts(cells) {
    const texts = await this.page.locator(cells).allTextContents();
    return texts.map(text => text.trim());
};

async function findPreAccountBillingDocument() {
    await waitAuditResults.call(this);
    const activityTypes = await readCellTexts.call(this, this.auditReportPage.activityTypeCells);
    const relatedDocuments = await readCellTexts.call(this, this.auditReportPage.relatedDocumentCells);
    const index = activityTypes.findIndex((activityType, row) => activityType === preAccountBillingActivity && relatedDocuments[row]);
    return index === -1 ? undefined : relatedDocuments[index];
};

async function filterAuditByPeriod(period) {
    await openAuditFilters.call(this);
    await selectPeriod.call(this, period);
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await waitAuditResults.call(this);
};

async function waitSearchedRecords(term) {
    const expected = term.toLowerCase();
    let relatedDocuments = [];
    for (let attempt = 1; attempt <= searchMaxAttempts; attempt++) {
        await searchRelatedDocument.call(this, term);
        await this.page.waitForTimeout(1000);
        relatedDocuments = await readCellTexts.call(this, this.auditReportPage.relatedDocumentCells);
        if (relatedDocuments.length > 0 && relatedDocuments.every(document => document.toLowerCase().includes(expected))) {
            break;
        }
    }
    await expect(relatedDocuments.length).toBeGreaterThan(0);
    return relatedDocuments;
};

async function downloadAuditExcel() {
    await waitAuditResults.call(this);
    if (await this.page.locator(this.auditReportPage.emptyTitle).isVisible()) {
        await filterAuditByPeriod.call(this, thisMonthPeriod);
    }
    const downloadPromise = this.page.waitForEvent('download', { timeout: downloadTimeout });
    await this.page.locator(this.auditReportPage.downloadExcelButton).click({ force: true });
    return downloadPromise;
};

async function tryDownloadEmptyAuditExcel() {
    await expect(this.page.locator(this.auditReportPage.emptyTitle)).toBeVisible();
    this.auditDownloads = 0;
    this.page.on('download', () => { this.auditDownloads++; });
    await this.page.locator(this.auditReportPage.downloadExcelButton).click({ force: true });
    await this.page.waitForTimeout(blockedDownloadWait);
};

function parseAuditDate(text) {
    const value = text.toLowerCase();
    const numeric = value.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (numeric) {
        return `${numeric[3]}-${numeric[2].padStart(2, '0')}-${numeric[1].padStart(2, '0')}`;
    }
    const named = value.match(/(\d{1,2})\s+(?:de\s+)?([a-zñ]{3})[a-zñ]*\.?\s+(?:de\s+)?(\d{4})/);
    const month = named ? auditMonthNames.indexOf(named[2]) : -1;
    return month === -1 ? undefined : `${named[3]}-${String(month + 1).padStart(2, '0')}-${named[1].padStart(2, '0')}`;
};

function isoToFilterDate(isoDate) {
    return isoDate.split('-').reverse().join('/');
};

async function findRecordDate(relatedDocument) {
    const relatedDocuments = await readCellTexts.call(this, this.auditReportPage.relatedDocumentCells);
    const dates = await readCellTexts.call(this, this.auditReportPage.rows);
    return parseAuditDate(dates[relatedDocuments.indexOf(relatedDocument)] ?? '');
};

async function filterAuditByDateRange(period, startDate, endDate) {
    await openAuditFilters.call(this);
    await selectPeriod.call(this, period);
    await this.page.waitForSelector(this.invoicePage.startDate);
    await typeCalendarDate.call(this, this.invoicePage.startDate, startDate);
    await typeCalendarDate.call(this, this.reportPage.endDate, endDate);
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await waitAuditResults.call(this);
};

async function readDatesOutOfRange(startDate, endDate) {
    const dates = await readCellTexts.call(this, this.auditReportPage.rows);
    return {
        total: dates.length,
        outOfRange: dates.filter(text => {
            const date = parseAuditDate(text);
            return !date || date < startDate || date > endDate;
        })
    };
};

async function readAuditRecordsTotal() {
    const recordsSummary = this.page.locator(this.auditReportPage.recordsSummary);
    await expect(recordsSummary).toBeVisible();
    const totalRecords = (await recordsSummary.textContent()).match(/de (\d+) registros/);
    await expect(totalRecords).not.toBeNull();
    return totalRecords[1];
};

function countExcelRecords(rows, relatedDocuments) {
    const expected = new Set(relatedDocuments.map(document => document.toLowerCase()));
    return rows.filter(values => values.some(cell => expected.has(String(cell ?? '').trim().toLowerCase()))).length;
};

async function validateEmptyTitle(title) {
    await expect(this.page.locator(this.auditReportPage.emptyImage)).toBeVisible();
    await expect(this.page.locator(this.auditReportPage.emptyTitle)).toHaveText(title);
};

async function validateEmptyMessage(message) {
    await expect(this.page.locator(this.auditReportPage.emptyMessage)).toHaveText(message);
};

Given('que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría', async function ({ }) {
    if (!this.page) {
        await initBrowserPos.call(this);
        await initializePageElements.call(this);
        await loginPos.call(this, this.cashRegisterIndex);
    }
    await openAuditReport.call(this);
});

When('aplica un filtro de fecha para un periodo que no tiene movimientos registrados', async function ({ }) {
    await filterAuditByCustomPeriod.call(this, dateWithoutRecords);
});

When('busca por un {string} inexistente en el buscador del reporte', async function ({ }, relatedDocumentLabel) {
    await waitAuditResults.call(this);
    await searchRelatedDocument.call(this, `${nonexistentDocumentPrefix}${Date.now()}`);
    await this.page.waitForSelector(this.auditReportPage.emptyTitle);
});

Then('se visualizará la ilustración de estado vacío junto con el título {string}', async function ({ }, title) {
    await validateEmptyTitle.call(this, title);
});

Then('se mostrará el mensaje descriptivo {string}', async function ({ }, message) {
    await validateEmptyMessage.call(this, message);
});

Then('no se visualizarán registros en el listado', async function ({ }) {
    await expect(this.page.locator(this.auditReportPage.rows)).toHaveCount(0);
    await expect(this.page.locator(this.auditReportPage.recordsSummary)).toHaveCount(0);
});

Then('se visualizará el mensaje {string} con el texto {string}', async function ({ }, title, message) {
    await validateEmptyTitle.call(this, title);
    await validateEmptyMessage.call(this, message);
});

When('selecciona en los filtros el periodo {string}', async function ({ }, period) {
    await openAuditFilters.call(this);
    await selectPeriod.call(this, period);
});

When('el tipo de actividad {string} sin aplicarlos', async function ({ }, activityType) {
    await selectActivityType.call(this, activityType);
});

When('limpia los filtros del reporte', async function ({ }) {
    await this.page.locator(this.reportPage.optionButton(clearFiltersOption)).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodDropdown, { state: 'hidden' });
    await waitAuditResults.call(this);
});

Then('se visualizarán los filtros con los valores por defecto', async function ({ }) {
    const { formattedDateNum } = await new GetFormattedDateTime().siigoPos();
    const today = todayFilterDate(formattedDateNum);
    await openAuditFilters.call(this);
    await expect(this.page.locator(this.auditReportPage.dateFilterRadio)).toHaveAttribute('aria-checked', 'true');
    await expect(this.page.locator(this.auditReportPage.todayPeriodSelected)).toBeVisible();
    await expect(this.page.locator(this.auditReportPage.startDateField)).toHaveAttribute('aria-label', today);
    await expect(this.page.locator(this.auditReportPage.endDateField)).toHaveAttribute('aria-label', today);
    await expect(this.page.locator(this.auditReportPage.selectedActivityType)).toHaveCount(0);
    await expect(this.page.locator(this.auditReportPage.userDropdown)).toHaveText(userFilterLabel);
});

Given('existen registros de facturación de precuenta asociados al documento relacionado {string}', async function ({ }, relatedDocumentLabel) {
    let relatedDocument = await findPreAccountBillingDocument.call(this);
    if (!relatedDocument) {
        await filterAuditByPeriod.call(this, thisMonthPeriod);
        relatedDocument = await findPreAccountBillingDocument.call(this);
    }
    await expect(relatedDocument).toBeTruthy();
    this.auditRelatedDocument = relatedDocument;
});

When('busca por el {string} en el buscador del reporte', async function ({ }, relatedDocumentLabel) {
    this.auditRecordsTotal = await readAuditRecordsTotal.call(this);
    this.auditRowsCount = await this.page.locator(this.auditReportPage.rows).count();
    this.auditSearchedDocuments = await waitSearchedRecords.call(this, this.auditRelatedDocument);
});

When('descarga el reporte de Auditoría en Excel', async function ({ }) {
    this.download = await downloadAuditExcel.call(this);
    this.auditExcelRows = await ReadExcel.readWorksheetRows(await this.download.path());
});

Then('se iniciará la descarga de un archivo en formato Excel', async function ({ }) {
    await expect(this.download.suggestedFilename()).toMatch(/\.xlsx$/);
});

Then('la data descargada en el excel contiene los registros existentes', async function ({ }) {
    const totalRecords = (await this.page.locator(this.auditReportPage.recordsSummary).textContent()).match(/de (\d+) registros/);
    await expect(totalRecords).toBeTruthy();
    await expect(countExcelRecords(this.auditExcelRows, this.auditSearchedDocuments)).toBe(Number(totalRecords[1]));
});

Then('el archivo contendrá las columnas:', async function ({ }, dataTable) {
    const expectedColumns = dataTable.raw()[0].map(column => column.trim());
    const rows = this.auditExcelRows.map(values => values.map(cell => String(cell ?? '').trim()));
    const headerRow = rows.find(values => values.includes(expectedColumns[0])) ?? [];
    await expect(headerRow).toEqual(expect.arrayContaining(expectedColumns));
});

Given('aplicó un filtro de fecha para un periodo que no tiene movimientos registrados', async function ({ }) {
    await filterAuditByCustomPeriod.call(this, dateWithoutRecords);
});

When('intenta descargar el reporte de Auditoría en Excel', async function ({ }) {
    await tryDownloadEmptyAuditExcel.call(this);
});

Then('se visualizara la descarga del reporte de auditoria en estado disable', async function ({ }) {
    await expect(this.page.locator(this.auditReportPage.downloadExcelButton)).toBeDisabled();
    await expect(this.auditDownloads).toBe(0);
});

When('aplica un filtro de fecha con el periodo {string} entre una fecha de inicio y una fecha de fin', async function ({ }, period) {
    const { formattedDateNum } = await new GetFormattedDateTime().siigoPos();
    const recordDate = await findRecordDate.call(this, this.auditRelatedDocument);
    await expect(recordDate).toBeTruthy();
    this.auditStartDate = recordDate;
    this.auditEndDate = todayFilterDate(formattedDateNum);
    await filterAuditByDateRange.call(this, period, isoToFilterDate(this.auditStartDate), formattedDateNum);
});

Then('se visualizarán en el listado únicamente registros dentro del periodo seleccionado', async function ({ }) {
    if (this.auditPeriod && await this.page.locator(this.auditReportPage.emptyTitle).isVisible()) {
        await expect(this.page.locator(this.auditReportPage.appliedFilterChip(`Periodo: ${this.auditPeriod}`))).toBeVisible();
        return;
    }
    let result = { total: 0, outOfRange: [] };
    for (let attempt = 1; attempt <= searchMaxAttempts; attempt++) {
        result = await readDatesOutOfRange.call(this, this.auditStartDate, this.auditEndDate);
        if (result.total > 0 && result.outOfRange.length === 0) {
            break;
        }
        await this.page.waitForTimeout(1000);
    }
    await expect(result.total).toBeGreaterThan(0);
    await expect(result.outOfRange).toEqual([]);
});

When('borra el texto del buscador del reporte', async function ({ }) {
    await searchRelatedDocument.call(this, '');
    await waitAuditResults.call(this);
});

Then('se actualizará el listado mostrando nuevamente todos los registros del reporte', async function ({ }) {
    await expect(this.page.locator(this.auditReportPage.rows)).toHaveCount(this.auditRowsCount);
});

Then('el contador de paginación reflejará la misma cantidad de registros que antes de la búsqueda', async function ({ }) {
    await expect(this.page.locator(this.auditReportPage.recordsSummary)).toContainText(`de ${this.auditRecordsTotal} registros`);
});

When('realiza modificaciones dentro del panel de filtros', async function ({ }) {
    await waitAuditResults.call(this);
    this.auditRowsCount = await this.page.locator(this.auditReportPage.rows).count();
    this.auditRecordsSummary = await this.page.locator(this.auditReportPage.recordsSummary).allTextContents();
    this.auditFiltersCount = await this.page.locator(this.auditReportPage.filtersCountBadge).allTextContents();
    await openAuditFilters.call(this);
    await selectPeriod.call(this, thisMonthPeriod);
    await selectActivityType.call(this, cancelInvoiceActivity);
});

When('sale sin guardar cambios', async function ({ }) {
    await this.page.locator(this.auditReportPage.filtersCloseButton).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodDropdown, { state: 'hidden' });
    await waitAuditResults.call(this);
});

Then('se visualizara el reporte de Auditoria sin ningun filtro aplicado', async function ({ }) {
    await expect(this.page.locator(this.auditReportPage.filtersCountBadge)).toHaveText(this.auditFiltersCount);
    await expect(this.page.locator(this.auditReportPage.appliedFilterChip(`Periodo: ${thisMonthPeriod}`))).toHaveCount(0);
    await expect(this.page.locator(this.auditReportPage.appliedFilterChip(`: ${cancelInvoiceActivity}`))).toHaveCount(0);
    await expect(this.page.locator(this.auditReportPage.rows)).toHaveCount(this.auditRowsCount);
    await expect(this.page.locator(this.auditReportPage.recordsSummary)).toHaveText(this.auditRecordsSummary);
});

When('realiza modificaciones en todos los campos del panel de filtros', async function ({ }) {
    await openAuditFilters.call(this);
    await selectPeriod.call(this, customPeriod);
    await this.page.waitForSelector(this.invoicePage.startDate);
    await typeCalendarDate.call(this, this.invoicePage.startDate, dateWithoutRecords);
    await expect(this.page.locator(this.auditReportPage.startDateField)).toHaveAttribute('aria-label', todayFilterDate(dateWithoutRecords));
    await selectActivityType.call(this, cancelInvoiceActivity);
    await this.page.locator(this.auditReportPage.userDropdown).click({ force: true });
    await this.page.locator(this.auditReportPage.firstUserOption).click({ force: true });
    await expect(this.page.locator(this.auditReportPage.userDropdown)).not.toHaveText(userFilterLabel);
    await this.page.locator(this.auditReportPage.shiftFilterRadio).click({ force: true });
    await expect(this.page.locator(this.auditReportPage.shiftFilterRadio)).toHaveAttribute('aria-checked', 'true');
});

When('limpia los filtros del panel', async function ({ }) {
    await this.page.locator(this.reportPage.optionButton(clearFiltersOption)).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodDropdown, { state: 'hidden' });
    await waitAuditResults.call(this);
});

Then('se visualizarán los filtros del panel con los valores por defecto', async function ({ }) {
    const { formattedDateNum } = await new GetFormattedDateTime().siigoPos();
    const today = todayFilterDate(formattedDateNum);
    await openAuditFilters.call(this);
    await expect(this.page.locator(this.auditReportPage.dateFilterRadio)).toHaveAttribute('aria-checked', 'true');
    await expect(this.page.locator(this.auditReportPage.shiftFilterRadio)).toHaveAttribute('aria-checked', 'false');
    await expect(this.page.locator(this.auditReportPage.todayPeriodSelected)).toBeVisible();
    await expect(this.page.locator(this.auditReportPage.startDateField)).toHaveAttribute('aria-label', today);
    await expect(this.page.locator(this.auditReportPage.endDateField)).toHaveAttribute('aria-label', today);
    await expect(this.page.locator(this.auditReportPage.selectedActivityType)).toHaveCount(0);
    await expect(this.page.locator(this.auditReportPage.userDropdown)).toHaveText(userFilterLabel);
});

async function selectRandomActivityType() {
    const options = this.page.locator(this.auditReportPage.selectedActivityType);
    const activityType = auditActivityTypes[Math.floor(Math.random() * auditActivityTypes.length)];
    const option = this.page.locator(this.auditReportPage.activityTypeOption(activityType)).first();
    await this.page.locator(this.auditReportPage.activityTypeDropdown).click({ force: true });
    await option.scrollIntoViewIfNeeded();
    await option.click({ force: true });
    await expect(options).toHaveCount(1);
    await expect(options).toContainText(activityType);
    return activityType;
};

When('selecciona un tipo de actividad dentro del panel de filtros', async function ({ $testInfo }) {
    await openAuditFilters.call(this);
    this.auditActivityType = await selectRandomActivityType.call(this);
    await $testInfo.attach('Tipo de actividad', { body: this.auditActivityType, contentType: 'text/plain' });
});

When('aplica los filtros del panel', async function ({ }) {
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodDropdown, { state: 'hidden' });
    await waitAuditResults.call(this);
});

Then('se visualizará el reporte de Auditoría únicamente con registros del tipo de actividad seleccionado', async function ({ }) {
    let activityTypes = [];
    for (let attempt = 1; attempt <= searchMaxAttempts; attempt++) {
        if (await this.page.locator(this.auditReportPage.emptyTitle).isVisible()) {
            return;
        }
        activityTypes = await readCellTexts.call(this, this.auditReportPage.activityTypeCells);
        if (activityTypes.length > 0 && activityTypes.every(activityType => activityType === this.auditActivityType)) {
            break;
        }
        await this.page.waitForTimeout(1000);
    }
    await expect(activityTypes.length).toBeGreaterThan(0);
    await expect(activityTypes).toEqual(activityTypes.map(() => this.auditActivityType));
});

async function readFilterDate(dateField) {
    const filterDate = this.page.locator(dateField);
    await expect(filterDate).toHaveAttribute('aria-label', /^\d{4}-\d{2}-\d{2}$/);
    return filterDate.getAttribute('aria-label');
};

When('aplica un filtro de fecha con el periodo {string}', async function ({ }, period) {
    await openAuditFilters.call(this);
    await selectPeriod.call(this, period);
    this.auditStartDate = await readFilterDate.call(this, this.auditReportPage.startDateField);
    this.auditEndDate = await readFilterDate.call(this, this.auditReportPage.endDateField);
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodDropdown, { state: 'hidden' });
    await waitAuditResults.call(this);
    this.auditPeriod = period;
});
