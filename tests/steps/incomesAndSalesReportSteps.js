const { Before, Given, When, Then } = require('playwright-bdd').createBdd();
const { expect } = require('@playwright/test');
const ImgToText = require('../support/imgToText.js');
const AuthenticatePosB2c = require('../tasks/backend/b2c/authenticatePosB2c.js');
const ValidationShift = require('../tasks/backend/siigoPos/validationShift.js');
const CreateElectronicInvoice = require('../tasks/backend/siigoPos/createElectronicInvoice.js')
const CreateCreditNote = require('../tasks/backend/siigoPos/createCreditNote.js')
const Acentry = require('../tasks/backend/siigoPos/acentry.js');
const AcentrySyncInvoice = require('../tasks/backend/siigoPos/acentrySyncInvoice.js');
const { getUser } = require("../support/user.js");
const MenuAndCatalogPage = require("../pages/menuAndCatalogPage.js");
const InvoicePage = require("../pages/invoicePage.js");
const ReportPage = require("../pages/reportPage.js");
const SiigoNubePage = require('../pages/siigoNubePage.js');
const LoginPage = require('../tasks/frontend/siigoPos/loginPage.js');
const { initBrowser, urlDefine } = require('../support/utils.js');
const GetFormattedDateTime = require('../tasks/frontend/siigoPos/getFormattedDateTime.js');
const ShiftValidate = require('../tasks/frontend/siigoPos/shiftValidate.js');
const Authentication = require('../tasks/frontend/siigoPos/authentication.js');
const ShiftPage = require("../pages/shiftPage.js");
const ProductPage = require('../pages/productPage.js');
const CreateIncomingDocument = require('../tasks/backend/siigoPos/createIncomingDocument.js');
const DownloadExcel = require('../tasks/frontend/siigoPos/downloadExcel.js');
const SalesReportExcel = require('../support/salesReportExcel.js');
const Shift = require('../tasks/frontend/siigoPos/shift.js');



Before({ tags: "@RegressionCycle3 and @incomesAndSalesReport", priority: 1 }, async function ({ }) {
    const env = process.env.ENV;
    this.env = env;
    this.username = 'pow.auto.qa@siigo.com';
});


const userAndCashRegisterIndex = {
    QA: {
        premium: {
            userIndex: 1,
            cashRegisterIndex: 0
        },
        posInicio: {
            userIndex: 5,
            cashRegisterIndex: 0
        }
    },
    ST: {
        premium: {
            userIndex: 3,
            cashRegisterIndex: 0
        },
        posInicio: {
            userIndex: 4,
            cashRegisterIndex: 0
        }
    },
    PRO: {
        premium: {
            userIndex: 1,
            cashRegisterIndex: 2
        },
        posInicio: {
            userIndex: 3,
            cashRegisterIndex: 0
        }
    }
};

const initializePageElements = async function () {
    const config = userAndCashRegisterIndex[this.env]['premium'];
    this.user = await getUser(this.env, config.userIndex);
    this.cashRegisterIndex = config.cashRegisterIndex;

    this.imgToText = new ImgToText(this.page);
    const endpoint = await urlDefine('siigoPos', this.env);
    this.endpointPayments = `${endpoint}/sales/payments`;
    this.menuAndCatalogPage = new MenuAndCatalogPage(this.page);
    this.shiftPage = new ShiftPage(this.page);
    this.invoicePage = new InvoicePage(this.page);
    this.reportPage = new ReportPage(this.page);
    this.siigoNubePage = new SiigoNubePage(this.page);
    this.getFormattedCurrentDate = new GetFormattedDateTime();
    this.shiftValidate = new ShiftValidate(this.env, this.username, this.user, this.cashRegisterIndex);
    this.authentication = new Authentication(this.page, this.env, this.username, this.user);
    this.productPage = new ProductPage(this.page);
};

const excelColumns = SalesReportExcel.columns;

const paymentMethodReportLabels = {
    cash: 'Efectivo',
    card: 'Tarjeta',
    onlinePayment: 'Pagos en línea',
    other: 'Otros',
    credit: 'Crédito'
};

const summaryColumns = [...Object.keys(paymentMethodReportLabels), 'refunds'];

const noDownloadTimeout = 3000;

const dateWithoutDocuments = '01/01/2020';

const randomFilterPeriods = ['Ayer', 'Esta semana', 'Este mes'];

const currentDayPeriods = ['Esta semana', 'Este mes'];

const randomFilterReceiptTypes = ['Comprobante POS', 'Factura de venta', 'Documento de ingreso', 'Nota crédito'];

const randomFilterPaymentMethods = ['Crédito', 'Efectivo', 'Otros', 'Pagos en línea', 'Tarjetas'];

const randomFilterStates = ['Aprobado', 'En proceso', 'Rechazado', 'Guardado', 'Cancelado'];

const issuedInvoiceStates = ['Aprobado', 'En proceso'];

const stateReportCodes = {
    'Aprobado': 'accepted',
    'En proceso': 'processing',
    'Rechazado': 'rejected',
    'Guardado': 'saved',
    'Cancelado': 'canceled'
};

const defaultReportPeriod = 'Hoy';

const defaultReceiptType = 'Todos';

const reportMonthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

async function initBrowserPos() {
    this.page = await initBrowser();
    this.loginPage = new LoginPage(this.page);
    await this.loginPage.siigo(await urlDefine('siigoPos', this.env));
};

async function authToken() {
    let tokenPos;
    const cashId = this.user.dataBranchOffice[0].cashRegister[this.cashRegisterIndex].cashId;
    const authenticatePosB2c = new AuthenticatePosB2c(this.env, this.user, process.env.POS_PASSWORD);
    const tokenPosB2c = await authenticatePosB2c.execute();
    tokenPos = tokenPosB2c.access_token;

    const validationShift = new ValidationShift(this.env, tokenPos, cashId);
    const shiftId = await validationShift.siigoPos();

    return { tokenPos, shiftId };
};

async function sendCreditNote() {
    const cashId = this.user.dataBranchOffice[0].cashRegister[this.cashRegisterIndex].cashId;
    const { tokenPos, shiftId } = await authToken.call(this);
    const createElectronicInvoice = new CreateElectronicInvoice(this.env, tokenPos, 'Efectivo', shiftId, cashId);
    const invoiceId = await createElectronicInvoice.execute();
    const acentrySyncInvoice = new AcentrySyncInvoice(this.env, tokenPos, invoiceId);
    await this.page.waitForTimeout(1000);

    let responseBody, cufe;
    for (let retries = 0; retries < 3 && !cufe; retries++) {
        if (retries > 0) await this.page.waitForTimeout(2000);
        responseBody = await acentrySyncInvoice.siigoPos();
        cufe = responseBody?.entry?.cufe || null;
    }

    this.creditNoteData = {};
    this.creditNoteData.cufe = cufe;
    this.creditNoteData.docNumber = responseBody.entry.docNumber;
    this.creditNoteData.docDate = responseBody.entry.docDate;
    this.creditNoteData.acEntryID = responseBody.entry.acEntryID;
    await creditNote.call(this, tokenPos, shiftId);
};

