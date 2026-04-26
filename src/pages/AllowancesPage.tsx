import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, ToggleLeft, ToggleRight, Info } from 'lucide-react';

interface Allowance {
  id: string;
  name: string;
  value_type: 'PERCENTAGE' | 'FIXED_AMOUNT';
  value: number;
  conditions: any;
  valid_from: string;
  valid_to: string | null;
  is_active: boolean;
}

const AllowancesPage: React.FC = () => {
  const [allowances, setAllowances] = useState<Allowance[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    value_type: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED_AMOUNT',
    value: 0,
    conditions: {},
    valid_from: new Date().toISOString().split('T')[0],
    is_active: true
  });

  const fetchAllowances = async () => {
    const { data } = await supabase.from('allowances').select('*').order('name');
    if (data) setAllowances(data);
  };

  useEffect(() => {
    fetchAllowances();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await supabase.from('allowances').update(formData).eq('id', editingId);
    } else {
      await supabase.from('allowances').insert([formData]);
    }
    setShowModal(false);
    fetchAllowances();
  };

  const toggleStatus = async (id: string, current: boolean) => {
    await supabase.from('allowances').update({ is_active: !current }).eq('id', id);
    fetchAllowances();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Quản lý phụ cấp</h1>
          <p className="text-slate-500">Cấu hình các loại phụ cấp và điều kiện áp dụng</p>
        </div>
        <button 
          onClick={() => {
            setEditingId(null);
            setFormData({
              name: '',
              value_type: 'PERCENTAGE',
              value: 0,
              conditions: {},
              valid_from: new Date().toISOString().split('T')[0],
              is_active: true
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100"
        >
          <Plus size={18} />
          <span className="font-medium text-sm">Thêm phụ cấp</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allowances.map((a) => (
          <div key={a.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${a.is_active ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
            
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-bold text-slate-800 text-lg leading-tight">{a.name}</h3>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => {
                  setEditingId(a.id);
                  setFormData({...a});
                  setShowModal(true);
                }} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                  <Edit2 size={16} />
                </button>
                <button onClick={() => toggleStatus(a.id, a.is_active)} className={`p-1.5 ${a.is_active ? 'text-blue-600' : 'text-slate-400'} hover:bg-slate-50 rounded-lg`}>
                  {a.is_active ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Giá trị</span>
                <span className="text-xl font-black text-slate-900">
                  {a.value_type === 'PERCENTAGE' ? `${a.value}%` : new Intl.NumberFormat('vi-VN').format(a.value)}
                </span>
              </div>
              
              <div className="bg-slate-50 p-3 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Info size={14} className="text-slate-400" />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Điều kiện áp dụng</span>
                </div>
                <div className="text-[11px] font-mono text-slate-600 whitespace-pre-wrap">
                  {Object.keys(a.conditions).length > 0 
                    ? JSON.stringify(a.conditions, null, 2)
                    : 'Áp dụng cho toàn bộ quân nhân'}
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
              <span className="text-[10px] font-medium text-slate-400 uppercase">Ngày bắt đầu: {a.valid_from}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${a.is_active ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                {a.is_active ? 'Đang bật' : 'Đã tắt'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">{editingId ? 'Sửa phụ cấp' : 'Thêm phụ cấp mới'}</h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Tên phụ cấp</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Loại giá trị</label>
                  <select value={formData.value_type} onChange={e => setFormData({...formData, value_type: e.target.value as any})} className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="PERCENTAGE">Phần trăm (%)</option>
                    <option value="FIXED_AMOUNT">Số tiền cố định (VND)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Giá trị</label>
                  <input type="number" step="any" required value={formData.value} onChange={e => setFormData({...formData, value: parseFloat(e.target.value)})} className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Điều kiện (JSON)</label>
                <textarea rows={3} value={JSON.stringify(formData.conditions)} onChange={e => {
                  try { setFormData({...formData, conditions: JSON.parse(e.target.value)}); } catch (err) {}
                }} className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm" placeholder='{"rank": "Đại úy", "work_area": "Biên giới"}' />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border border-slate-200 rounded-xl font-medium text-slate-600">Hủy</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-100">Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllowancesPage;
