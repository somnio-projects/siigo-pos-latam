class ReportPage {
    constructor(pageContext) {
        this.page = pageContext;

        this.salesAndIncomeReportOption = '(//flt-semantics[normalize-space(text())="Ventas e ingresos"])[last()]';
        this.cashIncomeAndWithdrawalReportOption = '//flt-semantics[contains(text(), "Ingresos y retiros")]';
        this.salesAndIncomeOptions = '//flt-semantics[normalize-space(text())="Ventas e ingresos"]';
        this.sellerDropdown = '(//flt-semantics[@role="button" and normalize-space(text())="Vendedor"])[last()]';
        this.dropdownOptions = '//flt-semantics[@role="dialog" and @aria-label="Menú emergente"]//flt-semantics[@role="button"]';
        this.refunds = 'flt-semantics-container flt-semantics:nth-of-type(2) flt-semantics:nth-of-type(3) flt-semantics:nth-of-type(13) > textarea';
        this.totalSales = 'flt-semantics-container flt-semantics:nth-of-type(2) flt-semantics:nth-of-type(3) flt-semantics:nth-of-type(14) > textarea';
        this.periodFilter = '//flt-semantics[starts-with(@aria-label, "Periodo:")]';
        this.periodDropdown = '//flt-semantics[@role="button" and starts-with(normalize-space(text()), "Periodo") and not(contains(text(), ":"))]';
        this.endDate = '//flt-semantics//textarea[contains(@aria-label, "Fin")]';
        this.emptyReport = '//flt-semantics[@role="button" and (normalize-space(text())="Ir a ventas" or @aria-label="Ir a ventas")]';
        this.voucherCells = '//flt-semantics[starts-with(@flt-semantics-identifier, "voucherNoColumn-")]';
        this.reportColumn = (column, rowId) => `//flt-semantics[@flt-semantics-identifier="${column}-${rowId}"]`;
        this.reportDateColumn = (rowId) => `${this.reportColumn('voucherNoColumn', rowId)}/preceding-sibling::flt-semantics[1]`;
        this.reportColumnAfterVoucher = (rowId, position) => `${this.reportColumn('voucherNoColumn', rowId)}/following-sibling::flt-semantics[${position}]`;
        this.receiptTypeOption = (receiptType) => `//flt-semantics[contains(@aria-label, "${receiptType}")]`;
        this.filterOptionButton = (option) => `//flt-semantics[@role="button" and normalize-space(text())="${option}"]`;
        this.voucherCell = (docName) => `//flt-semantics[starts-with(@flt-semantics-identifier, "voucherNoColumn-") and (contains(., "${docName}") or .//textarea[contains(@aria-label, "${docName}")])]`;
        this.emptyStateTexts = `${this.emptyReport}/preceding::textarea[position() <= 2]`;
        this.optionButton = (option) => `//flt-semantics[@role="button" and (normalize-space(text())="${option}" or @aria-label="${option}")]`;
        this.selectedFilterOption = (option) => `//flt-semantics[@role="button" and normalize-space(text())="${option}" and @aria-selected="true"]`;
        this.appliedFilterChips = '//flt-semantics[@role="group" and contains(@aria-label, ":")]';
        this.appliedFilterChip = (label) => `//flt-semantics[@role="group" and @aria-label="${label}"]`;
        this.appliedDateRangeChip = '//flt-semantics[@role="group" and starts-with(@aria-label, "Inicio:")]';
        this.nextPageButton = '//flt-semantics[@flt-semantics-identifier="tablePagerNextPageButton"]';
    }
}
module.exports = ReportPage;