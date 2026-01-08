import { useState } from 'react';
import { FaDownload, FaFileCsv, FaFilePdf, FaSpinner, FaCheck, FaTimes, FaCalendar } from 'react-icons/fa';
import { processLargeExport, downloadFile } from '../../utils/exportService';

const ExportModal = ({ 
  isOpen, 
  onClose, 
  exportType, 
  title,
  availableFilters = {},
  onExport 
}) => {
  const [format, setFormat] = useState('csv');
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    ...availableFilters
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(null);
  const [exportComplete, setExportComplete] = useState(false);
  const [downloadLink, setDownloadLink] = useState(null);

  if (!isOpen) return null;

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(null);
    setExportComplete(false);
    
    try {
      const result = await processLargeExport(
        exportType, 
        filters, 
        format, 
        setExportProgress
      );
      
      setDownloadLink(result);
      setExportComplete(true);
      
      // Auto-download for small files
      if (result.exportData && result.size < 1024 * 1024) { // Less than 1MB
        downloadFile(result.exportData.data, result.filename, result.exportData.mimeType);
      }
      
      if (onExport) {
        onExport(result);
      }
    } catch (error) {
      console.error('Export failed:', error);
      setExportProgress({
        step: 0,
        total: 5,
        percentage: 0,
        message: `Export failed: ${error.message}`,
        error: true
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = () => {
    if (downloadLink && downloadLink.exportData) {
      downloadFile(
        downloadLink.exportData.data, 
        downloadLink.filename, 
        downloadLink.exportData.mimeType
      );
    }
  };

  const handleClose = () => {
    if (!isExporting) {
      setExportProgress(null);
      setExportComplete(false);
      setDownloadLink(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <button
            onClick={handleClose}
            disabled={isExporting}
            className="p-2 text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
          >
            <FaTimes />
          </button>
        </div>

        {!exportComplete ? (
          <div className="space-y-6">
            {/* Format Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">Export Format</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setFormat('csv')}
                  disabled={isExporting}
                  className={`p-4 border-2 rounded-lg transition-colors disabled:opacity-50 ${
                    format === 'csv'
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <FaFileCsv className="text-2xl mx-auto mb-2" />
                  <div className="font-medium">CSV</div>
                  <div className="text-sm text-slate-600">Spreadsheet format</div>
                </button>
                <button
                  onClick={() => setFormat('pdf')}
                  disabled={isExporting}
                  className={`p-4 border-2 rounded-lg transition-colors disabled:opacity-50 ${
                    format === 'pdf'
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <FaFilePdf className="text-2xl mx-auto mb-2" />
                  <div className="font-medium">PDF</div>
                  <div className="text-sm text-slate-600">Document format</div>
                </button>
              </div>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">Date Range (Optional)</label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                    disabled={isExporting}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">End Date</label>
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                    disabled={isExporting}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            {/* Additional Filters */}
            {exportType === 'clients' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Additional Filters</label>
                <div className="grid grid-cols-2 gap-4">
                  <select
                    value={filters.status || ''}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    disabled={isExporting}
                    className="px-3 py-2 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:opacity-50"
                  >
                    <option value="">All Status</option>
                    <option value="active">Active Only</option>
                    <option value="inactive">Inactive Only</option>
                  </select>
                  <select
                    value={filters.verified !== undefined ? filters.verified.toString() : ''}
                    onChange={(e) => handleFilterChange('verified', e.target.value === '' ? undefined : e.target.value === 'true')}
                    disabled={isExporting}
                    className="px-3 py-2 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:opacity-50"
                  >
                    <option value="">All Verification</option>
                    <option value="true">Verified Only</option>
                    <option value="false">Unverified Only</option>
                  </select>
                </div>
              </div>
            )}

            {exportType === 'jobs' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Job Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  disabled={isExporting}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-none disabled:opacity-50"
                >
                  <option value="">All Jobs</option>
                  <option value="active">Active Jobs</option>
                  <option value="paused">Paused Jobs</option>
                  <option value="closed">Closed Jobs</option>
                </select>
              </div>
            )}

            {/* Progress */}
            {exportProgress && (
              <div className="bg-slate-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">
                    {exportProgress.message}
                  </span>
                  <span className="text-sm text-slate-600">
                    {exportProgress.percentage}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      exportProgress.error ? 'bg-red-500' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${exportProgress.percentage}%` }}
                  />
                </div>
                {exportProgress.error && (
                  <p className="text-red-600 text-sm mt-2">{exportProgress.message}</p>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleClose}
                disabled={isExporting}
                className="px-6 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isExporting ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <FaDownload />
                    Export {format.toUpperCase()}
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Export Complete */
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <FaCheck className="text-2xl text-green-600" />
            </div>
            
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Export Complete!</h3>
              <p className="text-slate-600">
                Your {exportType} export has been generated successfully.
              </p>
            </div>

            {downloadLink && (
              <div className="bg-slate-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-900">{downloadLink.filename}</span>
                  <span className="text-sm text-slate-600">
                    {(downloadLink.size / 1024).toFixed(1)} KB
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <FaCalendar />
                  <span>Expires: {new Date(downloadLink.expiresAt).toLocaleDateString()}</span>
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <button
                onClick={handleClose}
                className="px-6 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
              <button
                onClick={handleDownload}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <FaDownload />
                Download Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExportModal;