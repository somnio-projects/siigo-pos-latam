class ThirdPartiesPage {
    constructor(pageContext) {
        this.page = pageContext;

        this.buttonCreateClient = '//flt-semantics[normalize-space(text())="Crear cliente"]';
        this.buttonCustomerTypeCompany = '//flt-semantics[contains(@aria-label,"Empresa")]//flt-semantics[@role="radio"]';
        this.cancelCreationCerrarBtn = '//textarea[@aria-label="Cancelar creación"]//following::flt-semantics[text()="Cerrar"]';
        this.cancelCreationModal = '//flt-semantics[text()="Sí, cancelar creación"]';
        this.createThirdPartyText = '//span[text()="Crear cliente"]';
        this.cancelCreationTitle = '//textarea[contains(@aria-label,"Cancelar creación")]';
        this.editThirdParty = '//span[text()="Editar cliente"]';
        this.hintIdentificationNumber = '//input[@aria-label="Número de identificación"]/following::span[contains(., "Campo obligatorio")][1]';
        this.hintNamesTypePerson = '//textarea[@aria-label="Nombres"]/following::span[contains(., "Campo obligatorio")][1]';
        this.hintSurnamesTypePerson = '//textarea[@aria-label="Apellidos"]/following::span[contains(., "Campo obligatorio")][1]';
        this.sidePanelCloseX = '//span[text()="Crear cliente"]//following::flt-semantics[@role="button"][1]';
        this.sidePanelCreateClientHeader = '//flt-semantics[@flt-semantics-identifier="consumerTypeCompanyRadio"]';
        this.thirdParIdentification = '//input[@aria-label="Número de identificación"]'
        this.thirdPartyClient = '//input[contains(@aria-label, "Cliente")]';
        this.thirdPartyCreate = '//flt-semantics[text()="Crear cliente"]';
        this.thirdPartyDv = '//*[(self::input or self::textarea) and starts-with(@aria-label, "DV")]';
        this.thirdPartyEditPencilIcon = (name) => `//flt-semantics[contains(@aria-label, "${name}")]//flt-semantics[contains(@aria-label, "Editar") or @role="button"]`;
        this.thirdPartyEmail = '//textarea[@aria-label= "Correo electrónico"]';
        this.thirdPartyLastName = '//textarea[@aria-label= "Apellidos"]';
        this.thirdPartyName = '//textarea[@aria-label= "Nombres"]';
        this.thirdPartyPhone = '//textarea[@aria-label= "Teléfono / Celular"]';
        this.thirdPartySocialReason = '//textarea[@aria-label= "Razón social"]';
    }
}
module.exports = ThirdPartiesPage;