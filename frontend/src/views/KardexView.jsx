import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { formatCurrency, formatNumber, formatDate } from '../lib/formatters';
import { BookOpen, RefreshCw, AlertCircle, FileSpreadsheet, FileText } from 'lucide-react';
import BranchSelector from '../components/BranchSelector';
import ExportButtons from '../components/ExportButtons';
import StatusBadge from '../components/StatusBadge';

export const KardexView = () => {
  // Estado de filtros
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  
  // Catálogos
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  
  // Datos de Kardex
  const [kardexEntries, setKardexEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Cargar catálogos iniciales
  useEffect(() => {
    Promise.all([api.inventory.list(), api.branches.list()])
      .then(([prodData, branchData]) => {
        setProducts(prodData);
        const activeBranches = branchData.filter(b => b.activo);
        setBranches(activeBranches);
        if (activeBranches.length > 0) {
          setSelectedBranchId(activeBranches[0].id);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const fetchKardex = () => {
    if (!selectedBranchId || !selectedProductId) return;
    
    setLoading(true);
    setError('');
    api.kardex.list(selectedProductId, selectedBranchId)
      .then(data => {
        setKardexEntries(data);
      })
      .catch(err => {
        console.error(err);
        setError('Error al obtener los registros del Kardex.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchKardex();
  }, [selectedBranchId, selectedProductId]);

  const selectedProduct = products.find(p => p.id === parseInt(selectedProductId));
  const selectedBranch = branches.find(b => b.id === parseInt(selectedBranchId));

  // Encabezados para la exportación a Excel
  const excelHeaders = {
    creado_en: 'Fecha/Hora',
    tipo_movimiento: 'Operación',
    cantidad_entrada: 'Entrada Cant',
    costo_entrada: 'Entrada Costo',
    cantidad_salida: 'Salida Cant',
    costo_salida: 'Salida Costo',
    cantidad_saldo: 'Saldo Cant',
    costo_unitario_saldo: 'Saldo CPP',
    costo_total_saldo: 'Saldo Valorado'
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white font-sans">Kardex Valorado</h1>
          <p className="text-xs text-slate-500 dark:text-dark-400 mt-1 font-sans">
            Hoja de control de flujos de stock valorados mediante Costo Promedio Ponderado (CPP)
          </p>
        </div>
        
        {/* Exportadores integrados */}
        {selectedBranchId && selectedProductId && kardexEntries.length > 0 && (
          <ExportButtons 
            excelData={kardexEntries}
            excelHeaders={excelHeaders}
            excelFilename={`Kardex_${selectedBranch?.codigo || 'Suc'}_${selectedProduct?.codigo_barras || 'SKU'}`}
            pdfDownloadUrl={api.kardex.downloadPdfUrl(selectedProductId, selectedBranchId)}
            pdfFilename={`Kardex_${selectedBranch?.codigo || 'Suc'}_${selectedProduct?.codigo_barras || 'SKU'}.pdf`}
          />
        )}
      </div>

      {/* Panel de Filtros */}
      <div className="glass rounded-2xl p-5 border border-slate-200 dark:border-dark-800 flex flex-wrap gap-4 items-center">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-dark-400">Sucursal (Almacén)</label>
          <BranchSelector 
            selectedBranchId={selectedBranchId} 
            onChange={setSelectedBranchId} 
            showAllOption={false} 
          />
        </div>

        <div className="flex flex-col gap-1.5 min-w-[240px]">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-dark-400">Seleccionar Producto</label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="rounded-xl bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-dark-800 py-1.5 px-3 text-xs font-medium text-slate-800 dark:text-white outline-none focus:border-indigo-500 transition-all cursor-pointer"
          >
            <option value="">-- Seleccionar un Producto --</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.nombre} (SKU: {p.codigo_barras})</option>
            ))}
          </select>
        </div>

        {selectedBranchId && selectedProductId && (
          <button
            onClick={fetchKardex}
            disabled={loading}
            className="mt-5 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-dark-800 dark:hover:bg-dark-700 text-slate-600 dark:text-dark-300 transition-colors"
            title="Recargar datos"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabla Kardex */}
      {!selectedProductId ? (
        <div className="glass rounded-2xl p-16 text-center text-slate-500 dark:text-dark-400 border border-dashed border-slate-300 dark:border-dark-800">
          <BookOpen className="w-10 h-10 mx-auto text-slate-350 dark:text-dark-600 mb-3" />
          <p className="text-sm font-semibold">Selecciona un producto y una sucursal para auditar el Kardex.</p>
        </div>
      ) : loading && kardexEntries.length === 0 ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-600 dark:border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="glass rounded-2xl border border-slate-200/80 dark:border-dark-700/60 shadow-sm overflow-hidden transition-all duration-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-900/30">
                  <th className="py-4 px-5 text-[10px] font-bold text-slate-500 dark:text-dark-400 uppercase tracking-wider">Fecha/Hora</th>
                  <th className="py-4 px-5 text-[10px] font-bold text-slate-500 dark:text-dark-400 uppercase tracking-wider">Operación</th>
                  <th className="py-4 px-4 text-[10px] font-bold text-teal-600 dark:text-teal-400 text-right uppercase tracking-wider bg-teal-500/5">Entrada Cant</th>
                  <th className="py-4 px-4 text-[10px] font-bold text-teal-600 dark:text-teal-400 text-right uppercase tracking-wider bg-teal-500/5">Entrada Costo</th>
                  <th className="py-4 px-4 text-[10px] font-bold text-rose-600 dark:text-rose-400 text-right uppercase tracking-wider bg-rose-500/5">Salida Cant</th>
                  <th className="py-4 px-4 text-[10px] font-bold text-rose-600 dark:text-rose-400 text-right uppercase tracking-wider bg-rose-500/5">Salida Costo</th>
                  <th className="py-4 px-4 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 text-right uppercase tracking-wider bg-indigo-500/5">Saldo Cant</th>
                  <th className="py-4 px-4 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 text-right uppercase tracking-wider bg-indigo-500/5">Saldo CPP</th>
                  <th className="py-4 px-5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 text-right uppercase tracking-wider bg-indigo-500/5">Saldo Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-dark-800 text-sm">
                {kardexEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-100/40 dark:hover:bg-dark-900/10 transition-colors">
                    <td className="py-3 px-5 text-xs text-slate-500 dark:text-dark-400 whitespace-nowrap">
                      {formatDate(entry.creado_en)}
                    </td>
                    <td className="py-3 px-5 whitespace-nowrap">
                      <StatusBadge type={entry.tipo_movimiento} />
                    </td>
                    
                    {/* ENTRADAS */}
                    <td className="py-3 px-4 text-right font-medium text-teal-600 dark:text-teal-400 bg-teal-500/5 whitespace-nowrap">
                      {entry.cantidad_entrada > 0 ? formatNumber(entry.cantidad_entrada) : '-'}
                    </td>
                    <td className="py-3 px-4 text-right text-teal-600 dark:text-teal-400 bg-teal-500/5 whitespace-nowrap">
                      {entry.cantidad_entrada > 0 ? formatCurrency(entry.costo_entrada) : '-'}
                    </td>

                    {/* SALIDAS */}
                    <td className="py-3 px-4 text-right font-medium text-rose-600 dark:text-rose-400 bg-rose-500/5 whitespace-nowrap">
                      {entry.cantidad_salida > 0 ? formatNumber(entry.cantidad_salida) : '-'}
                    </td>
                    <td className="py-3 px-4 text-right text-rose-600 dark:text-rose-400 bg-rose-500/5 whitespace-nowrap">
                      {entry.cantidad_salida > 0 ? formatCurrency(entry.costo_salida) : '-'}
                    </td>

                    {/* SALDOS */}
                    <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white bg-indigo-500/5 whitespace-nowrap">
                      {formatNumber(entry.cantidad_saldo)}
                    </td>
                    <td className="py-3 px-4 text-right text-indigo-600 dark:text-indigo-400 bg-indigo-500/5 font-medium whitespace-nowrap">
                      {/* Costo promedio con mayor precisión */}
                      C$ {formatNumber(entry.costo_unitario_saldo, 4)}
                    </td>
                    <td className="py-3 px-5 text-right font-bold text-slate-900 dark:text-white bg-indigo-500/5 whitespace-nowrap">
                      {formatCurrency(entry.costo_total_saldo)}
                    </td>
                  </tr>
                ))}

                {!loading && kardexEntries.length === 0 && (
                  <tr>
                    <td colSpan="9" className="text-center py-16 text-slate-500 dark:text-dark-400">
                      No se registran transacciones en el Kardex para el producto seleccionado en esta sucursal.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default KardexView;