let docNameCreditNote;
async function creditNote(tokenPos, shiftId) {
    const createCreditNote = new CreateCreditNote(this.env, tokenPos, 'creditNoteElectronic', shiftId, this.user.dataBranchOffice[0].cashRegister[this.cashRegisterIndex].cashId, this.creditNoteData);
    const creditId = await createCreditNote.execute();
    const acentry = new Acentry(this.env, tokenPos, creditId);
    const responseBodyCreditNote = await acentry.siigoPos();
    docNameCreditNote = responseBodyCreditNote.DocName;
};

async function generateIncomingDocument() {
    await this.shiftValidate.siigoPos('Abierto');
    const { tokenPos, shiftId } = await authToken.call(this);
    const createIncomingDocument = new CreateIncomingDocument(this.env, tokenPos, 'Efectivo', shiftId);
    await createIncomingDocument.execute();
};

async function openSalesAndIncomeReport() {
    await this.page.waitForSelector(this.menuAndCatalogPage.option);
    await this.page.locator(this.menuAndCatalogPage.option).click({ force: true });
    await this.page.waitForSelector(this.menuAndCatalogPage.report);
    await this.page.locator(this.menuAndCatalogPage.report).click({ force: true });
    await this.page.waitForSelector(this.reportPage.reportAndIncome);
    await this.page.locator(this.reportPage.reportAndIncome).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodFilter);
    await this.page.waitForSelector(this.menuAndCatalogPage.downloadExcel);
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

function parseAmount(text) {
    return Number(String(text).replace(/\./g, '').replace(',', '.'));
};

function toAmount(value) {
    return Number(value).toFixed(2);
};

async function readReportCell(selector, options) {
    return this.page.locator(selector).evaluate(cell => cell.querySelector('textarea')?.getAttribute('aria-label') ?? cell.textContent.trim(), undefined, options);
};

async function readSummaryAmount(selector) {
    const text = await this.imgToText.siigoPOS(this.page.locator(selector));
    const amount = text.match(/\d{1,3}(?:\.\d{3})*,\d{2}/);
    await expect(amount, `No fue posible extraer el valor del resumen: ${text}`).not.toBeNull();
    return parseAmount(amount[0]);
};

async function readReportRow(rowId, options) {
    const { reportColumn, reportDateColumn, reportColumnAfterVoucher } = this.reportPage;
    const [voucher, date, invoiceType, seller, shift, client, total, paymentMethods, state] = await Promise.all([
        reportColumn('voucherNoColumn', rowId),
        reportDateColumn(rowId),
        reportColumn('invoiceTypeColumn', rowId),
        reportColumnAfterVoucher(rowId, 2),
        reportColumnAfterVoucher(rowId, 3),
        reportColumn('thirdPartyNameColumn', rowId),
        reportColumnAfterVoucher(rowId, 5),
        reportColumn('paymentMethodsColumn', rowId),
        reportColumn('stateColumn', rowId)
    ].map(selector => readReportCell.call(this, selector, options)));

    return { voucher: voucher.split(' ')[0], date, invoiceType, seller, shift, client, total, paymentMethods, state };
};

async function readReportRows() {
    if (!this.reportRows) {
        const rowIds = await this.page.locator(this.reportPage.voucherCells).evaluateAll(cells =>
            cells.map(cell => cell.getAttribute('flt-semantics-identifier').split('-').pop()));
        this.reportRows = await Promise.all(rowIds.map(rowId => readReportRow.call(this, rowId)));
    }
    return this.reportRows;
};

function findExcelRecord(voucher) {
    const record = this.salesReportExcel.records.find(row => row[excelColumns.voucher] === voucher);
    expect(record, `El comprobante ${voucher} del reporte no se encontró en el archivo Excel`).toBeDefined();
    return record;
};

async function compareReportRowsWithExcel() {
    const reportRows = await readReportRows.call(this);
    await expect(reportRows.length).toBeGreaterThan(0);

    for (const reportRow of reportRows) {
        const record = findExcelRecord.call(this, reportRow.voucher);
        await expect(this.getFormattedCurrentDate.excelDateTime(reportRow.date)).toBe(record[excelColumns.dateTime]);
        await expect(reportRow.invoiceType.trim()).toContain(record[excelColumns.invoiceType].trim());
        await expect(reportRow.seller.trim()).toContain(record[excelColumns.seller].trim());
        await expect(reportRow.shift.trim()).toContain(String(record[excelColumns.shift]).trim());
        await expect(reportRow.client.trim()).toContain(record[excelColumns.client].trim());
        await expect(toAmount(parseAmount(reportRow.total))).toBe(toAmount(record[excelColumns.total]));
        const stateMap = { guardado: 'saved', anulado: 'voided', aprobado: "accepted" };
        const excelState = String(record[excelColumns.state]).toLowerCase();
        const expectedState = stateMap[excelState] ?? excelState;
        await expect(reportRow.state.toLowerCase().trim()).toContain(expectedState.trim());
    }
};

async function createReportDocument(documentType, paymentMethod) {
    const cashId = this.user.dataBranchOffice[0].cashRegister[this.cashRegisterIndex].cashId;
    const { task: CreateDocument, ...document } = reportDocuments[documentType];
    await this.shiftValidate.siigoPos('Abierto');
    const { tokenPos, shiftId } = await authToken.call(this);
    const invoiceId = await new CreateDocument(this.env, tokenPos, paymentMethod, shiftId, cashId).execute();
    const responseBody = await new Acentry(this.env, tokenPos, invoiceId).siigoPos();
    this.reportDocument = { ...document, docName: responseBody.DocName };
};

async function searchReportDocument(paymentMethod) {
    const { filterOption, docName } = this.reportDocument;
    await this.page.waitForTimeout(500);
    await this.page.waitForSelector(this.invoicePage.reportFilter);
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.filterTypeOfReceipt);
    await expect(this.page.locator(this.invoicePage.filterTypeOfReceipt)).toBeVisible();
    await this.page.locator(this.invoicePage.filterTypeOfReceipt).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.allReceipts);
    await expect(this.page.locator(this.invoicePage.allReceipts)).toBeVisible();
    await this.page.locator(this.invoicePage.allReceipts).click({ force: true });
    await this.page.waitForTimeout(500);
    await this.page.waitForSelector(this.reportPage.receiptTypeOption(filterOption));
    await this.page.locator(this.reportPage.receiptTypeOption(filterOption)).click({ force: true });
    await this.page.locator(this.invoicePage.filterTypeOfReceipt).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.filterTypeOfReceipt);
    await this.page.locator(this.reportPage.filterOptionButton(reportPaymentMethods[paymentMethod].filterOption)).click({ force: true });
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await expect(this.reportPage.search).toBeVisible();
    await this.reportPage.search.click({ force: true });
    await this.reportPage.search.fill(docName);
};

