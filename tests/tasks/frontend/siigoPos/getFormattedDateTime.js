class GetFormattedDateTime {
    excelDateTime(isoDate) {
        const date = new Date(isoDate);
        const pad = (value) => String(value).padStart(2, '0');
        return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    excelCurrentDayPeriod() {
        const today = new Date();
        const month = today.toLocaleDateString('es-ES', { month: 'long' });
        const day = `${month} ${today.getDate()} ${today.getFullYear()}`;
        return `De ${day} a ${day}`;
    };
}
module.exports = GetFormattedDateTime;
