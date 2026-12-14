import React, { useState } from 'react';
import { Boxes, Save, CheckCircle2 } from 'lucide-react';
import { DIVISION_META, KIT_ITEMS_CATALOG } from '../data/kitConfig';

export default function InventoryModal({ isOpen, onClose, inventory, onUpdateStock }) {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState('school');
  const [localStock, setLocalStock] = useState(() => {
    return JSON.parse(JSON.stringify(inventory || {}));
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleStockChange = (division, itemId, field, value) => {
    setLocalStock(prev => {
      const next = { ...prev };
      if (!next[division]) next[division] = {};
      if (!next[division][itemId]) next[division][itemId] = { totalStock: 0, issued: 0, reserved: 0 };
      next[division][itemId][field] = Math.max(0, parseInt(value, 10) || 0);
      return next;
    });
    setSaveSuccess(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    Object.keys(localStock).forEach(div => {
      Object.keys(localStock[div]).forEach(itemId => {
        const item = localStock[div][itemId];
        onUpdateStock(div, itemId, item.totalStock, item.reserved);
      });
    });

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 400);
  };

  const currentItems = KIT_ITEMS_CATALOG[activeTab] || [];

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="modal-container modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            <Boxes size={20} />
            <span>Central Warehouse Inventory &amp; Stock Levels</span>
          </h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSave}>
          {/* Segmented Division Control */}
          <div style={{ display: 'flex', gap: '6px', background: '#f1f5f9', padding: '3px', borderRadius: '8px', marginBottom: '14px' }}>
            <button
              type="button"
              className={`seg-tab-btn ${activeTab === 'school' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '8px 12px' }}
              onClick={() => setActiveTab('school')}
            >
              School (5 Items)
            </button>
            <button
              type="button"
              className={`seg-tab-btn ${activeTab === 'college' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '8px 12px' }}
              onClick={() => setActiveTab('college')}
            >
              PU College (3 Items)
            </button>
            <button
              type="button"
              className={`seg-tab-btn ${activeTab === 'degree' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '8px 12px' }}
              onClick={() => setActiveTab('degree')}
            >
              Degree (2 Items)
            </button>
          </div>

          {/* Stock Table */}
          <div className="directory-table-wrapper" style={{ marginBottom: '16px' }}>
            <table className="directory-table">
              <thead>
                <tr>
                  <th style={{ width: '45%' }}>Material Item</th>
                  <th style={{ width: '15%' }}>Issued</th>
                  <th style={{ width: '20%' }}>Available Stock</th>
                  <th style={{ width: '20%' }}>Reserved Buffer</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map(item => {
                  const itemData = localStock[activeTab]?.[item.id] || { totalStock: 0, issued: 0, reserved: 0 };
                  const isLow = itemData.totalStock < 50;

                  return (
                    <tr key={item.id}>
                      <td>
                        <strong style={{ fontSize: '13px' }}>{item.name}</strong>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.description}</div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{itemData.issued || 0}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <input
                            type="number"
                            min="0"
                            value={itemData.totalStock}
                            onChange={(e) => handleStockChange(activeTab, item.id, 'totalStock', e.target.value)}
                            className="form-input"
                            style={{ width: '85px', padding: '4px 8px', fontWeight: 700, borderColor: isLow ? '#f87171' : undefined }}
                          />
                          {isLow && (
                            <span style={{ fontSize: '10px', color: '#dc2626', fontWeight: 700 }}>Low</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          value={itemData.reserved || 0}
                          onChange={(e) => handleStockChange(activeTab, item.id, 'reserved', e.target.value)}
                          className="form-input"
                          style={{ width: '85px', padding: '4px 8px' }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="modal-footer-btns">
            {saveSuccess && (
              <span style={{ color: '#16a34a', fontWeight: 700, fontSize: '13px', marginRight: 'auto', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={16} /> Inventory levels updated!
              </span>
            )}
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Save size={14} />
              <span>Save Inventory</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
