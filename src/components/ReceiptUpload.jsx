import React, { useState } from 'react';
import api from '../api';
import { Upload, Plus, Trash2, CheckCircle, Loader2 } from 'lucide-react';

const ReceiptUpload = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post('/receipts/analyses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const scanned = data.data.items.map(item => ({
        item_name: item.name,
        current_quantity: item.quantity,
        unit: 'pcs' 
      }));
      setItems(scanned);
    } catch (err) {
      alert("AI Scan failed. Please try a clearer photo.");
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = field === 'current_quantity' ? parseFloat(value) : value;
    setItems(newItems);
  };

  const saveToInventory = async () => {
    try {
      await api.post('/inventories', items);
      alert("Items added to your fridge!");
      setItems([]);
      setFile(null);
    } catch (err) {
      alert("Error saving inventory.");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto bg-gray-50 min-h-screen">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <h2 className="text-2xl font-bold mb-2 text-gray-800">Scan Receipt</h2>
        <p className="text-gray-500 mb-6">Upload a photo to automatically sync your groceries.</p>
        
        <div className="flex flex-col items-center gap-4">
          <input type="file" onChange={handleFileChange} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          <button 
            onClick={handleUpload} 
            disabled={loading || !file}
            className={`inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all ${loading ? 'bg-gray-100 text-gray-400' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-100'}`}
          >
            {loading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
            {loading ? 'AI is analyzing...' : 'Start Analysis'}
          </button>
        </div>
      </div>

      {items.length > 0 && (
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
            <h3 className="font-bold text-gray-800 text-lg">Manual Verification</h3>
            <button onClick={() => setItems([...items, {item_name: '', current_quantity: 1, unit: 'pcs'}])} className="text-blue-600 flex items-center gap-1 text-sm font-bold">
              <Plus size={16}/> Add Manual
            </button>
          </div>
          <div className="p-6 space-y-4">
            {items.map((item, idx) => (
              <div key={idx} className="flex gap-4 items-center">
                <input 
                  value={item.item_name}
                  className="flex-1 p-2 border-b border-gray-200 outline-none focus:border-blue-500 bg-transparent"
                  onChange={e => updateItem(idx, 'item_name', e.target.value)}
                  placeholder="Item Name"
                />
                <input 
                  type="number" value={item.current_quantity}
                  className="w-20 p-2 border-b border-gray-200 outline-none focus:border-blue-500 bg-transparent text-center"
                  onChange={e => updateItem(idx, 'current_quantity', e.target.value)}
                />
                <select 
                   value={item.unit}
                   className="text-sm bg-gray-50 p-1 rounded"
                   onChange={e => updateItem(idx, 'unit', e.target.value)}
                >
                    <option value="pcs">pcs</option>
                    <option value="kg">kg</option>
                    <option value="ml">ml</option>
                    <option value="lbs">lbs</option>
                </select>
                <button onClick={() => setItems(items.filter((_, i) => i !== idx))} className="text-gray-300 hover:text-red-500 transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            <button 
              onClick={saveToInventory}
              className="w-full mt-6 bg-green-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-green-700 shadow-lg shadow-green-100"
            >
              <CheckCircle size={20}/> Add all to Inventory
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReceiptUpload;
