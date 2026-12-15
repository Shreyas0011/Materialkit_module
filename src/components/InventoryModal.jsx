import React, { useState, useEffect } from 'react';
import { Boxes, Save, CheckCircle2 } from 'lucide-react';
import { KIT_ITEMS_CATALOG } from '../data/kitConfig';

export default function InventoryModal({
  isOpen,
  onClose,
  inventory,
  catalog,
  canEditDetails = false,
  initialTab = 'school',
  onUpdateStock,
  onSaveInventoryDetails
}) {
  const [activeTab, setActiveTab] = useState(initialTab || 'school');
  const [localStock, setLocalStock] = useState(() => JSON.parse(JSON.stringify(inventory || {})));
  const [localCatalog, setLocalCatalog] = useState(() =>
    JSON.parse(JSON.stringify(catalog || KIT_ITEMS_CATALOG))
  );
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab || 'school');
      setLocalStock(JSON.parse(JSON.stringify(inventory || {})));
      setLocalCatalog(JSON.parse(JSON.stringify(catalog || KIT_ITEMS_CATALOG)));
      setSaveSuccess(false);
    }
  }, [isOpen, inventory, catalog, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleStockChange = (division, itemId, field, value) => {
    setLocalStock(prev => {
      const next = { ...prev };
      next[division] = { ...(next[division] || {}) };
      next[division][itemId] = {
        ...(next[division][itemId] || { totalStock: 0, issued: 0, reserved: 0 }),
        [field]: Math.max(0, parseInt(value, 10) || 0)
      };
      return next;
    });
    setSaveSuccess(false);
  };

  const handleDetailChange = (division, itemId, field, value) => {
    setLocalCatalog(prev => {
      const next = { ...prev };
      next[division] = (next[division] || []).map(item =>
        item.id === itemId ? { ...item, [field]: value } : item
      );
      return next;
    });
    setSaveSuccess(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (canEditDetails && onSaveInventoryDetails) {
      onSaveInventoryDetails(localCatalog, localStock);
    } else if (onUpdateStock) {
      const changedEntries = [];
      Object.keys(localStock).forEach(div => {
        Object.keys(localStock[div]).forEach(itemId => {
          const nextItem = localStock[div][itemId];
          const prevItem = inventory?.[div]?.[itemId] || { totalStock: 0, reserved: 0 };
          if (
            Number(nextItem.totalStock) !== Number(prevItem.totalStock) ||
            Number(nextItem.reserved) !== Number(prevItem.reserved)
          ) {
            changedEntries.push({ div, itemId, totalStock: nextItem.totalStock, reserved: nextItem.reserved });
          }
        });
      });

      changedEntries.forEach(({ div, itemId, totalStock, reserved }) => {
        onUpdateStock(div, itemId, totalStock, reserved);
      });
    }

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 350);
  };

  const currentItems = localCatalog[activeTab] || [];

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div
        className={`modal-container ${canEditDetails ? 'modal-xl' : 'modal-lg'}`}
        role="dialog"
        aria-modal="true"
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">
            <Boxes size={20} />
            <span>
              {canEditDetails
                ? 'Manage Central Inventory & Item Details'
                : 'Central Warehouse Inventory & Stock Levels'}
            </span>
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
              School ({(localCatalog.school || []).length} Items)
            </button>
            <button
              type="button"
              className={`seg-tab-btn ${activeTab === 'college' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '8px 12px' }}
              onClick={() => setActiveTab('college')}
            >
              PU College ({(localCatalog.college || []).length} Items)
            </button>
            <button
              type="button"
              className={`seg-tab-btn ${activeTab === 'degree' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '8px 12px' }}
              onClick={() => setActiveTab('degree')}
            >
              Degree ({(localCatalog.degree || []).length} Items)
            </button>
          </div>

          {/* Stock & Details Table */}
          <div className="directory-table-wrapper" style={{ marginBottom: '16px' }}>
            <table className="directory-table">
              <thead>
                <tr>
                  <th style={{ width: canEditDetails ? '38%' : '45%' }}>Material Item</th>
                  {canEditDetails && <th style={{ width: '20%' }}>Category &amp; Unit</th>}
                  <th style={{ width: '10%' }}>Issued</th>
                  <th style={{ width: '16%' }}>Available</th>
                  <th style={{ width: '16%' }}>Reserved</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map(item => {
                  const itemData = localStock[activeTab]?.[item.id] || { totalStock: 0, issued: 0, reserved: 0 };
                  const isLow = itemData.totalStock < 50;

                  return (
                    <tr key={item.id}>
                      <td>
                        {canEditDetails ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <input
                              type="text"
                              value={item.name || ''}
                              onChange={(e) => handleDetailChange(activeTab, item.id, 'name', e.target.value)}
                              className="form-input"
                              placeholder="Item name"
                              style={{ padding: '4px 8px', fontSize: '12.5px', fontWeight: 700 }}
                              required
                            />
                            <textarea
                              rows={2}
                              value={item.description || ''}
                              onChange={(e) => handleDetailChange(activeTab, item.id, 'description', e.target.value)}
                              className="form-textarea"
                              placeholder="Item description"
                              style={{ padding: '5px 8px', fontSize: '11.5px', color: 'var(--text-secondary)', resize: 'vertical', lineHeight: 1.35 }}
                            />
                          </div>
                        ) : (
                          <>
                            <strong style={{ fontSize: '13px' }}>{item.name}</strong>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.description}</div>
                          </>
                        )}
                      </td>
                      {canEditDetails && (
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <input
                              type="text"
                              value={item.category || ''}
                              onChange={(e) => handleDetailChange(activeTab, item.id, 'category', e.target.value)}
                              className="form-input"
                              placeholder="Category"
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                            />
                            <input
                              type="text"
                              value={item.unit || ''}
                              onChange={(e) => handleDetailChange(activeTab, item.id, 'unit', e.target.value)}
                              className="form-input"
                              placeholder="Unit"
                              style={{ padding: '4px 8px', fontSize: '11.5px' }}
                            />
                          </div>
                        </td>
                      )}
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
                <CheckCircle2 size={16} /> Inventory updated!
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
