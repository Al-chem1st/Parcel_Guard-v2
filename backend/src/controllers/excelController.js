import multer from 'multer';
import { excelService } from '../services/excelService.js';

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only Excel files allowed'), false);
  }
});

export const uploadMiddleware = upload.single('file');

export const removeDuplicates = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const { headers, rows } = await excelService.parseExcel(req.file.buffer);
    const { unique, duplicates, totalRows, uniqueCount, duplicateCount } = excelService.detectDuplicates(rows);
    
    // Generate cleaned Excel
    const cleanedBuffer = await excelService.generateExcel(headers, unique);
    
    // Send file
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=cleaned_orders.xlsx');
    res.send(cleanedBuffer);
  } catch (error) {
    next(error);
  }
};

export const previewDuplicates = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const { headers, rows } = await excelService.parseExcel(req.file.buffer);
    const { unique, duplicates, totalRows, uniqueCount, duplicateCount } = excelService.detectDuplicates(rows);
    
    res.status(200).json({
      success: true,
      data: {
        headers,
        preview: unique.slice(0, 10),
        duplicates: duplicates.slice(0, 10),
        stats: { totalRows, uniqueCount, duplicateCount }
      }
    });
  } catch (error) {
    next(error);
  }
};