async function expectReportDocument(paymentMethod) {
    const { docName, typeLabel } = this.reportDocument;
    const voucherCell = this.page.locator(this.reportPage.voucherCell(docName)).first();
    await expect(voucherCell).toBeVisible();
    const rowId = (await voucherCell.getAttribute('flt-semantics-identifier')).split('-').pop();
    const invoiceType = await readReportCell.call(this, this.reportPage.reportColumn('invoiceTypeColumn', rowId));
    const paymentMethods = await readReportCell.call(this, this.reportPage.reportColumn('paymentMethodsColumn', rowId));
    await expect(invoiceType).toContain(typeLabel);
    await expect(paymentMethods).toContain(reportPaymentMethods[paymentMethod].reportLabel);
};

async function loginPos(cashRegisterIndex) {
    await this.authentication.loginPos(cashRegisterIndex);
};

function pickRandomOption(options) {
    return options[Math.floor(Math.random() * options.length)];
};

function pickRandomOptions(options) {
    const shuffled = [...options].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 1 + Math.floor(Math.random() * (options.length - 1)));
};

function pickRandomOptionsWith(options, requiredOptions) {
    return [...requiredOptions, ...pickRandomOptions(options.filter(option => !requiredOptions.includes(option)))];
};

async function readReportState() {
    await waitReportResults.call(this);
    const [chips, recordsSummary, vouchers] = await Promise.all([
        this.page.locator(this.reportPage.appliedFilterChips).evaluateAll(elements => elements.map(element => element.getAttribute('aria-label'))),
        this.page.locator(this.reportPage.recordsSummary).allTextContents(),
        this.page.locator(this.reportPage.voucherCells).evaluateAll(cells =>
            cells.map(cell => cell.querySelector('textarea')?.getAttribute('aria-label') ?? cell.textContent.trim()))
    ]);
    return { chips, recordsSummary, vouchers };
};

async function selectRandomPeriod(period) {
    await this.page.waitForSelector(this.reportPage.periodDropdown);
    await this.page.locator(this.reportPage.periodDropdown).click({ force: true });
    await this.page.waitForSelector(this.reportPage.filterOptionButton(period));
    await this.page.locator(this.reportPage.filterOptionButton(period)).click({ force: true });
    await expect(this.page.locator(this.reportPage.periodDropdown)).toContainText(period);
    return period;
};

async function clickExposedOption(selector) {
    const option = this.page.locator(selector).first();
    const position = await option.evaluate(element => {
        const box = element.getBoundingClientRect();
        for (let y = box.bottom - 1; y > box.top; y -= 2) {
            const hit = document.elementFromPoint(box.x + 20, y);
            if (hit === element || element.contains(hit)) {
                return { x: 20, y: y - box.top };
            }
        }
        return undefined;
    });
    await option.click({ force: true, position });
};

async function selectRandomReceiptType(receiptType) {
    await this.page.waitForSelector(this.invoicePage.filterTypeOfReceipt);
    await this.page.locator(this.invoicePage.filterTypeOfReceipt).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.allReceipts);
    await this.page.locator(this.invoicePage.allReceipts).click({ force: true });
    await this.page.waitForSelector(this.reportPage.receiptTypeOption(receiptType));
    await clickExposedOption.call(this, this.reportPage.receiptTypeOption(receiptType));
    await expect(this.page.locator(`${this.reportPage.receiptTypeOption(receiptType)}[@aria-checked="true"]`)).toBeVisible();
    await this.page.locator(this.invoicePage.filterTypeOfReceipt).click({ force: true });
    await expect(this.page.locator(this.reportPage.receiptTypeOption(receiptType))).toBeHidden();
    return receiptType;
};

async function selectFilterOptions(options) {
    for (const option of options) {
        await this.page.locator(this.reportPage.filterOptionButton(option)).click({ force: true });
        await expect(this.page.locator(this.reportPage.selectedFilterOption(option))).toBeVisible();
    }
    return options;
};

async function selectRandomReportFilters() {
    const { filterOption } = this.reportDocument ?? {};
    const requiredPaymentMethods = filterOption ? [reportPaymentMethods[reportDocumentPaymentMethod].filterOption] : [];
    const requiredStates = filterOption ? issuedInvoiceStates : [];
    await this.page.waitForSelector(this.invoicePage.reportFilter);
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    const period = await selectRandomPeriod.call(this, pickRandomOption(filterOption ? currentDayPeriods : randomFilterPeriods));
    const receiptType = await selectRandomReceiptType.call(this, filterOption ?? pickRandomOption(randomFilterReceiptTypes));
    const paymentMethods = await selectFilterOptions.call(this, pickRandomOptionsWith(randomFilterPaymentMethods, requiredPaymentMethods));
    const states = await selectFilterOptions.call(this, pickRandomOptionsWith(randomFilterStates, requiredStates));
    return { period, receiptType, paymentMethods, states };
};

async function openSalesReportWhenPending() {
    if (!this.reportDocument) {
        await loginPos.call(this, this.cashRegisterIndex);
    }
    await openSalesAndIncomeReportOption.call(this);
    this.reportState = await readReportState.call(this);
};

async function readFilterDate(dateField) {
    const text = await this.imgToText.siigoPOS(this.page.locator(dateField));
    return text.match(/\d{4}-\d{2}-\d{2}/)?.[0];
};

async function readFilterFieldText(field) {
    return (await this.imgToText.siigoPOS(this.page.locator(field))).trim();
};

async function readAppliedDateRange() {
    const label = await this.page.locator(this.reportPage.appliedDateRangeChip).getAttribute('aria-label');
    const [startDay, endDay] = [...label.toLowerCase().matchAll(/(\d{1,2}) ([a-z]{3})[a-z]*\.? (\d{4})/g)]
        .map(([, day, month, year]) => toDayKey(new Date(Number(year), reportMonthNames.indexOf(month), Number(day))));
    return { startDay, endDay };
};

function rowMatchesFilters(row, { paymentMethods, states, startDay, endDay, typeLabel }) {
    const documentDay = toDayKey(new Date(row.date));
    const paymentMethodLabels = Object.values(reportPaymentMethods)
        .filter(({ filterOption }) => paymentMethods.includes(filterOption))
        .map(({ reportLabel }) => reportLabel);
    return row.invoiceType.includes(typeLabel)
        && paymentMethodLabels.some(label => row.paymentMethods.includes(label))
        && states.some(state => row.state === stateReportCodes[state])
        && documentDay >= startDay
        && documentDay <= endDay;
};

async function readReportPageRange() {
    const recordsSummary = await this.page.locator(this.reportPage.recordsSummary).textContent();
    const [firstRecord, lastRecord, totalRecords] = (recordsSummary.match(/(\d+) - (\d+) de (\d+) registros/) ?? []).slice(1).map(Number);
    return { firstRecord, lastRecord, totalRecords };
};

