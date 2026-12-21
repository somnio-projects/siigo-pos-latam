class AuditReportPage {
    constructor(pageContext) {
        this.page = pageContext;

        this.searchField = this.page.getByRole('textbox', { name: 'Buscar por Documento relacionado' });
        this.emptyImage = '//flt-semantics[@flt-semantics-identifier="auditEmptyImage"]';
        this.emptyTitle = '//flt-semantics[@flt-semantics-identifier="auditEmptyTitle"]';
        this.emptyMessage = '//flt-semantics[@flt-semantics-identifier="auditEmptyMessage"]';
        this.rows = '//flt-semantics[starts-with(@flt-semantics-identifier, "auditDateColumn-")]';
        this.recordsSummary = '//span[starts-with(normalize-space(text()), "Mostrando")]';
        this.activityTypeDropdown = '//flt-semantics[@flt-semantics-identifier="auditActivityTypeDropdown"]';
        this.selectedActivityType = '//flt-semantics[starts-with(@flt-semantics-identifier, "auditActivityTypeDropdownItem-")]';
        this.todayPeriodSelected = '//flt-semantics[@flt-semantics-identifier="auditPeriodDropdownItem-today"]';
        this.dateFilterRadio = '//flt-semantics[@flt-semantics-identifier="auditFilterTypeDateRadio"]//flt-semantics[@role="radio"]';
        this.startDateField = '//flt-semantics[@flt-semantics-identifier="auditStartDateField"]';
        this.endDateField = '//flt-semantics[@flt-semantics-identifier="auditEndDateField"]';
        this.userDropdown = '//flt-semantics[@flt-semantics-identifier="auditUserDropdown"]';
        this.relatedDocumentCells = '//flt-semantics[starts-with(@flt-semantics-identifier, "auditRelatedDocumentColumn-")]';
        this.activityTypeCells = '//flt-semantics[starts-with(@flt-semantics-identifier, "auditActivityTypeColumn-")]';
        this.downloadExcelButton = '//flt-semantics[@flt-semantics-identifier="auditDownloadExcelButton"]';
        this.filtersCloseButton = '//flt-semantics[@flt-semantics-identifier="auditFiltersCloseButton"]';
        this.filtersCountBadge = '//flt-semantics[@flt-semantics-identifier="auditFiltersCountBadge"]';
        this.shiftFilterRadio = '//flt-semantics[@flt-semantics-identifier="auditFilterTypeShiftRadio"]//flt-semantics[@role="radio"]';
        this.firstUserOption = '(//flt-semantics[starts-with(@flt-semantics-identifier, "auditUserDropdownItem-")])[1]';
        this.activityTypeOption = (activityType) => `//flt-semantics[starts-with(@flt-semantics-identifier, "auditActivityTypeDropdownItem-") and normalize-space(.)="${activityType}"]`;
        this.appliedFilterChip =(filter) => `//*[contains(normalize-space(text()), "${filter}")]`;
    }
}
module.exports = AuditReportPage;
