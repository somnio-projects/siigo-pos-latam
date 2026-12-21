@RegressionCycle5 @thirdParties
Feature: terceros para Siigo POS

  Background:
    Given que el usuario ingreso a Siigo POS con plan "premium"

  @RCA-T75625 @TestCaseKey=DEM-T432
  Scenario: Crear tercero tipo persona en Nube y validar en POS
    Given que el usuario de Siigo Nube "crea" un tercero tipo "persona"
    When se completan todos los campos obligatorios y no obligatorios
    Then se guardarán los datos exitosamente en Siigo Nube y Siigo POS
    And se mostrará la información completa en todos los datos del tercero diligenciado
    And se visualizaran los datos en Siigo POS

  @RCA-T75626 @TestCaseKey=DEM-T433
  Scenario: Crear tercero tipo empresa en Nube y validar en POS
    Given que el usuario de Siigo Nube "crea" un tercero tipo "empresa"
    When se completan todos los campos obligatorios y no obligatorios
    Then se guardarán los datos exitosamente en Siigo Nube y Siigo POS
    And se mostrará la información completa en todos los datos del tercero diligenciado
    And se visualizaran los datos en Siigo POS

  @RCA-T76800 @TestCaseKey=DEM-T451
  Scenario: Cancelar la creación de un cliente tipo empresa con cambios sin guardar
    Given que el usuario ha ingresado datos obligatorios para un nuevo cliente tipo empresa
    When decide cancelar la creación del cliente
    And confirma el descarte de los cambios en la advertencia
    Then no se guarda el cliente
    And el usuario regresa a la vista de ventas e ingresos

  @RCA-T76801 @TestCaseKey=DEM-T450
  Scenario: Continuar con la creación de cliente tipo empresa tras solicitar cancelación de creación cliente empresa
    Given que el usuario ha ingresado datos obligatorios para un nuevo cliente tipo empresa
    When decide cancelar la creación del cliente
    And elige continuar editando
    Then el formulario de creación permanece abierto con los datos ingresados

  @RCA-T76799 @TestCaseKey=DEM-T452
  Scenario: Cancelar la creación de un cliente tipo persona con cambios sin guardar
    Given que el usuario ha ingresado datos obligatorios para un nuevo cliente tipo persona
    When decide cancelar la creación del cliente
    And confirma el descarte de los cambios en la advertencia
    Then no se guarda el cliente
    And el usuario regresa a la vista de ventas e ingresos

  @RCA-T76802 @TestCaseKey=DEM-T449
  Scenario: Continuar con la creación de cliente tipo empresa tras solicitar cancelación de creación cliente persona
    Given que el usuario ha ingresado datos obligatorios para un nuevo cliente tipo persona
    When decide cancelar la creación del cliente
    And elige continuar editando
    Then el formulario de creación permanece abierto con los datos ingresados

  @RCA-T75620 @TestCaseKey=DEM-T465
  Scenario: Editar tercero tipo empresa en Nube y validar en POS
    Given que el usuario de Siigo Nube "edita" un tercero tipo "empresa"
    When se completan todos los campos obligatorios y no obligatorios
    Then se guardarán los datos exitosamente en Siigo Nube y Siigo POS
    And se mostrará la información completa en todos los datos del tercero diligenciado
    And se visualizaran los datos en Siigo POS

  @RCA-T75619 @TestCaseKey=DEM-T466
  Scenario: Editar tercero tipo persona en Nube y validar en POS
    Given que el usuario de Siigo Nube "edita" un tercero tipo "persona"
    When se completan todos los campos obligatorios y no obligatorios
    Then se guardarán los datos exitosamente en Siigo Nube y Siigo POS
    And se mostrará la información completa en todos los datos del tercero diligenciado
    And se visualizaran los datos en Siigo POS

  @RCA-T17703 @TestCaseKey=DEM-T506
  Scenario: Campos del side panel al crear un tercero tipo persona en Siigo POS
    When realiza la acción de crear un nuevo cliente desde el botón +
    And selecciona tipo de cliente Persona
    And realiza la acción de crear el cliente sin diligenciar datos
    Then se visualizara el side panel con los campos del cliente tipo persona
    And se visualizara por defecto el tipo de identificacion Cedula de ciudadania
    And al crear deberá marcarse como "Campo obligatorio" los campos Numero de identificacion, Nombres y Apellidos

  @RCA-T17704 @TestCaseKey=DEM-T507
  Scenario: Campos del side panel al crear un tercero tipo empresa en Siigo POS
    When realiza la acción de crear un nuevo cliente desde el botón +
    And selecciona tipo de cliente Empresa
    And realiza la acción de crear el cliente sin diligenciar datos
    Then se visualizara el side panel con los campos del cliente tipo empresa
    And se visualizara por defecto el tipo de identificacion NIT
    And se visualizara como "Campo obligatorio" los campos Numero de identificacion y Razon social
