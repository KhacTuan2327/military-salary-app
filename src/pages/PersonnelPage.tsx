import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Plus, 
  Search, 
  FileUp, 
  Edit2, 
  Trash2
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface Personnel {
  id: string;
  code: string;
  full_name: string;
  rank: string;
  position: string;
  unit: string;
  id_card: string;
  years_of_service: number;
  work_area: string;
  special_conditions: any;
  is_retired: boolean;
}

const PersonnelPage: React.FC = () => {
  const [personnel, setPersonnel] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    code: '',
    full_name: '',
    rank: 'Thiếu úy',
    position: '',
    unit: '',
    id_card: '',
    years_of_service: 0,
    work_area: 'Đồng bằng',
    is_retired: false
  });

  const fetchPersonnel = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('personnel')
      .select('*')
      .order('code', { ascending: true });
    
    if (data) setPersonnel(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const { error } = await supabase
        .from('personnel')
        .update(formData)
        .eq('id', editingId);
      if (!error) {
        setShowModal(false);
        fetchPersonnel();
      }
    } else {
      const { error } = await supabase
        .from('personnel')
        .insert([formData]);
      if (!error) {
        setShowModal(false);
        fetchPersonnel();
      }
    }
  };

  const handleEdit = (p: Personnel) => {
    setEditingId(p.id);
    setFormData({
      code: p.code,
      full_name: p.full_name,
      rank: p.rank,
      position: p.position || '',
      unit: p.unit || '',
      id_card: p.id_card || '',
      years_of_service: p.years_of_service,
      work_area: p.work_area || 'Đồng bằng',
      is_retired: p.is_retired
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa quân nhân này?')) {
      const { error } = await supabase.from('personnel').delete().eq('id', id);
      if (!error) fetchPersonnel();
    }
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      // Process and insert data
      const personnelToInsert = data.map((item: any) => ({
        code: item['Mã'] || item['Code'],
        full_name: item['Họ tên'] || item['Name'],
        rank: item['Cấp bậc'] || item['Rank'],
        position: item['Chức vụ'] || item['Position'],
        unit: item['Đơn vị'] || item['Unit'],
        id_card: item['CCCD'] || item['ID Card'],
        years_of_service: parseInt(item['Số năm công tác'] || 0),
        work_area: item['Khu vực'] || 'Đồng bằng',
        is_retired: false
      }));

      const { error } = await supabase.from('personnel').insert(personnelToInsert);
      if (!error) fetchPersonnel();
    };
    reader.readAsBinaryString(file);
  };

  const filteredPersonnel = personnel.filter(p => 
    p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Quản lý quân nhân</h1>
          <p className="text-slate-500">Danh sách và thông tin cán bộ chiến sĩ trong đơn vị</p>
        </div>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer transition-all shadow-sm">
            <FileUp size={18} className="text-slate-600" />
            <span className="text-slate-700 font-medium text-sm">Import Excel</span>
            <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleImportExcel} />
          </label>
          <button 
            onClick={() => {
              setEditingId(null);
              setFormData({
                code: '',
                full_name: '',
                rank: 'Thiếu úy',
                position: '',
                unit: '',
                id_card: '',
                years_of_service: 0,
                work_area: 'Đồng bằng',
                is_retired: false
              });
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            <Plus size={18} />
            <span className="font-medium text-sm">Thêm quân nhân</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Tìm kiếm theo tên hoặc mã quân nhân..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Mã QN</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Họ và tên</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Cấp bậc</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Chức vụ / Đơn vị</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Khu vực</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">Đang tải dữ liệu...</td>
              </tr>
            ) : filteredPersonnel.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">Không tìm thấy quân nhân nào.</td>
              </tr>
            ) : (
              filteredPersonnel.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 font-mono text-sm text-slate-600">{p.code}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800">{p.full_name}</div>
                    <div className="text-xs text-slate-400">{p.id_card}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md uppercase">
                      {p.rank}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-600">{p.position || '-'}</div>
                    <div className="text-xs text-slate-400">{p.unit || '-'}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{p.work_area}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleEdit(p)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-800">
                {editingId ? 'Chỉnh sửa thông tin quân nhân' : 'Thêm quân nhân mới'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">&times;</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Mã quân nhân</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.code}
                    onChange={e => setFormData({...formData, code: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Họ và tên</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.full_name}
                    onChange={e => setFormData({...formData, full_name: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Cấp bậc</label>
                  <select 
                    value={formData.rank}
                    onChange={e => setFormData({...formData, rank: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {['Thiếu úy', 'Trung úy', 'Thượng úy', 'Đại úy', 'Thiếu tá', 'Trung tá', 'Thượng tá', 'Đại tá'].map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Chức vụ</label>
                  <input 
                    type="text" 
                    value={formData.position}
                    onChange={e => setFormData({...formData, position: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Đơn vị</label>
                  <input 
                    type="text" 
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Số CCCD</label>
                  <input 
                    type="text" 
                    value={formData.id_card}
                    onChange={e => setFormData({...formData, id_card: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Số năm công tác</label>
                  <input 
                    type="number" 
                    value={formData.years_of_service}
                    onChange={e => setFormData({...formData, years_of_service: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Khu vực</label>
                  <select 
                    value={formData.work_area}
                    onChange={e => setFormData({...formData, work_area: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {['Đồng bằng', 'Thành phố', 'Biên giới', 'Hải đảo', 'Vùng sâu vùng xa'].map(a => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="is_retired"
                  checked={formData.is_retired}
                  onChange={e => setFormData({...formData, is_retired: e.target.checked})}
                  className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="is_retired" className="text-sm text-slate-700 font-medium">Đã nghỉ công tác</label>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 mt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all font-medium text-slate-600"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-semibold shadow-lg shadow-blue-100"
                >
                  Lưu thông tin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonnelPage;