async function validateReportPage(filters, validatedVouchers) {
    let page;
    await expect.poll(async () => {
        const { firstRecord, lastRecord, totalRecords } = await readReportPageRange.call(this);
        const rows = await readVisibleReportRows.call(this);
        page = { vouchers: rows.map(row => row.voucher), totalRecords };
        return {
            firstRecord,
            missingRows: lastRecord - firstRecord + 1 - rows.length,
            repeatedVouchers: page.vouchers.filter(voucher => validatedVouchers.includes(voucher)),
            unmatchedRows: rows.filter(row => !rowMatchesFilters(row, filters))
        };
    }).toEqual({ firstRecord: validatedVouchers.length + 1, missingRows: 0, repeatedVouchers: [], unmatchedRows: [] });
    return page;
};

async function validateAllReportPages(filters) {
    const generatedDocument = this.page.locator(this.reportPage.voucherCell(this.reportDocument.docName));
    const vouchers = [];
    let totalRecords;
    let generatedDocumentCount = 0;
    do {
        if (vouchers.length > 0) {
            await this.page.locator(this.reportPage.nextPageButton).click({ force: true });
        }
        const page = await validateReportPage.call(this, filters, vouchers);
        vouchers.push(...page.vouchers);
        totalRecords = page.totalRecords;
        generatedDocumentCount += await generatedDocument.count();
    } while (vouchers.length < totalRecords);
    return { vouchers, totalRecords, generatedDocumentCount };
};

Given('que el usuario realiza la autenticación en Siigo POS.', async function ({ }) {
    await initBrowserPos.call(this);
    await initializePageElements.call(this);
    await loginPos.call(this, this.cashRegisterIndex);

});

When('se realiza una nota credito electronica', async function ({ }) {
    await initializePageElements.call(this);
    await this.shiftValidate.siigoPos('Cerrado');
    await this.page.waitForTimeout(500);
    await this.shiftValidate.siigoPos('Abierto');
    await this.page.waitForTimeout(500);
    await sendCreditNote.call(this);
});

When('ingresa al reporte de ventas e ingresos', async function ({ }) {
    await expect(this.page.locator(this.menuAndCatalogPage.option)).toBeVisible();
    await this.page.locator(this.menuAndCatalogPage.option).click({ force: true });
    await this.page.waitForSelector(this.menuAndCatalogPage.report);
    await expect(this.page.locator(this.menuAndCatalogPage.report)).toBeVisible();
    await this.page.locator(this.menuAndCatalogPage.report).click({ force: true });
    await this.page.waitForTimeout(500);
    await this.page.locator(this.reportPage.reportAndIncome).click({ force: true });
    await this.page.waitForTimeout(500);
});

When('se realiza la busqueda de la nota credito con los filtros de número documento, método de pago, tipo de documento, estado', async function ({ }) {
    await this.page.waitForSelector(this.invoicePage.reportFilter);
    await expect(this.page.locator(this.invoicePage.reportFilter)).toBeVisible();
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    await this.page.waitForTimeout(500);
    await this.page.waitForSelector(this.invoicePage.filterTypeOfReceipt);
    await expect(this.page.locator(this.invoicePage.filterTypeOfReceipt)).toBeVisible();
    await this.page.locator(this.invoicePage.filterTypeOfReceipt).click({ force: true });
    await this.page.waitForTimeout(500);
    await this.page.waitForSelector(this.invoicePage.allReceipts);
    await this.page.locator(this.invoicePage.allReceipts).click({ force: true });
    await this.page.waitForTimeout(500);
    await this.page.waitForSelector(this.invoicePage.creditNoteButton);
    await this.page.locator(this.invoicePage.creditNoteButton).click({ force: true });
    await this.page.locator(this.invoicePage.filterTypeOfReceipt).click({ force: true });
    await this.page.locator(this.invoicePage.approvedDocumentButton).click({ force: true });
    await this.page.locator(this.invoicePage.rejectedDocumentButton).click({ force: true });
    await this.page.locator(this.invoicePage.waitingDocumentButton).click({ force: true });
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await this.page.waitForTimeout(500);
    await this.reportPage.search.click({ force: true });
    await this.reportPage.search.fill(docNameCreditNote);
    await this.page.waitForTimeout(3000);
});

Then('se visualizara la nota credito electronica en el reporte', async function ({ }) {
    const isVisible = await this.reportPage.fvReport(docNameCreditNote).isVisible();
    await expect(isVisible).toBeTruthy();
});

When('realiza la acción de ingresar al reporte de Ventas e ingresos', async function ({ }) {
    await initializePageElements.call(this);
    await generateIncomingDocument.call(this);
    await loginPos.call(this, this.cashRegisterIndex);
    await openSalesAndIncomeReport.call(this);
});

When('realiza la acción de filtrar el reporte por un periodo personalizado sin documentos', async function ({ }) {
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.startDate);
    await typeCalendarDate.call(this, this.invoicePage.startDate, dateWithoutDocuments);
    await typeCalendarDate.call(this, this.reportPage.endDate, dateWithoutDocuments);
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await this.page.locator(this.reportPage.emptyReport).or(this.page.locator(this.reportPage.voucherCells).first()).waitFor();
});

When('realiza la acción de descargar el reporte en Excel', async function ({ }) {
    this.download = await new DownloadExcel(this.page).siigoPos();
    this.salesReportExcel = await SalesReportExcel.read(await this.download.path());
});

Then('el reporte no contiene documentos para el periodo seleccionado', async function ({ }) {
    await expect(this.page.locator(this.reportPage.emptyReport)).toBeVisible();
    await expect(this.page.locator(this.reportPage.voucherCells)).toHaveCount(0);
});

Then('se visualizara la opción Descargar Excel en estado deshabilitado', async function ({ }) {
    await expect(this.page.locator(this.menuAndCatalogPage.downloadExcel)).toHaveAttribute('aria-disabled', 'true');
});

Then('el sistema no debe permitir realizar la descarga del reporte', async function ({ }) {
    const downloadStarted = this.page.waitForEvent('download', { timeout: noDownloadTimeout }).then(() => true, () => false);
    await this.page.locator(this.menuAndCatalogPage.downloadExcel).click({ force: true });
    await expect(await downloadStarted, 'Se inició una descarga con el botón Descargar Excel deshabilitado').toBe(false);
});

Then('se visualizara la descarga exitosa del archivo {string}', async function ({ }, fileName) {
    const downloadedFileName = this.download.suggestedFilename();
    await expect(downloadedFileName).toContain(fileName);
    await expect(downloadedFileName).toMatch(/\.xlsx$/);
});

Then('el archivo debe contener registros de venta', async function ({ }) {
    await expect(this.salesReportExcel.records.length).toBeGreaterThan(0);
});

