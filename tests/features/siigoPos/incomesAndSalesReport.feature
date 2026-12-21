@RegressionCycle3 @incomesAndSalesReport
Feature: Reporte de ventas e ingresos

  @RCA-T78693 @TestCaseKey=DEM-T483
  Scenario: Validar Descargar Excel deshabilitado sin documentos en el reporte de Ventas e ingresos
    Given que el usuario ingreso a Siigo POS con plan "premium"
    When realiza la acción de ingresar al reporte de Ventas e ingresos
    And realiza la acción de filtrar el reporte por un periodo personalizado sin documentos
    Then el reporte no contiene documentos para el periodo seleccionado
    And se visualizara la opción Descargar Excel en estado deshabilitado
    And el sistema no debe permitir realizar la descarga del reporte

  @RCA-T78697 @TestCaseKey=DEM-T484
  Scenario: Descargar Excel del reporte de Ventas e ingresos con documentos registrados
    Given que el usuario ingreso a Siigo POS con plan "premium"
    When realiza la acción de ingresar al reporte de Ventas e ingresos
    And realiza la acción de descargar el reporte en Excel
    Then se visualizara la descarga exitosa del archivo "Reporte de ventas"
    And el archivo debe contener registros de venta
    And los datos del archivo deben coincidir con los documentos visualizados en el reporte

  @RCA-T78705 @TestCaseKey=DEM-T485
  Scenario: Verificación de data en la descarga exitosa del reporte de ventas e ingresos
    Given que el usuario ingreso a Siigo POS con plan "premium"
    When realiza la acción de ingresar al reporte de Ventas e ingresos
    And realiza la acción de descargar el reporte en Excel
    Then el encabezado del archivo debe mostrar la empresa, el NIT, la caja y el periodo seleccionado en el reporte
    And la cantidad de registros del archivo debe coincidir con la cantidad de registros del reporte
    And por cada documento el Nro. de comprobante, Tipo de comprobante, Estado, Cliente, Vendedor, Turno, Fecha y Total deben coincidir con el reporte
    And el valor de cada método de pago en el archivo debe coincidir con el método de pago del documento en el reporte
    And la suma de las columnas Efectivo, Tarjetas, Pagos en línea, Otros, Crédito y Devoluciones POS debe coincidir con los totales del resumen del reporte
    And el Total General del archivo debe coincidir con el Total ventas del reporte

  @RCA-T56428 @TestCaseKey=DEM-T482
  Scenario: Nota credito - filtros - Generar reporte de ventas por medio de los filtros (Vendedor, método de pago y estado) con datos válidos
    Given que el usuario realiza la autenticación en Siigo POS.
    And se realiza una nota credito electronica
    When ingresa al reporte de ventas e ingresos
    And se realiza la busqueda de la nota credito con los filtros de número documento, método de pago, tipo de documento, estado
    Then se visualizara la nota credito electronica en el reporte

  @RCA-T80530 @RCA-T82646 @RCA-T82655 @RCA-T82656 @TestCaseKey=DEM-T529
  Scenario Outline: Filtros - Generar reporte de ventas por medio de los filtros para factura electronica pagada en <MetodoPago>
    Given que el usuario ingresa a Siigo POS
    And se realiza una factura electronica de venta exitosa pagada con "<MetodoPago>"
    When ingresa al reporte de ventas e ingresos
    And se realiza la busqueda de la factura de venta con los filtros de número documento, método de pago "<MetodoPago>" y tipo de documento
    Then se visualizara la factura electronica de venta pagada con "<MetodoPago>" en el reporte

    Examples:
      | MetodoPago     |
      | Credito        |
      | Efectivo       |
      | Otros          |
      | Pagos en linea |
      | Tarjetas       |

  @RCA-T80528 @RCA-T82658 @RCA-T82662 @RCA-T82663 @TestCaseKey=DEM-T530
  Scenario Outline: Filtros - Generar reporte de ventas por medio de los filtros para documento de ingreso pagado en <MetodoPago>
    Given que el usuario ingresa a Siigo POS
    And se realiza un documento de ingreso exitoso pagado con "<MetodoPago>"
    When ingresa al reporte de ventas e ingresos
    And se realiza la busqueda del documento de ingreso con los filtros de número documento, método de pago "<MetodoPago>" y tipo de documento
    Then se visualizara el documento de ingreso pagado con "<MetodoPago>" en el reporte

    Examples:
      | MetodoPago     |
      | Credito        |
      | Efectivo       |
      | Otros          |
      | Pagos en linea |
      | Tarjetas       |

  @RCA-T83099 @TestCaseKey=DEM-T533
  Scenario: Validar mensaje "No hay Facturas" y opción Ir a ventas cuando el reporte de Ventas e ingresos no tiene registros
    Given que el usuario ingreso a Siigo POS con plan "premium"
    When realiza la acción de ingresar al reporte de Ventas e ingresos
    And realiza la acción de filtrar el reporte por un periodo personalizado sin documentos
    Then se visualizara en el reporte el mensaje "No hay Facturas"
    And se visualizara en el reporte el texto "Para visualizar esta información es necesario que crees tu primera venta o modifiques los filtros de busqueda."

  @RCA-T83101 @TestCaseKey=DEM-T534
  Scenario: Buscar - Filtrar el reporte de Ventas e ingresos por número de comprobante, cliente y vendedor desde la barra de búsqueda
    Given que el usuario ingresa a Siigo POS
    And se realiza una factura electronica de venta exitosa pagada con "Efectivo"
    When ingresa al reporte de ventas e ingresos
    Then al realizar la acción de buscar por "Número de comprobante" se visualizara la factura en el reporte
    And al realizar la acción de buscar por "Cliente" se visualizara la factura en el reporte y todos los registros corresponderán al cliente buscado
    And al realizar la acción de buscar por "Vendedor" se visualizara la factura en el reporte y todos los registros corresponderán al vendedor buscado

  @RCA-T83103 @TestCaseKey=DEM-T535
  Scenario: Busqueda -  Mostrar estado "No hay Facturas" al buscar un número de comprobante, cliente o vendedor inexistente en el reporte de Ventas e ingresos
    Given que el usuario ingreso a Siigo POS con plan "premium"
    When realiza la acción de ingresar al reporte de Ventas e ingresos
    Then al realizar la acción de buscar un "Número de comprobante" inexistente se visualizara el estado "No hay Facturas" con la opción "Ir a ventas"
    And al realizar la acción de buscar un "Cliente" inexistente se visualizara el estado "No hay Facturas" con la opción "Ir a ventas"
    And al realizar la acción de buscar un "Vendedor" inexistente se visualizara el estado "No hay Facturas" con la opción "Ir a ventas"

  @RCA-T83610 @TestCaseKey=DEM-T551
  Scenario: Filtros - Autocompletar las fechas de inicio y fin al seleccionar el período "Personalizado"
    Given que el usuario ingresó a Siigo POS con plan "premium"
    And realizó la acción de generar una factura de venta
    When realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de período "Personalizado" entre la fecha de inicio y la fecha de fin
    Then se visualizará en el reporte la factura de venta generada con los mismos datos de su creación

  @RCA-T83611 @TestCaseKey=DEM-T552
  Scenario: Filtros - Restringir las facturas mostradas seleccionando un tipo de comprobante específico - Factura de venta
    Given que el usuario ingresó a Siigo POS con plan "premium"
    And realizó la acción de generar una factura de venta
    When realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de tipo de comprobante "Factura de venta"
    Then se visualizará en el reporte la factura de venta generada con los mismos datos de su creación

  @RCA-T83612 @TestCaseKey=DEM-T553
  Scenario: Filtros - Restringir las facturas mostradas seleccionando un tipo de comprobante específico - Documento de ingreso
    Given que el usuario ingresó a Siigo POS con plan "premium"
    And realizó la acción de generar un documento de ingreso
    When realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de tipo de comprobante "Documento de ingreso"
    Then se visualizará en el reporte el documento de ingreso generado con los mismos datos de su creación

  @RCA-T83613 @TestCaseKey=DEM-T554
  Scenario: Filtros - Restringir las facturas mostradas seleccionando un tipo de comprobante específico - Nota crédito
    Given que el usuario ingresó a Siigo POS con plan "premium"
    And realizó la acción de generar una nota crédito
    When realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de tipo de comprobante "Nota crédito"
    Then se visualizará en el reporte la nota crédito generada con los mismos datos de su creación

  @RCA-T83614 @TestCaseKey=DEM-T555
  Scenario: Filtros - Restringir las facturas mostradas seleccionando un tipo de comprobante específico - Nota crédito no electrónica
    Given que el usuario ingresó a Siigo POS con plan "premium"
    And realizó la acción de generar una nota crédito no electrónica
    When realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de tipo de comprobante "Nota crédito"
    And realiza la acción de filtrar por estado "Guardado"
    Then se visualizará en el reporte la nota crédito generada con los mismos datos de su creación

  @RCA-T83615 @TestCaseKey=DEM-T556
  Scenario: Filtros - Mostrar únicamente los ingresos generados por el vendedor seleccionado en el panel - Documento de ingreso
    Given que el usuario ingresó a Siigo POS con plan "premium"
    And realizó la acción de generar un documento de ingreso
    When realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de vendedor del documento de ingreso generado
    Then se visualizarán en el reporte únicamente documentos del vendedor seleccionado

  @RCA-T83616 @TestCaseKey=DEM-T557
  Scenario: Filtros - Mostrar únicamente las ventas generadas por el vendedor seleccionado en el panel - Factura de venta
    Given que el usuario ingresó a Siigo POS con plan "premium"
    And realizó la acción de generar una factura de venta
    When realiza la acción de buscar en el reporte de Ventas e ingresos con el filtro de vendedor de la factura de venta generada
    Then se visualizarán en el reporte únicamente documentos del vendedor seleccionado

  @RCA-T87202 @TestCaseKey=DEM-T624
  Scenario: Descartar los criterios seleccionados y cerrar el panel de filtros al realizar la acción en la X
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Ventas e ingresos
    When selecciona diferentes filtros dentro del panel
    And cierra el panel de filtros en la X sin aplicar los criterios
    Then se visualizará el reporte de Ventas e ingresos sin modificaciones

  @RCA-T87203 @TestCaseKey=DEM-T625
  Scenario: Reiniciar los selectores y opciones del panel al seleccionar la opción 'Limpiar'
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Ventas e ingresos
    When selecciona diferentes filtros dentro del panel
    And realiza la acción de limpiar los filtros del panel
    Then se visualizará el panel de filtros de Ventas e ingresos con los valores por defecto

  @RCA-T87208 @TestCaseKey=DEM-T626
  Scenario: Actualizar la lista de comprobantes y cerrar el panel al realizar la acción de ‘Filtrar’
    Given que el usuario de Siigo POS Web se encuentra en el reporte de Ventas e ingresos
    And  realizó la acción de generar una factura de venta
    When selecciona diferentes filtros dentro del panel
    And filtra el reporte desde el panel
    Then se visualizará el reporte de Ventas e ingresos únicamente con los comprobantes que cumplen los filtros seleccionados
