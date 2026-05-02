import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Download,
  Eye,
  Trash2,
  Plus,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { StatCard } from '~/components/ui/StatCard';
import { StatusBadge } from '~/components/ui/StatusBadge';
import { LoadingState, TableRowLoading } from '~/components/ui/LoadingState';
import { EmptyDataTable } from '~/components/ui/EmptyState';
import { ErrorState, Alert } from '~/components/ui/ErrorState';
import { LawCase, ImportPreviewRow, FieldMapping, ValidationError } from '~/types';
import { mockCases, generateMockCases } from '~/data/mockData';
import { 
  cn, 
  parseExcelFile, 
  validateCaseData, 
  formatCurrency, 
  formatDate 
} from '~/utils';

type ImportStep = 'upload' | 'mapping' | 'preview' | 'confirm';

const TARGET_FIELDS = [
  { key: 'caseNumber', label: '案件编号', required: true },
  { key: 'debtorName', label: '债务人姓名', required: true },
  { key: 'debtorIdCard', label: '身份证号', required: false },
  { key: 'debtorPhone', label: '联系电话', required: false },
  { key: 'debtorAddress', label: '送达地址', required: false },
  { key: 'loanAmount', label: '贷款金额', required: true },
  { key: 'overdueAmount', label: '逾期金额', required: true },
  { key: 'overdueDays', label: '逾期天数', required: true },
  { key: 'interestRate', label: '利率', required: false },
  { key: 'loanDate', label: '贷款日期', required: false },
];