Then('los datos del archivo deben coincidir con los documentos visualizados en el reporte', async function ({ }) {
    await compareReportRowsWithExcel.call(this);
});

Then('el encabezado del archivo debe mostrar la empresa, el NIT, la caja y el periodo seleccionado en el reporte', async function ({ }) {
    const cashName = this.user.dataBranchOffice[0].cashRegister[this.cashRegisterIndex].cashName;
    await expect(this.salesReportExcel.company).toBeTruthy();
    await expect(this.salesReportExcel.nit).toMatch(/^\d+$/);
    await expect(this.salesReportExcel.cashRegister).toContain(cashName);
    await expect(this.salesReportExcel.period).toBe(this.getFormattedCurrentDate.excelCurrentDayPeriod());
});

Then('la cantidad de registros del archivo debe coincidir con la cantidad de registros del reporte', async function ({ }) {
    const recordsSummary = await this.page.locator(this.reportPage.recordsSummary).textContent();
    const totalRecords = recordsSummary.match(/de (\d+) registros/);
    await expect(totalRecords, `No fue posible leer la cantidad de registros: ${recordsSummary}`).not.toBeNull();
    await expect(this.salesReportExcel.records.length).toBe(Number(totalRecords[1]));
});

Then('por cada documento el Nro. de comprobante, Tipo de comprobante, Estado, Cliente, Vendedor, Turno, Fecha y Total deben coincidir con el reporte', async function ({ }) {
    await compareReportRowsWithExcel.call(this);
});

Then('el valor de cada método de pago en el archivo debe coincidir con el método de pago del documento en el reporte', async function ({ }) {
    const reportRows = await readReportRows.call(this);

    for (const reportRow of reportRows) {
        const record = findExcelRecord.call(this, reportRow.voucher);
        const usedPaymentMethods = Object.keys(paymentMethodReportLabels).filter(key => Number(record[excelColumns[key]]) > 0);
        await expect(usedPaymentMethods.length).toBeGreaterThan(0);

        for (const key of usedPaymentMethods) {
            await expect(reportRow.paymentMethods).toContain(paymentMethodReportLabels[key]);
        }
    }
});

Then('la suma de las columnas Efectivo, Tarjetas, Pagos en línea, Otros, Crédito y Devoluciones POS debe coincidir con los totales del resumen del reporte', async function ({ }) {
    for (const key of summaryColumns) {
        const column = excelColumns[key];
        const columnTotal = this.salesReportExcel.records.reduce((sum, record) => sum + Number(record[column]), 0);
        const summaryAmount = await readSummaryAmount.call(this, this.reportPage[key]);
        await expect(toAmount(columnTotal), `La columna ${column} no coincide con el resumen del reporte`).toBe(toAmount(summaryAmount));
    }
});

Then('el Total General del archivo debe coincidir con el Total ventas del reporte', async function ({ }) {
    const totalSales = await readSummaryAmount.call(this, this.reportPage.totalSales);
    await expect(toAmount(this.salesReportExcel.totalGeneral)).toBe(toAmount(totalSales));
});

const reportPaymentMethods = {
    'Credito': { filterOption: 'Crédito', reportLabel: paymentMethodReportLabels.credit },
    'Efectivo': { filterOption: 'Efectivo', reportLabel: paymentMethodReportLabels.cash },
    'Otros': { filterOption: 'Otros', reportLabel: paymentMethodReportLabels.other },
    'Pagos en linea': { filterOption: 'Pagos en línea', reportLabel: paymentMethodReportLabels.onlinePayment },
    'Tarjetas': { filterOption: 'Tarjetas', reportLabel: paymentMethodReportLabels.card }
};

const reportDocuments = {
    electronicInvoice: { filterOption: 'Factura de venta', typeLabel: 'Factura de venta', task: CreateElectronicInvoice },
    incomingDocument: { filterOption: 'Documento de ingreso', typeLabel: 'Doc. de ingreso', task: CreateIncomingDocument }
};


Given('que el usuario ingresa a Siigo POS', async function ({ }) {
    await initBrowserPos.call(this);
    await initializePageElements.call(this);
    await loginPos.call(this, this.cashRegisterIndex);
});

Given('se realiza una factura electronica de venta exitosa pagada con {string}', async function ({ }, paymentMethod) {
    await createReportDocument.call(this, 'electronicInvoice', paymentMethod);
});

Given('se realiza un documento de ingreso exitoso pagado con {string}', async function ({ }, paymentMethod) {
    await createReportDocument.call(this, 'incomingDocument', paymentMethod);
});

When('se realiza la busqueda de la factura de venta con los filtros de número documento, método de pago {string} y tipo de documento', async function ({ }, paymentMethod) {
    await searchReportDocument.call(this, paymentMethod);
});

When('se realiza la busqueda del documento de ingreso con los filtros de número documento, método de pago {string} y tipo de documento', async function ({ }, paymentMethod) {
    await searchReportDocument.call(this, paymentMethod);
});

Then('se visualizara la factura electronica de venta pagada con {string} en el reporte', async function ({ }, paymentMethod) {
    await expectReportDocument.call(this, paymentMethod);
});

Then('se visualizara el documento de ingreso pagado con {string} en el reporte', async function ({ }, paymentMethod) {
    await expectReportDocument.call(this, paymentMethod);
});

const emptyReportDescription = 'Para visualizar esta información es necesario que crees tu primera venta o modifiques los filtros de busqueda.';

const invoiceSearchFields = {
    'Número de comprobante': 'voucher',
    'Cliente': 'client',
    'Vendedor': 'seller'
};

const nonexistentSearchTerms = {
    'Número de comprobante': () => `FV-${Date.now()}`,
    'Cliente': () => `ClienteInexistente${Date.now()}`,
    'Vendedor': () => `VendedorInexistente${Date.now()}`
};

async function searchReport(term) {
    await expect(this.reportPage.search).toBeVisible();
    await this.reportPage.search.click({ force: true });
    await this.reportPage.search.fill(term);
};

async function searchReportAndWaitResults(term) {
    const [response] = await Promise.all([
        this.page.waitForResponse(response => {
            const query = response.request().postData() ?? '';
            return query.includes('salesReportWithDetailed') && query.includes(`searchBox: \\"${term}\\"`);
        }),
        searchReport.call(this, term)
    ]);
    const { data } = await response.json();
    await expect(this.page.locator(this.reportPage.recordsSummary)).toContainText(`de ${data.salesReportWithDetailed.items.length} registros`);
};

