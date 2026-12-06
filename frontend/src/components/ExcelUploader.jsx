import { useState } from 'react'
import { Upload, FileSpreadsheet, CheckCircle, XCircle, Download, RotateCcw } from 'lucide-react'
import api from '../services/api'

export default function ExcelUploader() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (f) {
      setFile(f)
      setError(null)
      setPreview(null)
      setResult(null)
    }
  }

  const previewFile = async () => {
    if (!file) return
    setProcessing(true)
    setError(null)
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const res = await api.post('/excel/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      setPreview(res.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to preview file')
    } finally {
      setProcessing(false)
    }
  }

  const removeDuplicates = async () => {
    if (!file) return
    setProcessing(true)
    setError(null)
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const res = await api.post('/excel/remove-duplicates', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'blob'
      })
      
      // Download the file
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'cleaned_orders.xlsx')
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      setResult({ success: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process file')
      setResult({ success: false })
    } finally {
      setProcessing(false)
    }
  }

  const reset = () => {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
    document.getElementById('file-input').value = ''
  }

  return (
    <div className="card p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-primary-600" />
          Duplicate Order Remover
        </h3>
        <p className="text-sm text-gray-500 mt-1">Upload an Excel file to detect and remove duplicate orders</p>
      </div>

      {/* Upload Zone */}
      <div className="mb-6">
        <label className={`relative cursor-pointer w-full ${file ? '' : 'border-2 border-dashed border-gray-300'}`}>
          <input
            id="file-input"
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            className="sr-only"
            disabled={processing}
          />
          <div className={`p-8 text-center rounded-xl transition-colors ${
            file 
              ? 'bg-green-50 border-2 border-green-200' 
              : 'bg-gray-50 border-2 border-dashed border-gray-300 hover:border-primary-300 hover:bg-primary-50'
          }`}>
            {file ? (
              <div className="flex items-center justify-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                  aria-label="Remove file"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <Upload className="w-10 h-10 text-gray-300" />
                <p className="text-gray-600">Drag & drop or click to select Excel file</p>
                <p className="text-xs text-gray-400">Supports .xlsx, .xls (max 10MB)</p>
              </div>
            )}
          </div>
        </label>
      </div>

      {/* Actions */}
      {file && !preview && (
        <div className="flex gap-3 mb-6">
          <button
            onClick={previewFile}
            disabled={processing}
            className="btn-secondary flex-1"
          >
            {processing ? (
              <>
                <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Preview Duplicates'
            )}
          </button>
          <button
            onClick={removeDuplicates}
            disabled={processing}
            className="btn-primary flex-1"
          >
            {processing ? (
              <>
                <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Remove & Download'
            )}
          </button>
        </div>
      )}

      {/* Preview Results */}
      {preview && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
              <p className="text-sm text-blue-700">Total Rows</p>
              <p className="text-2xl font-bold text-blue-900">{preview.stats.totalRows}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-100">
              <p className="text-sm text-green-700">Unique Orders</p>
              <p className="text-2xl font-bold text-green-900">{preview.stats.uniqueCount}</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg border border-red-100">
              <p className="text-sm text-red-700">Duplicates Found</p>
              <p className="text-2xl font-bold text-red-900">{preview.stats.duplicateCount}</p>
            </div>
          </div>

          {preview.duplicates.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-500" />
                Duplicate Rows (showing first 10)
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-left text-xs text-gray-500">
                      {preview.headers.map(h => <th key={h} className="px-3 py-2 capitalize">{h.replace(/_/g, ' ')}</th>)}
                      <th className="px-3 py-2">Duplicate Of Row</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.duplicates.map((row, i) => (
                      <tr key={i} className="border-t border-gray-100 bg-red-50">
                        {preview.headers.map(h => <td key={h} className="px-3 py-2">{row[h] || '-'}</td>)}
                        <td className="px-3 py-2 text-red-600 font-medium">Row {row._duplicateOf}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button onClick={reset} className="btn-secondary">
              <RotateCcw className="w-4 h-4 mr-2" />
              Upload New File
            </button>
            <button 
              onClick={removeDuplicates} 
              disabled={processing}
              className="btn-primary flex-1"
            >
              {processing ? 'Processing...' : 'Download Cleaned File'}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
          <XCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result?.success && !processing && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 text-green-700">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <p>Cleaned file downloaded successfully!</p>
        </div>
      )}
    </div>
  )
}