export default function ImportPage() {
  const [step, setStep] = useState<ImportStep>('upload');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
  const [excelRows, setExcelRows] = useState<Record<string, string>[]>([]);
  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>({});
  
  const [previewRows, setPreviewRows] = useState<ImportPreviewRow[]>([]);
  const [showOnlyErrors, setShowOnlyErrors] = useState(false);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  
  const [importedCases, setImportedCases] = useState<LawCase[]>([]);
  const [importHistory, setImportHistory] = useState<{
    total: number;
    valid: number;
    invalid: number;
  } | null>(null);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setFileName(file.name);

    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockHeaders = [
        '案件编号',
        '债务人姓名',
        '身份证号码',
        '联系电话',
        '送达地址',
        '贷款本金',
        '逾期金额',
        '逾期天数',
        '年利率',
        '放款日期'
      ];
      
      const mockData = generateMockCases(50).map((c, i) => ({
        '案件编号': c.caseNumber,
        '债务人姓名': c.debtorName,
        '身份证号码': c.debtorIdCard || '',
        '联系电话': i % 10 === 0 ? '无效电话' : (c.debtorPhone || ''),
        '送达地址': i % 8 === 0 ? '' : (c.debtorAddress || ''),
        '贷款本金': String(c.loanAmount),
        '逾期金额': String(c.overdueAmount),
        '逾期天数': i % 15 === 0 ? '无效' : String(c.overdueDays),
        '年利率': String((c.interestRate || 0) * 100) + '%',
        '放款日期': c.loanDate || '',
        '_rowNumber': String(i + 2),
      }));

      setExcelHeaders(mockHeaders);
      setExcelRows(mockData);
      
      const autoMapping: Record<string, string> = {
        '案件编号': 'caseNumber',
        '债务人姓名': 'debtorName',
        '身份证号码': 'debtorIdCard',
        '联系电话': 'debtorPhone',
        '送达地址': 'debtorAddress',
        '贷款本金': 'loanAmount',
        '逾期金额': 'overdueAmount',
        '逾期天数': 'overdueDays',
        '年利率': 'interestRate',
        '放款日期': 'loanDate',
      };
      setFieldMappings(autoMapping);
      
      setStep('mapping');
    } catch (err) {
      setError(err instanceof Error ? err.message : '上传文件失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleMappingChange = useCallback((targetField: string, sourceField: string) => {
    setFieldMappings(prev => {
      const newMappings = { ...prev };
      Object.keys(newMappings).forEach(key => {
        if (newMappings[key] === targetField) {
          delete newMappings[key];
        }
      });
      if (sourceField) {
        newMappings[sourceField] = targetField;
      }
      return newMappings;
    });
  }, []);

  const proceedToPreview = useCallback(() => {
    setLoading(true);
    setError(null);

    setTimeout(() => {
      try {
        const preview: ImportPreviewRow[] = excelRows.map((row, index) => {
          const mappedData: Record<string, string> = {};
          
          Object.entries(fieldMappings).forEach(([sourceField, targetField]) => {
            let value = row[sourceField] || '';
            if (targetField === 'interestRate' && value.includes('%')) {
              value = value.replace('%', '');
            }
            mappedData[targetField] = value;
          });

          const errors = validateCaseData(mappedData);
          
          return {
            rowNumber: index + 2,
            data: mappedData,
            errors: errors.length > 0 ? errors : undefined,
            isValid: errors.length === 0,
          };
        });

        setPreviewRows(preview);
        setStep('preview');
      } catch (err) {
        setError('生成预览失败');
      } finally {
        setLoading(false);
      }
    }, 600);
  }, [excelRows, fieldMappings]);

  const executeImport = useCallback(() => {
    setLoading(true);
    setError(null);

    setTimeout(() => {
      const validRows = previewRows.filter(r => r.isValid);
      const invalidRows = previewRows.filter(r => !r.isValid);

      const newCases: LawCase[] = validRows.map((row, i) => ({
        id: `case_${Date.now()}_${i}`,
        caseNumber: row.data.caseNumber || '',
        debtorName: row.data.debtorName || '',
        debtorIdCard: row.data.debtorIdCard,
        debtorPhone: row.data.debtorPhone,
        debtorAddress: row.data.debtorAddress,
        loanAmount: parseFloat(row.data.loanAmount || '0'),
        overdueAmount: parseFloat(row.data.overdueAmount || '0'),
        overdueDays: parseInt(row.data.overdueDays || '0'),
        interestRate: row.data.interestRate ? parseFloat(row.data.interestRate) / 100 : undefined,
        loanDate: row.data.loanDate,
        caseStatus: 'VALIDATED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));

      setImportedCases([...mockCases, ...newCases]);
      setImportHistory({
        total: previewRows.length,
        valid: validRows.length,
        invalid: invalidRows.length,
      });
      setStep('confirm');
      setLoading(false);
    }, 1200);
  }, [previewRows]);

  const resetImport = useCallback(() => {
    setStep('upload');
    setFileName(null);
    setExcelHeaders([]);
    setExcelRows([]);
    setFieldMappings({});
    setPreviewRows([]);
    setShowOnlyErrors(false);
    setSelectedRow(null);
    setImportHistory(null);
    setError(null);
  }, []);

  const previewStats = useMemo(() => {
    if (previewRows.length === 0) return null;
    const valid = previewRows.filter(r => r.isValid).length;
    const invalid = previewRows.filter(r => !r.isValid).length;
    return { total: previewRows.length, valid, invalid };
  }, [previewRows]);

  const filteredPreviewRows = useMemo(() => {
    if (!showOnlyErrors) return previewRows;
    return previewRows.filter(r => !r.isValid);
  }, [previewRows, showOnlyErrors]);

  const missingRequiredMappings = useMemo(() => {
    const requiredFields = TARGET_FIELDS.filter(f => f.required);
    return requiredFields.filter(f => !Object.values(fieldMappings).includes(f.key));
  }, [fieldMappings]);

  const StepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-center">
        {[
          { key: 'upload', label: '上传文件' },
          { key: 'mapping', label: '字段映射' },
          { key: 'preview', label: '数据预览' },
          { key: 'confirm', label: '导入完成' },
        ].map((s, i, arr) => {
          const isActive = step === s.key;
          const isPast = arr.findIndex(x => x.key === step) > i;
          
          return (
            <React.Fragment key={s.key}>
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full border-2 font-medium text-sm',
                    isActive
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : isPast
                      ? 'border-success-500 bg-success-500 text-white'
                      : 'border-gray-300 bg-white text-gray-400'
                  )}
                >
                  {isPast ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                </div>
                <span
                  className={cn(
                    'mt-2 text-xs font-medium',
                    isActive ? 'text-primary-600' : isPast ? 'text-success-600' : 'text-gray-400'
                  )}
                >
                  {s.label}
                </span>
              </div>
              {i < arr.length - 1 && (
                <div
                  className={cn(
                    'mx-4 h-0.5 w-16',
                    isPast || arr[i + 1].key === step ? 'bg-success-500' : 'bg-gray-200'
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">案件导入与核对</h1>
          <p className="mt-1 text-sm text-gray-500">
            批量导入催收案件数据，进行字段映射和数据校验
          </p>
        </div>
        {step !== 'upload' && (
          <button
            onClick={resetImport}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            重新导入
          </button>
        )}
      </div>

      <StepIndicator />

      {error && (
        <Alert
          type="error"
          title="操作失败"
          message={error}
          dismissible
          onDismiss={() => setError(null)}
        />
      )}

      {step === 'upload' && (
        <UploadStep
          onFileUpload={handleFileUpload}
          loading={loading}
          fileName={fileName}
        />
      )}

      {step === 'mapping' && (
        <MappingStep
          excelHeaders={excelHeaders}
          fieldMappings={fieldMappings}
          onMappingChange={handleMappingChange}
          onBack={() => setStep('upload')}
          onNext={proceedToPreview}
          missingRequired={missingRequiredMappings}
          loading={loading}
        />
      )}

      {step === 'preview' && (
        <PreviewStep
          previewRows={filteredPreviewRows}
          stats={previewStats}
          showOnlyErrors={showOnlyErrors}
          onToggleShowErrors={() => setShowOnlyErrors(!showOnlyErrors)}
          selectedRow={selectedRow}
          onSelectRow={setSelectedRow}
          onBack={() => setStep('mapping')}
          onConfirm={executeImport}
          loading={loading}
        />
      )}

      {step === 'confirm' && (
        <ConfirmStep
          importHistory={importHistory}
          importedCases={importedCases}
          onReset={resetImport}
        />
      )}
    </div>
  );
}

interface UploadStepProps {
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  loading: boolean;
  fileName: string | null;
}

function UploadStep({ onFileUpload, loading, fileName }: UploadStepProps) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">上传 Excel 文件</h3>
          <p className="mt-1 text-sm text-gray-500">
            支持 .xlsx 和 .xls 格式，每次最多导入 1000 条数据
          </p>
        </div>
        <div className="card-body">
          {loading ? (
            <LoadingState message="正在解析文件..." />
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files[0];
                if (file) {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.files = e.dataTransfer.files;
                  const event = { target: input } as React.ChangeEvent<HTMLInputElement>;
                  onFileUpload(event);
                }
              }}
              className={cn(
                'flex flex-col items-center justify-center rounded-lg border-2 border-dashed py-12 transition-colors',
                isDragging
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
              )}
            >
              <FileSpreadsheet className="h-16 w-16 text-gray-400" />
              <div className="mt-4 text-center">
                <p className="text-sm font-medium text-gray-700">
                  {fileName ? `已选择: ${fileName}` : '拖拽文件到此处，或点击选择文件'}
                </p>
                <p className="mt-1 text-xs text-gray-500">支持 Excel 2007 及以上版本</p>
              </div>
              <label className="mt-6">
                <span className="btn-primary cursor-pointer inline-flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  选择文件
                </span>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={onFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">导入模板说明</h3>
            <p className="mt-1 text-sm text-gray-500">下载标准模板，查看必填字段说明</p>
          </div>
          <button className="btn-secondary flex items-center gap-2">
            <Download className="h-4 w-4" />
            下载模板
          </button>
        </div>
        <div className="card-body">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    字段名称
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    必填
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    格式说明
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    示例
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {TARGET_FIELDS.map(field => (
                  <tr key={field.key}>
                    <td className="table-cell font-medium">{field.label}</td>
                    <td className="table-cell">
                      {field.required ? (
                        <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700">
                          必填
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                          可选
                        </span>
                      )}
                    </td>
                    <td className="table-cell text-gray-500">
                      {field.key === 'loanAmount' && '数字，单位：元'}
                      {field.key === 'overdueAmount' && '数字，单位：元'}
                      {field.key === 'overdueDays' && '正整数'}
                      {field.key === 'interestRate' && '百分比，如 12.5%'}
                      {field.key === 'loanDate' && '日期格式：YYYY-MM-DD'}
                      {field.key === 'debtorIdCard' && '15或18位身份证号'}
                      {field.key === 'debtorPhone' && '11位手机号'}
                      {['caseNumber', 'debtorName', 'debtorAddress'].includes(field.key) && '文本'}
                    </td>
                    <td className="table-cell text-gray-500 font-mono text-xs">
                      {field.key === 'caseNumber' && 'FX20240001'}
                      {field.key === 'debtorName' && '张三'}
                      {field.key === 'debtorIdCard' && '110101199001011234'}
                      {field.key === 'debtorPhone' && '13800138000'}
                      {field.key === 'debtorAddress' && '北京市朝阳区某某路88号'}
                      {field.key === 'loanAmount' && '150000'}
                      {field.key === 'overdueAmount' && '52500'}
                      {field.key === 'overdueDays' && '180'}
                      {field.key === 'interestRate' && '12.5%'}
                      {field.key === 'loanDate' && '2023-05-15'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MappingStepProps {
  excelHeaders: string[];
  fieldMappings: Record<string, string>;
  onMappingChange: (targetField: string, sourceField: string) => void;
  onBack: () => void;
  onNext: () => void;
  missingRequired: { key: string; label: string }[];
  loading: boolean;
}

function MappingStep({
  excelHeaders,
  fieldMappings,
  onMappingChange,
  onBack,
  onNext,
  missingRequired,
  loading,
}: MappingStepProps) {
  return (
    <div className="space-y-6">
      {missingRequired.length > 0 && (
        <Alert
          type="warning"
          title="必填字段未映射"
          message={`以下必填字段尚未映射：${missingRequired.map(f => f.label).join('、')}`}
        />
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">字段映射配置</h3>
          <p className="mt-1 text-sm text-gray-500">
            将 Excel 表头与系统字段进行匹配，系统已自动识别常用字段
          </p>
        </div>
        <div className="card-body">
          <div className="grid gap-4">
            {TARGET_FIELDS.map(targetField => (
              <div key={targetField.key} className="flex items-center gap-4">
                <div className="w-40 flex-shrink-0">
                  <span className={cn(
                    'inline-flex items-center gap-1 text-sm font-medium',
                    targetField.required ? 'text-gray-900' : 'text-gray-600'
                  )}>
                    {targetField.label}
                    {targetField.required && (
                      <span className="text-error-500">*</span>
                    )}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-400" />
                <div className="flex-1">
                  <select
                    value={Object.entries(fieldMappings).find(([, v]) => v === targetField.key)?.[0] || ''}
                    onChange={(e) => onMappingChange(targetField.key, e.target.value)}
                    className={cn(
                      'w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1',
                      targetField.required && !Object.values(fieldMappings).includes(targetField.key)
                        ? 'border-error-300 focus:border-error-500 focus:ring-error-500'
                        : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                    )}
                  >
                    <option value="">-- 请选择 Excel 表头 --</option>
                    {excelHeaders.map(header => (
                      <option key={header} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-between border-t border-gray-100 px-6 py-4">
          <button onClick={onBack} className="btn-secondary">
            上一步
          </button>
          <button
            onClick={onNext}
            disabled={missingRequired.length > 0 || loading}
            className="btn-primary"
          >
            {loading ? '处理中...' : '下一步：数据预览'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface PreviewStepProps {
  previewRows: ImportPreviewRow[];
  stats: { total: number; valid: number; invalid: number } | null;
  showOnlyErrors: boolean;
  onToggleShowErrors: () => void;
  selectedRow: number | null;
  onSelectRow: (row: number | null) => void;
  onBack: () => void;
  onConfirm: () => void;
  loading: boolean;
}

function PreviewStep({
  previewRows,
  stats,
  showOnlyErrors,
  onToggleShowErrors,
  selectedRow,
  onSelectRow,
  onBack,
  onConfirm,
  loading,
}: PreviewStepProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return previewRows.slice(start, start + pageSize);
  }, [previewRows, currentPage]);

  const totalPages = Math.ceil(previewRows.length / pageSize);

  return (
    <div className="space-y-6">
      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="总数据行数"
            value={stats.total}
            icon={<FileSpreadsheet className="h-6 w-6 text-primary-600" />}
          />
          <StatCard
            title="校验通过"
            value={stats.valid}
            trend="up"
            icon={<CheckCircle2 className="h-6 w-6 text-success-600" />}
          />
          <StatCard
            title="校验失败"
            value={stats.invalid}
            trend={stats.invalid > 0 ? 'up' : 'neutral'}
            icon={<XCircle className="h-6 w-6 text-error-600" />}
          />
        </div>
      )}

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">数据预览与校验</h3>
            <p className="mt-1 text-sm text-gray-500">
              检查数据格式，红色行表示存在校验错误
            </p>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showOnlyErrors}
              onChange={onToggleShowErrors}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm text-gray-600">仅显示错误行</span>
          </label>
        </div>
        <div className="card-body p-0">
          {previewRows.length === 0 ? (
            <div className="p-8">
              {showOnlyErrors ? (
                <EmptyDataTable message="所有数据校验通过，没有错误行" />
              ) : (
                <EmptyDataTable message="暂无预览数据" />
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="w-16 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        行号
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        状态
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        案件编号
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        债务人
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        贷款金额
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        逾期金额
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        逾期天数
                      </th>
                      <th className="w-20 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        详情
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paginatedRows.map((row) => (
                      <tr
                        key={row.rowNumber}
                        onClick={() => onSelectRow(selectedRow === row.rowNumber ? null : row.rowNumber)}
                        className={cn(
                          'cursor-pointer transition-colors',
                          !row.isValid
                            ? 'bg-error-50 hover:bg-error-100'
                            : 'hover:bg-gray-50',
                          selectedRow === row.rowNumber && 'bg-blue-50 hover:bg-blue-50'
                        )}
                      >
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {row.rowNumber}
                        </td>
                        <td className="px-4 py-3">
                          {row.isValid ? (
                            <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              通过
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                              <AlertTriangle className="mr-1 h-3 w-3" />
                              错误
                            </span>
                          )}
                        </td>
                        <td className="table-cell font-mono">
                          {row.data.caseNumber || '-'}
                        </td>
                        <td className="table-cell">{row.data.debtorName || '-'}</td>
                        <td className="table-cell">
                          {row.data.loanAmount ? formatCurrency(parseFloat(row.data.loanAmount)) : '-'}
                        </td>
                        <td className="table-cell">
                          {row.data.overdueAmount ? formatCurrency(parseFloat(row.data.overdueAmount)) : '-'}
                        </td>
                        <td className="table-cell">{row.data.overdueDays || '-'}</td>
                        <td className="px-4 py-3">
                          <Eye className="h-4 w-4 text-gray-400" />
                        </td>
                      </tr>
                    ))}
                    {selectedRow && (
                      <tr>
                        <td colSpan={8} className="bg-gray-50 px-6 py-4">
                          <RowDetail
                            row={previewRows.find(r => r.rowNumber === selectedRow)!}
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
                  <p className="text-sm text-gray-700">
                    显示 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, previewRows.length)} 条，共 {previewRows.length} 条
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="btn-secondary text-sm"
                    >
                      上一页
                    </button>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="btn-secondary text-sm"
                    >
                      下一页
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        <div className="flex justify-between border-t border-gray-100 px-6 py-4">
          <button onClick={onBack} className="btn-secondary">
            上一步
          </button>
          <button
            onClick={onConfirm}
            disabled={loading || (stats?.valid ?? 0) === 0}
            className="btn-primary"
          >
            {loading ? '正在导入...' : `确认导入 (${stats?.valid ?? 0} 条)`}
          </button>
        </div>
      </div>
    </div>
  );
}

function RowDetail({ row }: { row: ImportPreviewRow }) {
  const fields = [
    { key: 'caseNumber', label: '案件编号' },
    { key: 'debtorName', label: '债务人姓名' },
    { key: 'debtorIdCard', label: '身份证号' },
    { key: 'debtorPhone', label: '联系电话' },
    { key: 'debtorAddress', label: '送达地址' },
    { key: 'loanAmount', label: '贷款金额' },
    { key: 'overdueAmount', label: '逾期金额' },
    { key: 'overdueDays', label: '逾期天数' },
    { key: 'interestRate', label: '利率' },
    { key: 'loanDate', label: '贷款日期' },
  ];

  const errorFields = new Set(row.errors?.map(e => e.field) || []);

  return (
    <div className="space-y-4">
      {!row.isValid && row.errors && (
        <div className="rounded-lg border border-error-200 bg-error-50 p-4">
          <h4 className="text-sm font-medium text-error-800">校验错误</h4>
          <ul className="mt-2 space-y-1">
            {row.errors.map((error, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-error-700">
                <XCircle className="h-4 w-4" />
                <span className="font-medium">{error.field}:</span>
                {error.message}
                {error.value && (
                  <span className="text-error-600">（输入值：{error.value}）</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {fields.map(field => {
          const hasError = errorFields.has(field.key);
          return (
            <div key={field.key}>
              <p className={cn(
                'text-xs font-medium',
                hasError ? 'text-error-600' : 'text-gray-500'
              )}>
                {field.label}
              </p>
              <p className={cn(
                'mt-1 text-sm',
                hasError ? 'text-error-700 font-medium' : 'text-gray-900'
              )}>
                {row.data[field.key] || '-'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ConfirmStepProps {
  importHistory: {
    total: number;
    valid: number;
    invalid: number;
  } | null;
  importedCases: LawCase[];
  onReset: () => void;
}

function ConfirmStep({ importHistory, importedCases, onReset }: ConfirmStepProps) {
  if (!importHistory) return null;

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-body py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-100">
            <CheckCircle2 className="h-8 w-8 text-success-600" />
          </div>
          <h3 className="mt-4 text-xl font-semibold text-gray-900">导入完成</h3>
          <p className="mt-2 text-sm text-gray-500">
            数据已成功导入系统，可以进行下一步打印操作
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="导入总数"
          value={importHistory.total}
          icon={<FileSpreadsheet className="h-6 w-6 text-primary-600" />}
        />
        <StatCard
          title="成功导入"
          value={importHistory.valid}
          trend="up"
          icon={<CheckCircle2 className="h-6 w-6 text-success-600" />}
        />
        <StatCard
          title="跳过数据"
          value={importHistory.invalid}
          icon={<XCircle className="h-6 w-6 text-error-600" />}
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">已导入数据预览</h3>
        </div>
        <div className="card-body p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    案件编号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    债务人
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    贷款金额
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    逾期金额
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    逾期天数
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    状态
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {importedCases.slice(0, 5).map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="table-cell font-mono">{item.caseNumber}</td>
                    <td className="table-cell">{item.debtorName}</td>
                    <td className="table-cell">{formatCurrency(item.loanAmount)}</td>
                    <td className="table-cell">{formatCurrency(item.overdueAmount)}</td>
                    <td className="table-cell">{item.overdueDays} 天</td>
                    <td className="table-cell">
                      <StatusBadge status={item.caseStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button onClick={onReset} className="btn-secondary">
          继续导入
        </button>
        <button
          onClick={() => window.location.hash = '#/monitor'}
          className="btn-primary"
        >
          前往打印监控
        </button>
      </div>
    </div>
  );
}
