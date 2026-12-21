const ReadExcel = require('./readExcel.js');

const columns = {
    voucher: 'Nro. de comprobante',
    dateTime: 'Fecha y hora',
    invoiceType: 'Tipo de comprobante',
    state: 'Estado',
    client: 'Cliente',
    seller: 'Vendedor',
    shift: 'Turno',
    total: 'Total',
    cash: 'Efectivo',
    card: 'Tarjetas',
    onlinePayment: 'Pagos en línea',
    other: 'Otros',
    credit: 'Crédito',
    refunds: 'Devoluciones POS'
};
const totalRowLabel = 'Total General';
const headerFields = ['title', 'company', 'nit', 'period', 'cashRegister'];

class SalesReportExcel {
    static columns = columns;

    static async read(filePath) {
        const rows = await ReadExcel.readWorksheetRows(filePath);

        const headerIndex = rows.findIndex(values => values.includes(columns.voucher));
        if (headerIndex === -1) {
            throw new Error(`No se encontró la fila de encabezados "${columns.voucher}" en el archivo ${filePath}`);
        }
        const headers = rows[headerIndex];

        const headerValues = [...new Set(rows.slice(0, headerIndex).map(values => String(values[0])))];
        if (headerValues.length < headerFields.length) {
            throw new Error(`El encabezado del archivo no tiene los campos esperados (${headerFields.join(', ')}): ${headerValues.join(' | ')}`);
        }
        const header = Object.fromEntries(headerFields.map((field, index) => [field, headerValues[index]]));

        const bodyRows = rows.slice(headerIndex + 1);
        const totalRow = bodyRows.find(values => values[0] === totalRowLabel);
        if (!totalRow) {
            throw new Error(`No se encontró la fila "${totalRowLabel}" en el archivo ${filePath}`);
        }
        const records = bodyRows
            .filter(values => values.length === headers.length && values[0] !== totalRowLabel)
            .map(values => Object.fromEntries(headers.map((column, index) => [column, values[index]])));

        return {
            ...header,
            headers,
            records,
            totalGeneral: totalRow[totalRow.length - 1]
        };
    }
}
module.exports = SalesReportExcel;
