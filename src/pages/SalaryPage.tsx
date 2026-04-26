import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Play, 
  Download, 
  CheckCircle2,
  Calendar as CalendarIcon
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface SalaryRecord {
  id: string;
  personnel_id: string;
  month: number;
  year: number;
  basic_salary: number;
  total_allowances: number;
  total_income: number;
  tax_amount: number;
  net_salary: number;
  allowances_detail: any[];
  personnel?: {
    full_name: string;
    code: string;
    rank: string;
  };
}

const SalaryPage: React.FC = () => {
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [personnel, setPersonnel] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchRecords = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('salary_records')
      .select('*, personnel(full_name, code, rank)')
      .eq('month', month)
      .eq('year', year);
    
    if (data) setRecords(data);
    setLoading(false);
  };

  const fetchPersonnel = async () => {
    const { data } = await supabase.from('personnel').select('id, full_name, code, rank').eq('is_retired', false);
    if (data) setPersonnel(data);
  };

  useEffect(() => {
    fetchRecords();
    fetchPersonnel();
  }, [month, year]);

  const handleCalculateAll = async () => {
    if (!confirm(`Bạn muốn tính lương cho tất cả quân nhân trong tháng ${month}/${year}?`)) return;
    
    setLoading(true);
    for (const p of personnel) {
      setProcessing(p.full_name);
      await supabase.rpc('calculate_salary_for_month', {
        p_personnel_id: p.id,
        p_month: month,
        p_year: year
      });
    }
    setProcessing(null);
    fetchRecords();
  };

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const handleExport = () => {
    const data = records.map(r => ({
      'Mã QN': r.personnel?.code,
      'Họ tên': r.personnel?.full_name,
      'Cấp bậc': r.personnel?.rank,
      'Lương cơ bản': r.basic_salary,
      'Tổng phụ cấp': r.total_allowances,
      'Thuế TNCN': r.tax_amount,
      'Thực nhận': r.net_salary
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BangLuong");
    XLSX.writeFile(wb, `Bang_Luong_${month}_${year}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Tính lương tháng</h1>
          <p className="text-slate-500">Thực hiện tính toán và quản lý bảng lương định kỳ</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            disabled={records.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm disabled:opacity-50"
          >
            <Download size={18} className="text-slate-600" />
            <span className="text-slate-700 font-medium text-sm">Xuất Excel</span>
          </button>
          <button 
            onClick={handleCalculateAll}
            disabled={loading || personnel.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
          >
            <Play size={18} />
            <span className="font-medium text-sm">Chạy tính lương</span>
          </button>
        </div>
      </div>

      {/* Select Month/Year */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-6">
        <div className="flex items-center gap-3">
          <CalendarIcon size={20} className="text-slate-400" />
          <span className="text-sm font-semibold text-slate-700 uppercase">Kỳ tính lương:</span>
        </div>
        <div className="flex gap-4">
          <select 
            value={month}
            onChange={e => setMonth(parseInt(e.target.value))}
            className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          >
            {Array.from({length: 12}, (_, i) => i + 1).map(m => (
              <option key={m} value={m}>Tháng {m}</option>
            ))}
          </select>
          <select 
            value={year}
            onChange={e => setYear(parseInt(e.target.value))}
            className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          >
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>Năm {y}</option>
            ))}
          </select>
        </div>
        
        {processing && (
          <div className="ml-auto flex items-center gap-3 text-blue-600 animate-pulse">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-ping"></div>
            <span className="text-sm font-medium">Đang xử lý: {processing}...</span>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-6">
        {[
          { label: 'Tổng quân nhân', value: records.length, sub: `Trên tổng số ${personnel.length}`, color: 'blue' },
          { label: 'Tổng chi lương', value: formatVND(records.reduce((acc, r) => acc + Number(r.net_salary), 0)), sub: 'Thực nhận', color: 'green' },
          { label: 'Tổng phụ cấp', value: formatVND(records.reduce((acc, r) => acc + Number(r.total_allowances), 0)), sub: 'Toàn đơn vị', color: 'indigo' },
          { label: 'Tổng thuế TNCN', value: formatVND(records.reduce((acc, r) => acc + Number(r.tax_amount), 0)), sub: 'Khấu trừ', color: 'amber' },
        ].map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{s.label}</div>
            <div className={`text-xl font-bold text-${s.color}-600 mb-1`}>{s.value}</div>
            <div className="text-xs text-slate-400 font-medium">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nhân viên</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Lương cơ bản</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Phụ cấp</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Thuế</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Thực nhận</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">Chưa có dữ liệu bảng lương tháng này. Hãy nhấn "Chạy tính lương" để bắt đầu.</td>
              </tr>
            ) : (
              records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800">{r.personnel?.full_name}</div>
                    <div className="text-xs text-slate-400">{r.personnel?.code} • {r.personnel?.rank}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-700">{formatVND(r.basic_salary)}</td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-700">{formatVND(r.total_allowances)}</td>
                  <td className="px-6 py-4 text-sm font-medium text-red-600">-{formatVND(r.tax_amount)}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-green-600">{formatVND(r.net_salary)}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 text-[10px] font-bold rounded-md uppercase">
                      <CheckCircle2 size={12} /> Đã tính
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalaryPage;