async function searchInvoiceBy(criterion) {
    const { docName } = this.reportDocument;
    const voucherCell = this.page.locator(this.reportPage.voucherCell(docName)).first();
    if (!this.reportDocumentRow) {
        await searchReportAndWaitResults.call(this, docName);
        await expect(voucherCell).toBeVisible();
        const rowId = (await voucherCell.getAttribute('flt-semantics-identifier')).split('-').pop();
        this.reportDocumentRow = { ...await readReportRow.call(this, rowId), voucher: docName };
    }
    const field = invoiceSearchFields[criterion];
    const term = this.reportDocumentRow[field].trim();
    if (term !== docName) {
        await searchReportAndWaitResults.call(this, term);
    }
    await this.page.waitForSelector(this.reportPage.voucherCell(docName));
    await expect(voucherCell).toBeVisible();
    await expect(async () => {
        const rowIds = await this.page.locator(this.reportPage.voucherCells).evaluateAll(cells =>
            cells.map(cell => cell.getAttribute('flt-semantics-identifier').split('-').pop()));
        const rows = await Promise.all(rowIds.map(rowId => readReportRow.call(this, rowId, { timeout: 500 })));
        expect(rows.length > 0 && rows.every(row => row[field].includes(term))).toBe(true);
    }).toPass({ timeout: 500 });
};

async function expectEmptyReportText(...expectedTexts) {
    const normalize = text => text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
    await expect(this.page.locator(this.reportPage.emptyReport)).toBeVisible();
    const texts = [];
    for (const textLocator of await this.page.locator(this.reportPage.emptyStateTexts).all()) {
        texts.push(await this.imgToText.siigoPOS(textLocator));
    }
    const emptyReportText = normalize(texts.join(' '));
    for (const expectedText of expectedTexts) {
        await expect(emptyReportText).toContain(normalize(expectedText));
    }
};

Then('se visualizara en el reporte el mensaje {string}', async function ({ }, message) {
    await expectEmptyReportText.call(this, message);
});

Then('se visualizara en el reporte el texto {string}', async function ({ }, text) {
    await expectEmptyReportText.call(this, text);
});

Then('al realizar la acción de buscar por {string} se visualizara la factura en el reporte', async function ({ }, criterion) {
    await searchInvoiceBy.call(this, criterion);
});

Then('al realizar la acción de buscar por {string} se visualizara la factura en el reporte y todos los registros corresponderán al cliente/vendedor buscado', async function ({ }, criterion) {
    await searchInvoiceBy.call(this, criterion);
});

Then('al realizar la acción de buscar un {string} inexistente se visualizara el estado {string} con la opción {string}', async function ({ }, criterion, message, option) {
    await searchReport.call(this, nonexistentSearchTerms[criterion]());
    await expect(this.page.locator(this.reportPage.optionButton(option))).toBeVisible();
    await expect(this.page.locator(this.reportPage.voucherCells)).toHaveCount(0);
    await expectEmptyReportText.call(this, message, emptyReportDescription);
});

const reportDocumentPaymentMethod = 'Efectivo';

function formatCalendarDate(date) {
    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
};

function customPeriodRange() {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    return { startDate, endDate };
};

function toDayKey(date) {
    return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
};

async function openSalesAndIncomeReportOption() {
    await this.page.waitForSelector(this.menuAndCatalogPage.option);
    await this.page.locator(this.menuAndCatalogPage.option).click({ force: true });
    await this.page.waitForSelector(this.menuAndCatalogPage.report);
    await this.page.locator(this.menuAndCatalogPage.report).click({ force: true });
    await this.page.waitForSelector(this.reportPage.cashIncomeAndWithdrawalReportOption);
    await expect.poll(() => this.page.locator(this.reportPage.salesAndIncomeOptions).count()).toBeGreaterThan(1);
    await this.page.locator(this.reportPage.salesAndIncomeReportOption).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodFilter);
};

async function filterReportByPeriod(period) {
    this.reportPeriod = customPeriodRange();
    await this.page.waitForSelector(this.invoicePage.reportFilter);
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodDropdown);
    await this.page.locator(this.reportPage.periodDropdown).click({ force: true });
    await this.page.waitForSelector(this.reportPage.filterOptionButton(period));
    await this.page.locator(this.reportPage.filterOptionButton(period)).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.startDate);
    await typeCalendarDate.call(this, this.invoicePage.startDate, formatCalendarDate(this.reportPeriod.startDate));
    await typeCalendarDate.call(this, this.reportPage.endDate, formatCalendarDate(this.reportPeriod.endDate));
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await this.page.locator(this.reportPage.emptyReport).or(this.page.locator(this.reportPage.voucherCells).first()).waitFor();
};

async function expectReportDocumentInPeriod() {
    const { startDate, endDate } = this.reportPeriod;
    const voucherCell = this.page.locator(this.reportPage.voucherCell(this.reportDocument.docName)).first();
    const rowId = (await voucherCell.getAttribute('flt-semantics-identifier')).split('-').pop();
    const documentDay = toDayKey(new Date(await readReportCell.call(this, this.reportPage.reportDateColumn(rowId))));
    await expect(documentDay).toBeGreaterThanOrEqual(toDayKey(startDate));
    await expect(documentDay).toBeLessThanOrEqual(toDayKey(endDate));
};

Given('que el usuario ingresó a Siigo POS con plan {string}', async function ({ }, planType) {
    this.planType = planType;
    await initBrowserPos.call(this);
});

Given('realizó la acción de generar una factura de venta', async function ({ }) {
    await initializePageElements.call(this);
    await createReportDocument.call(this, 'electronicInvoice', reportDocumentPaymentMethod);
    await loginPos.call(this, this.cashRegisterIndex);
});

When('realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de período {string} entre la fecha de inicio y la fecha de fin', async function ({ }, period) {
    await openSalesAndIncomeReportOption.call(this);
    await filterReportByPeriod.call(this, period);
});

Then('se visualizará en el reporte la factura de venta generada con los mismos datos de su creación', async function ({ }) {
    await searchReport.call(this, this.reportDocument.docName);
    await expectReportDocument.call(this, reportDocumentPaymentMethod);
    if (this.reportPeriod) {
        await expectReportDocumentInPeriod.call(this);
    }
});

const creditNoteTypeLabel = 'Nota crédito';

const creditNoteCreationMargin = 60000;

async function waitReportResults() {
    await this.page.locator(this.reportPage.emptyReport).or(this.page.locator(this.reportPage.voucherCells).first()).waitFor();
};

async function filterReportByReceiptType(receiptType) {
    await this.page.waitForSelector(this.invoicePage.reportFilter);
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.filterTypeOfReceipt);
    await this.page.locator(this.invoicePage.filterTypeOfReceipt).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.allReceipts);
    await this.page.locator(this.invoicePage.allReceipts).click({ force: true });
    await this.page.waitForSelector(this.reportPage.receiptTypeOption(receiptType));
    await this.page.locator(this.reportPage.receiptTypeOption(receiptType)).click({ force: true });
    await this.page.locator(this.invoicePage.allReceipts).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.filterTypeOfReceipt);
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await waitReportResults.call(this);
};

async function filterReportByState(state) {
    await this.page.waitForSelector(this.invoicePage.reportFilter);
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    await this.page.waitForSelector(this.reportPage.filterOptionButton(state));
    await this.page.locator(this.reportPage.filterOptionButton(state)).click({ force: true });
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await waitReportResults.call(this);
};

