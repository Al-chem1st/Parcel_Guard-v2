import ExcelUploader from '../components/ExcelUploader'

export default function DuplicateRemover() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Duplicate Order Remover</h1>
        <p className="text-gray-500">Upload Excel file to detect and remove duplicate orders instantly</p>
      </div>
      <ExcelUploader />
    </div>
  )
}