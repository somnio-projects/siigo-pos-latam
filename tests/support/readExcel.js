const ExcelJS = require('exceljs');

class ReadExcel {
    static async readWorksheetRows(filePath) {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(filePath);

        const rows = [];
        workbook.worksheets[0].eachRow((row) => rows.push(row.values.slice(1)));
        return rows;
    }
}

module.exports = ReadExcel;