const incomingDocumentCashRegisterIndex = { QA: 1, ST: 1, PRO: 2 };

const incomingDocumentProduct = 'Producto AUT';

async function createIncomingDocumentByUi() {
    this.cashRegisterIndex = incomingDocumentCashRegisterIndex[this.env];
    await new ShiftValidate(this.env, this.username, this.user, this.cashRegisterIndex).siigoPos('Cerrado');
    await loginPos.call(this, this.cashRegisterIndex);
    await this.page.waitForSelector(this.menuAndCatalogPage.searchProduct);
    await this.page.locator(this.invoicePage.typeReceipt).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.incomingDocument);
    await this.page.locator(this.invoicePage.incomingDocument).click({ force: true });
    await this.page.locator(this.menuAndCatalogPage.searchProduct).click({ force: true });
    await this.page.locator(this.menuAndCatalogPage.searchProduct).fill(incomingDocumentProduct);
    await this.page.waitForSelector(this.menuAndCatalogPage.productMenu(incomingDocumentProduct));
    await this.page.locator(this.menuAndCatalogPage.productMenu(incomingDocumentProduct)).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.sendInvoiceButton);
    await expect(async () => {
        if (!this.page.url().includes('/sales/payments')) {
            await this.page.locator(this.invoicePage.sendInvoiceButton).click({ force: true });
        }
        await expect(this.page).toHaveURL(/\/sales\/payments/);
    }).toPass();
    await this.page.waitForSelector(this.invoicePage.contadoOption);
    await this.invoicePage.effective.click({ force: true });
    await this.page.waitForSelector(this.invoicePage.saveAndCollect);
    await this.page.locator(this.invoicePage.saveAndCollect).click({ force: true });
    await new Shift(this.page, this.env).siigoPos('invoice', 'document');
    await this.page.waitForURL('**/sales/invoice-view/**');
    await this.page.waitForSelector(this.invoicePage.printSettings);
    await this.page.locator(this.invoicePage.closePrintSettings).click({ force: true });
};

async function applyRefundFromDocumentView() {
    await this.page.waitForSelector(this.invoicePage.incomingDocumentView);
    await this.page.waitForSelector(this.invoicePage.applyRefund);
    await this.page.locator(this.invoicePage.applyRefund).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.applyRefundSidePanel);
    await this.page.locator(this.invoicePage.continue).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.returnMethod);
    await expect(async () => {
        await this.page.locator(this.invoicePage.returnMethod).click({ force: true });
        await expect(this.page.locator(this.invoicePage.cashReturnMethod)).toBeVisible();
    }).toPass();
    await this.page.locator(this.invoicePage.cashReturnMethod).click({ force: true });
    await this.page.locator(this.invoicePage.save).click({ force: true });
    await this.page.waitForSelector(this.invoicePage.creditNoteNotification);
    await this.page.waitForSelector(this.invoicePage.creditNoteNotification, { state: 'hidden' });
};

const cufeMaxAttempts = 20;

async function waitInvoiceCufe(acentrySyncInvoice) {
    let entry;
    for (let attempt = 1; attempt <= cufeMaxAttempts && !entry?.cufe; attempt++) {
        if (attempt > 1) await this.page.waitForTimeout(1000);
        entry = (await acentrySyncInvoice.siigoPos())?.entry;
    }
    await expect(entry?.cufe).toBeTruthy();
    return entry;
};

async function createElectronicCreditNote() {
    const cashId = this.user.dataBranchOffice[0].cashRegister[this.cashRegisterIndex].cashId;
    const { tokenPos, shiftId } = await authToken.call(this);
    const invoiceId = await new CreateElectronicInvoice(this.env, tokenPos, reportDocumentPaymentMethod, shiftId, cashId).execute();
    const entry = await waitInvoiceCufe.call(this, new AcentrySyncInvoice(this.env, tokenPos, invoiceId));
    this.creditNoteData = { cufe: entry.cufe, docNumber: entry.docNumber, docDate: entry.docDate, acEntryID: entry.acEntryID };
    await sendCreditNoteWithRetry.call(this, tokenPos, shiftId);
};

const creditNoteMaxAttempts = 60;

async function sendCreditNoteWithRetry(tokenPos, shiftId) {
    let lastError;
    for (let attempt = 1; attempt <= creditNoteMaxAttempts; attempt++) {
        try {
            await creditNote.call(this, tokenPos, shiftId);
            return;
        } catch (error) {
            lastError = error;
            await this.page.waitForTimeout(1000);
        }
    }
    throw lastError;
};

async function readVisibleReportRows() {
    const rowIds = await this.page.locator(this.reportPage.voucherCells).evaluateAll(cells =>
        cells.map(cell => cell.getAttribute('flt-semantics-identifier').split('-').pop()));
    return Promise.all(rowIds.map(rowId => readReportRow.call(this, rowId)));
};

async function expectGeneratedCreditNote() {
    const { docName, typeLabel, createdAt } = this.reportDocument;
    if (docName) {
        await searchReport.call(this, docName);
        const voucherCell = this.page.locator(this.reportPage.voucherCell(docName)).first();
        await expect(voucherCell).toBeVisible();
        const rowId = (await voucherCell.getAttribute('flt-semantics-identifier')).split('-').pop();
        await expect(await readReportCell.call(this, this.reportPage.reportColumn('invoiceTypeColumn', rowId))).toContain(typeLabel);
        return;
    }
    await expect.poll(async () => {
        const rows = await readVisibleReportRows.call(this);
        return rows.some(row => row.invoiceType.includes(typeLabel) && new Date(row.date).getTime() >= createdAt - creditNoteCreationMargin);
    }).toBe(true);
};

Given('realizó la acción de generar un documento de ingreso', async function ({ }) {
    await initializePageElements.call(this);
    await createReportDocument.call(this, 'incomingDocument', reportDocumentPaymentMethod);
    await loginPos.call(this, this.cashRegisterIndex);
});

Given('realizó la acción de generar una nota crédito', async function ({ }) {
    await initializePageElements.call(this);
    await this.shiftValidate.siigoPos('Abierto');
    await createElectronicCreditNote.call(this);
    this.reportDocument = { typeLabel: creditNoteTypeLabel, docName: docNameCreditNote };
    await loginPos.call(this, this.cashRegisterIndex);
});

Given('realizó la acción de generar una nota crédito no electrónica', async function ({ }) {
    await initializePageElements.call(this);
    await createIncomingDocumentByUi.call(this);
    const createdAt = Date.now();
    await applyRefundFromDocumentView.call(this);
    this.reportDocument = { typeLabel: creditNoteTypeLabel, createdAt };
});

When('realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de tipo de comprobante {string}', async function ({ }, receiptType) {
    await openSalesAndIncomeReportOption.call(this);
    await filterReportByReceiptType.call(this, receiptType);
});

