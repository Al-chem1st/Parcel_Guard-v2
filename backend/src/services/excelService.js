import ExcelJS from 'exceljs';

export const excelService = {
  async parseExcel(buffer) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    const worksheet = workbook.worksheets[0];
    
    const rows = [];
    const headers = [];
    
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        row.eachCell((cell, colNumber) => {
          headers[colNumber - 1] = cell.value?.toString().toLowerCase().trim() || `col_${colNumber}`;
        });
      } else {
        const rowData = {};
        row.eachCell((cell, colNumber) => {
          const header = headers[colNumber - 1];
          rowData[header] = cell.value;
        });
        rows.push(rowData);
      }
    });
    
    return { headers, rows };
  },

  detectDuplicates(rows, keyFields = ['phone', 'order_id', 'tracking_code', 'customer_phone']) {
    const seen = new Map();
    const duplicates = [];
    const unique = [];
    
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      // Create composite key from available fields
      const keyParts = keyFields.map(field => row[field]?.toString().trim()).filter(Boolean);
      const key = keyParts.join('|') || `row_${i}`;
      
      if (seen.has(key)) {
        duplicates.push({ ...row, _duplicateOf: seen.get(key), _rowIndex: i + 2 });
      } else {
        seen.set(key, i + 2);
        unique.push(row);
      }
    }
    
    return { unique, duplicates, totalRows: rows.length, uniqueCount: unique.length, duplicateCount: duplicates.length };
  },

  async generateExcel(headers, rows, filename = 'cleaned_orders.xlsx') {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Cleaned Orders');
    
    // Add headers
    worksheet.addRow(headers);
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F46E5' }
    };
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    
    // Add data
    rows.forEach(row => {
      const values = headers.map(h => row[h] ?? '');
      worksheet.addRow(values);
    });
    
    // Auto-width columns
    worksheet.columns.forEach(column => {
      let maxLength = column.header ? column.header.length : 10;
      column.eachCell({ includeEmpty: true }, cell => {
        const len = cell.value ? cell.value.toString().length : 10;
        if (len > maxLength) maxLength = len;
      });
      column.width = Math.min(maxLength + 2, 50);
    });
    
    return workbook.xlsx.writeBuffer();
  }
};