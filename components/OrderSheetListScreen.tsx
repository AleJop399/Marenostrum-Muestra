
import React from 'react';
import type { OrderSheet } from '../types';
import { ArrowLeftIcon } from './icons';

interface OrderSheetListScreenProps {
    orderSheets: OrderSheet[];
    onSelectSheet: (id: string) => void;
    onBack: () => void;
}

export const OrderSheetListScreen: React.FC<OrderSheetListScreenProps> = ({ orderSheets, onSelectSheet, onBack }) => {
    const openSheets = orderSheets.filter(s => s.status === 'abierta').sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const closedSheets = orderSheets.filter(s => s.status === 'cerrada').sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const SheetList = ({ title, sheets }: { title: string, sheets: OrderSheet[] }) => (
        <div className="mb-8">
            <h2 className="text-xl font-bold text-blue-800 border-b-2 border-blue-200 pb-2 mb-4">{title}</h2>
            {sheets.length > 0 ? (
                <ul className="space-y-3">
                    {sheets.map(sheet => (
                        <li key={sheet.id}>
                            <button
                                onClick={() => onSelectSheet(sheet.id)}
                                className="w-full text-left p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow duration-200 border border-gray-200 hover:border-blue-500"
                            >
                                <p className="font-semibold text-gray-800">{sheet.name}</p>
                                <p className="text-sm text-gray-500">
                                    Creada: {new Date(sheet.createdAt).toLocaleString('es-ES')}
                                </p>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-500 italic">No hay hojas en esta categoría.</p>
            )}
        </div>
    );

    return (
        <div className="p-4 min-h-screen bg-gray-50">
            <header className="flex items-center mb-6 sticky top-0 bg-gray-50 py-3 -mx-4 px-4 border-b z-10">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 mr-4">
                    <ArrowLeftIcon />
                </button>
                <h1 className="text-2xl font-bold text-blue-900">Hojas de Pedido</h1>
            </header>
            <SheetList title="Abiertas" sheets={openSheets} />
            <SheetList title="Cerradas" sheets={closedSheets} />
        </div>
    );
};