When('realiza la acción de filtrar por estado {string}', async function ({ }, state) {
    await filterReportByState.call(this, state);
});

Then('se visualizará en el reporte el documento de ingreso generado con los mismos datos de su creación', async function ({ }) {
    await searchReport.call(this, this.reportDocument.docName);
    await expectReportDocument.call(this, reportDocumentPaymentMethod);
});

Then('se visualizará en el reporte la nota crédito generada con los mismos datos de su creación', async function ({ }) {
    await expectGeneratedCreditNote.call(this);
});

const normalizeSeller = (seller) => seller.replace(/[\s.]/g, '').toLowerCase();

const isSameSeller = (seller, otherSeller) => seller.startsWith(otherSeller) || otherSeller.startsWith(seller);

async function selectSellerOption(seller) {
    const options = this.page.locator(this.reportPage.dropdownOptions);
    await options.first().waitFor();
    const optionTexts = await options.evaluateAll(elements => elements.map(element => element.textContent));
    const optionSellers = optionTexts.map(normalizeSeller);
    const exactIndex = optionSellers.indexOf(seller);
    const optionIndex = exactIndex > -1 ? exactIndex : optionSellers.findIndex(optionSeller => isSameSeller(optionSeller, seller));
    await expect(optionIndex).toBeGreaterThan(-1);
    await options.nth(optionIndex).click({ force: true });
    return optionSellers[optionIndex];
};

async function readReportDocumentSeller() {
    const { docName } = this.reportDocument;
    await searchReport.call(this, docName);
    const voucherCell = this.page.locator(this.reportPage.voucherCell(docName)).first();
    await expect(voucherCell).toBeVisible();
    const rowId = (await voucherCell.getAttribute('flt-semantics-identifier')).split('-').pop();
    const seller = await readReportCell.call(this, this.reportPage.reportColumnAfterVoucher(rowId, 2));
    await this.reportPage.search.fill('');
    await waitReportResults.call(this);
    return normalizeSeller(seller);
};

async function filterReportBySeller() {
    this.reportSeller = await readReportDocumentSeller.call(this);
    await this.page.waitForSelector(this.invoicePage.reportFilter);
    await this.page.locator(this.invoicePage.reportFilter).click({ force: true });
    await this.page.waitForSelector(this.reportPage.sellerDropdown);
    await this.page.locator(this.reportPage.sellerDropdown).click({ force: true });
    this.reportSeller = await selectSellerOption.call(this, this.reportSeller);
    await this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true });
    await waitReportResults.call(this);
};

When('realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de vendedor del documento de ingreso generado', async function ({ }) {
    await openSalesAndIncomeReportOption.call(this);
    await filterReportBySeller.call(this);
});

When('realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de vendedor de la factura de venta generada', async function ({ }) {
    await openSalesAndIncomeReportOption.call(this);
    await filterReportBySeller.call(this);
});

Then('se visualizarán en el reporte únicamente documentos del vendedor seleccionado', async function ({ }) {
    await expect.poll(async () => {
        const rows = await readVisibleReportRows.call(this);
        return rows.length > 0 && rows.every(row => isSameSeller(normalizeSeller(row.seller), this.reportSeller));
    }).toBe(true);
    await searchReport.call(this, this.reportDocument.docName);
    await expect(this.page.locator(this.reportPage.voucherCell(this.reportDocument.docName)).first()).toBeVisible();
});

Given('que el usuario de Siigo POS Web se encuentra en el reporte de Ventas e ingresos', async function ({ }) {
    await initBrowserPos.call(this);
    await initializePageElements.call(this);
    await this.shiftValidate.siigoPos('Abierto');
});

When('selecciona diferentes filtros dentro del panel', async function ({ $testInfo }) {
    await openSalesReportWhenPending.call(this);
    this.randomReportFilters = await selectRandomReportFilters.call(this);
    await $testInfo.attach('Filtros seleccionados', { body: JSON.stringify(this.randomReportFilters, null, 2), contentType: 'application/json' });
});

When('sale del panel de filtros sin aplicar los criterios', async function ({ }) {
    await this.page.locator(this.reportPage.optionButton('Cerrar')).click({ force: true });
    await this.page.waitForSelector(this.reportPage.periodDropdown, { state: 'hidden' });
});

Then('se visualizará el reporte de Ventas e ingresos sin modificaciones', async function ({ }) {
    await expect.poll(() => readReportState.call(this)).toEqual(this.reportState);
});

When('se limpian los filtros del panel', async function ({ }) {
    await this.page.locator(this.reportPage.optionButton('Limpiar')).click({ force: true });
    await expect(this.page.locator(this.reportPage.periodDropdown)).toContainText(defaultReportPeriod);
});

Then('se visualizará el panel de filtros de Ventas e ingresos con los valores por defecto', async function ({ }) {
    const { formattedDateNum } = await this.getFormattedCurrentDate.siigoPos();
    const today = formattedDateNum.split('/').reverse().join('-');
    await expect(this.page.locator(this.reportPage.periodDropdown)).toContainText(defaultReportPeriod);
    await expect.poll(() => readFilterDate.call(this, this.invoicePage.startDate)).toBe(today);
    await expect.poll(() => readFilterDate.call(this, this.reportPage.endDate)).toBe(today);
    await expect(this.page.locator(this.reportPage.sellerDropdown)).toBeVisible();
    for (const option of [...randomFilterPaymentMethods, ...randomFilterStates]) {
        await expect(this.page.locator(this.reportPage.selectedFilterOption(option))).toHaveCount(0);
    }
    await expect.poll(() => readFilterFieldText.call(this, this.invoicePage.filterTypeOfReceipt)).toContain(defaultReceiptType);
});

When('filtra el reporte desde el panel', async function ({ }) {
    await Promise.all([
        this.page.waitForResponse(response => (response.request().postData() ?? '').includes('salesReportWithDetailed')),
        this.page.locator(this.invoicePage.confirmFilterButton).click({ force: true })
    ]);
    await this.page.waitForSelector(this.reportPage.periodDropdown, { state: 'hidden' });
    await waitReportResults.call(this);
});

Then('se visualizará el reporte de Ventas e ingresos únicamente con los comprobantes que cumplen los filtros seleccionados', async function ({ $testInfo }) {
    await expect(this.page.locator(this.reportPage.appliedFilterChip(`Periodo: ${this.randomReportFilters.period}`))).toBeVisible();
    const filters = { ...this.randomReportFilters, ...await readAppliedDateRange.call(this), typeLabel: this.reportDocument.typeLabel };
    const { vouchers, totalRecords, generatedDocumentCount } = await validateAllReportPages.call(this, filters);
    await $testInfo.attach('Comprobantes validados', { body: `${vouchers.length} de ${totalRecords}`, contentType: 'text/plain' });
    await expect(vouchers.length).toBe(totalRecords);
    await expect(generatedDocumentCount).toBeGreaterThan(0);
});
