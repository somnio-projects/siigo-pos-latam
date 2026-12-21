class SiigoNubePage {
    constructor(pageContext) {
        this.page = pageContext;

        this.thirdPartiesMenuLink = this.page
            .locator('//p[normalize-space(.)="Crea un Tercero"]/ancestor::div[contains(@class,"shortcut-container")][1]')
            .or(this.page.getByText('Crea un Tercero', { exact: true }))
            .first();

        this.thirdPartiesTitle = this.page
            .locator('//h2[text()= "Crear un tercero"]')

        this.thirdPartyTypeSelect = this.page
            .locator('siigo-dropdownlist-web').filter({ hasText: 'Tipo' }).first();

        this.thirdPartyTypePersonOption = this.page
            .locator('siigo-dropdownlist-web li[data-value*="Es persona"]').first();

        this.thirdPartyTypeCompanyOption = this.page
            .locator('siigo-dropdownlist-web li[data-value*="Empresa"]').first();

        this.thirdPartyTypePerson = this.thirdPartyTypePersonOption;
        this.thirdPartyTypeCompany = this.thirdPartyTypeCompanyOption;

        this.thirdPartyIdentificationTypeSelect = this.page
            .locator('siigo-dropdownlist-web, siigo-select-atom')
            .filter({ hasText: 'Tipo de identificación' })
            .first();

        this.thirdPartyIdentificationTypeOption = (label) => this.page
            .locator('siigo-dropdownlist-web li, siigo-select-atom li')
            .filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) })
            .first();

        this.thirdPartyIdentificationNumberInput = this.page
            .locator('siigo-identification-input-web input.input-identification');

        this.thirdPartyDvInput = this.page
            .locator('siigo-identification-input-web input#input-check-digit');

        this.thirdPartyNamesInput = this.page.locator(
            'siigo-textfield-web:has(.mdc-floating-label:has-text("Nombres"))' +
            ':not(:has(.mdc-floating-label:has-text("contacto")))' +
            ' input.mdc-text-field__input'
        );

        this.thirdPartyLastNamesInput = this.page.locator(
            'siigo-textfield-web:has(.mdc-floating-label:has-text("Apellidos"))' +
            ':not(:has(.mdc-floating-label:has-text("contacto")))' +
            ' input.mdc-text-field__input'
        );

        this.thirdPartySocialReasonInput = this.page.locator(
            'siigo-textfield-web:has(.mdc-floating-label:has-text("Razón social")) input.mdc-text-field__input'
        );

        this.thirdPartyEmailInput = this.page.locator(
            'siigo-textfield-web:has(.mdc-floating-label:has-text("Correo electrónico")) input.mdc-text-field__input'
        );

        this.thirdPartyIndicativeInput = this.page
            .locator('siigo-phone-web .column-phone.indicative input').first();

        this.thirdPartyPhoneInput = this.page
            .locator('siigo-phone-web .column-phone.number input.mdc-text-field__input.siigo-phone').first();

        this.thirdPartyComplementaryDataToggle = this.page
            .locator('siigo-toggle-atom, siigo-toggle-web').filter({ hasText: 'Datos complementarios' })
            .or(this.page.getByText('Datos complementarios'));

        this.thirdPartyCityInput = this.page
            .locator('siigo-autocomplete-web[key-id="city"] input#inputAutocompletecity');

        this.thirdPartyAddressNubeInput = this.page.locator(
            'siigo-textfield-web:has(.mdc-floating-label:has-text("Dirección")) input.mdc-text-field__input'
        );

        this.thirdPartyObservationsInput = this.page.locator(
            'siigo-textfield-web:has(.mdc-floating-label:has-text("Observaciones")) input.mdc-text-field__input,' +
            ' siigo-textarea-web:has(.mdc-floating-label:has-text("Observaciones")) textarea,' +
            ' siigo-textarea-atom:has-text("Observaciones") textarea'
        );

        this.thirdPartySaveBtnNube = this.page
            .locator('button.button.green.filled', { hasText: 'Guardar' })
            .or(this.page.locator('button.button.green', { hasText: 'Guardar' }))
            .or(this.page.locator(
                'button:visible:has-text("Guardar"):near(:text("Cancelar"))'
            ))
            .first();

        this.editThirdPartyBtnNube = this.page
            .locator('button.button.green.filled', { hasText: 'Editar tercero' })
            .or(this.page.getByRole('button', { name: 'Editar tercero' }))
            .first();

        this.thirdPartySavedNotificationNube = this.page
            .locator('siigo-snackbar-web, siigo-snackbar-molecule')
            .filter({ hasText: /exitosamente|guardado|correctamente|éxito/i })
            .or(this.page.getByText(/Se ha guardado|guardado exitosamente|creado exitosamente/i))
            .first();
    }
}
module.exports = SiigoNubePage;
