import React, { useMemo } from 'react';
import type { OrderSheet } from '../types';
import { ArrowLeftIcon } from './icons';

interface PrintViewScreenProps {
    sheet: OrderSheet;
    onBack: () => void;
}

export const PrintViewScreen: React.FC<PrintViewScreenProps> = ({ sheet, onBack }) => {
    const priorityOrder = { 'high': 1, 'truck': 2, 'none': 3 };
    
    // Sort orders by priority, then alphabetically by client name
    const sortedOrders = [...sheet.orders].sort((a, b) => {
        const priorityA = priorityOrder[a.priority || 'none'];
        const priorityB = priorityOrder[b.priority || 'none'];
        if (priorityA !== priorityB) {
            return priorityA - priorityB;
        }
        return a.clientName.localeCompare(b.clientName);
    });

    const stats = useMemo(() => {
        const totals = {
            orders: sheet.orders.length,
            items: 0,
            kilos: 0,
            cajas: 0,
        };

        for (const order of sheet.orders) {
            totals.items += order.items.length;
            for (const item of order.items) {
                if (item.unit === 'kilos') {
                    totals.kilos += Number(item.quantity) || 0;
                } else {
                    totals.cajas += Number(item.quantity) || 0;
                }
            }
        }
        return totals;
    }, [sheet.orders]);

    return (
        <div className="fixed inset-0 z-50 bg-gray-200 p-4 overflow-y-auto print-container">
            <header className="no-print flex justify-between items-center mb-6 p-2 bg-white rounded-md shadow-sm max-w-[21cm] mx-auto">
                <div>
                    <button onClick={onBack} className="flex items-center px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">
                        <ArrowLeftIcon />
                        <span className="ml-2">Volver</span>
                    </button>
                </div>
                <div>
                    <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">
                        Imprimir o Guardar PDF
                    </button>
                </div>
            </header>

            <div className="sheet-a4-preview">
                <div className="bg-yellow-300 p-1 mb-2 rounded-md">
                    <h1 className="text-xl font-bold text-center text-black">{sheet.name}</h1>
                </div>
                
                <div className="text-center mb-4 text-xs font-semibold text-gray-800">
                    <span>Total Pedidos: <span className="font-bold">{stats.orders}</span></span>
                    <span className="mx-2">|</span>
                    <span>Total Kilos: <span className="font-bold">{stats.kilos.toLocaleString('es-ES')}kg</span></span>
                    <span className="mx-2">|</span>
                    <span>Total Cajas: <span className="font-bold">{stats.cajas}</span></span>
                </div>

                {/* Grid container for customer orders */}
                <div className="print-grid">
                    {sortedOrders.map(order => (
                        <div key={order.id} className="break-inside-avoid">
                            {/* Customer Name Header */}
                            <h2 className={`font-bold p-1 rounded-md text-sm ${
                                order.priority === 'high' ? 'bg-red-500 text-white' :
                                order.priority === 'truck' ? 'bg-blue-500 text-white' :
                                'bg-yellow-300 text-black'
                            }`}>
                                {order.clientName}
                            </h2>

                            {/* Items container */}
                            <div className="mt-1 pl-1">
                                {order.items.map(item => (
                                    <div key={item.id} className="text-xs text-black">
                                        <p>
                                            - {item.quantity}{item.unit === 'kilos' ? 'kg' : 'cj'}{' '}
                                            <span className="font-semibold">{item.productName}</span> {item.caliber && `(${item.caliber})`}
                                        </p>
                                        {item.comment && (
                                            <p className="pl-3 text-gray-700 italic" style={{ fontSize: '0.65rem' }}>
                                                "{item.comment}"
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};