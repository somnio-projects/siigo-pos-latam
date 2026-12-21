@RegressionCycle6 @auditReport
Feature: Reporte de Auditoría

  @RCA-T32657 @TestCaseKey=DEM-T567
  Scenario: Visualización correcta de la vista de Auditoría sin registros existentes
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    When aplica un filtro de fecha para un periodo que no tiene movimientos registrados
    Then se visualizará la ilustración de estado vacío junto con el título "No hay registros"
    And se mostrará el mensaje descriptivo "Modifica tus criterios de búsqueda o filtrado."

  @RCA-T33893 @TestCaseKey=DEM-T568
  Scenario: Búsqueda sin coincidencias por documento relacionado
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    When busca por un "documento relacionado" inexistente en el buscador del reporte
    Then no se visualizarán registros en el listado
    And se visualizará el mensaje "No hay registros" con el texto "Modifica tus criterios de búsqueda o filtrado."

  @RCA-T85972 @TestCaseKey=DEM-T586
  Scenario: Reinicio de criterios de búsqueda y periodo al limpiar los filtros
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    When selecciona en los filtros el periodo "Este mes"
    And el tipo de actividad "Anulación de factura" sin aplicarlos
    And limpia los filtros del reporte
    Then se visualizarán los filtros con los valores por defecto

  @RCA-T32814 @TestCaseKey=DEM-T587
  Scenario: Descarga del reporte en Excel filtrado por documento relacionado
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    And existen registros de facturación de precuenta asociados al documento relacionado "Documento relacionado"
    When busca por el "documento relacionado" en el buscador del reporte
    And descarga el reporte de Auditoría en Excel
    Then se iniciará la descarga de un archivo en formato Excel
    And la data descargada en el excel contiene los registros existentes

  @RCA-T32815 @TestCaseKey=DEM-T589
  Scenario: Validación de columnas del archivo Excel descargado
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    When descarga el reporte de Auditoría en Excel
    Then se iniciará la descarga de un archivo en formato Excel
    And el archivo contendrá las columnas:
      | Fecha y hora | Turno | Usuario | Tipo de actividad | Descripción | Documento relacionado |

  @RCA-T32816 @TestCaseKey=DEM-T588
  Scenario: Validar el comportamiento de la descarga a Excel cuando no existen registros disponibles
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    And aplicó un filtro de fecha para un periodo que no tiene movimientos registrados
    When intenta descargar el reporte de Auditoría en Excel
    Then se visualizara la descarga del reporte de auditoria en estado disable

  @RCA-T85971 @TestCaseKey=DEM-T582
  Scenario: Filtrar movimientos por periodo "Personalizado"
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    And existen registros de facturación de precuenta asociados al documento relacionado "Documento relacionado"
    When aplica un filtro de fecha con el periodo "Personalizado" entre una fecha de inicio y una fecha de fin
    Then se visualizarán en el listado únicamente registros dentro del periodo seleccionado

  @RCA-T68336 @TestCaseKey=DEM-T581
  Scenario: Restaurar todos los resultados al borrar el texto del campo de búsqueda
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    And existen registros de facturación de precuenta asociados al documento relacionado "Documento relacionado"
    When busca por el "documento relacionado" en el buscador del reporte
    And borra el texto del buscador del reporte
    Then se actualizará el listado mostrando nuevamente todos los registros del reporte
    And el contador de paginación reflejará la misma cantidad de registros que antes de la búsqueda

  @RCA-T86484 @TestCaseKey=DEM-T601
  Scenario: Cierre del panel de filtros sin aplicar cambios
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    When realiza modificaciones dentro del panel de filtros
    And sale sin guardar cambios
    Then se visualizara el reporte de Auditoria sin ningun filtro aplicado

  @RCA-T86520 @TestCaseKey=DEM-T602
  Scenario: Restablecimiento de los valores dentro del panel
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    When realiza modificaciones en todos los campos del panel de filtros
    And limpia los filtros del panel
    Then se visualizarán los filtros del panel con los valores por defecto

  @RCA-T86537 @TestCaseKey=DEM-T603
  Scenario: Filtrar la auditoría por un tipo de actividad específico
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    When selecciona un tipo de actividad dentro del panel de filtros
    And aplica los filtros del panel
    Then se visualizará el reporte de Auditoría únicamente con registros del tipo de actividad seleccionado

  @RCA-T85967 @TestCaseKey=DEM-T583
  Scenario: Consulta de auditoría por rango de fechas - "Ayer"
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    And existen registros de facturación de precuenta asociados al documento relacionado "Documento relacionado"
    When aplica un filtro de fecha con el periodo "Ayer"
    Then se visualizarán en el listado únicamente registros dentro del periodo seleccionado

  @RCA-T85968 @TestCaseKey=DEM-T584
  Scenario: Filtrar movimientos por periodo "Esta semana"
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    And existen registros de facturación de precuenta asociados al documento relacionado "Documento relacionado"
    When aplica un filtro de fecha con el periodo "Esta semana"
    Then se visualizarán en el listado únicamente registros dentro del periodo seleccionado

  @RCA-T85970 @TestCaseKey=DEM-T585
  Scenario: Filtrar movimientos por periodo "Este mes"
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Auditoría
    And existen registros de facturación de precuenta asociados al documento relacionado "Documento relacionado"
    When aplica un filtro de fecha con el periodo "Este mes"
    Then se visualizarán en el listado únicamente registros dentro del periodo seleccionado
