
import React from 'react';
import { PlusIcon, FolderIcon, SparklesIcon } from './icons';

interface HomeScreenProps {
    onCreateSheet: () => void;
    onViewSheets: () => void;
    onCreateTestSheet: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onCreateSheet, onViewSheets, onCreateTestSheet }) => {
    return (
        <div className="flex flex-col h-screen p-4 bg-gray-50">
            <header className="text-center pt-16 pb-12">
                <h1 className="text-4xl font-bold text-blue-900">Gestor de Pedidos</h1>
                <h2 className="text-2xl font-semibold text-blue-700">Marenostrum</h2>
                <p className="text-sm text-gray-500 mt-2">Versión de muestra V1.0</p>
            </header>
            <div className="flex-grow flex flex-col items-center justify-center space-y-6">
                <button
                    onClick={onCreateSheet}
                    className="w-full max-w-sm flex items-center justify-center bg-blue-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-transform transform hover:scale-105"
                >
                    <PlusIcon />
                    <span className="ml-3 text-lg">Crear Hoja de Pedido</span>
                </button>
                <button
                    onClick={onViewSheets}
                    className="w-full max-w-sm flex items-center justify-center bg-gray-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 transition-transform transform hover:scale-105"
                >
                    <FolderIcon />
                    <span className="ml-3 text-lg">Ver Hojas de Pedido</span>
                </button>
                <button
                    onClick={onCreateTestSheet}
                    className="w-full max-w-sm flex items-center justify-center bg-purple-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-transform transform hover:scale-105"
                >
                    <SparklesIcon />
                    <span className="ml-3 text-lg">Generar Pedidos de Prueba</span>
                </button>
            </div>
            <footer className="text-center text-gray-400 py-4">
                <p>&copy; {new Date().getFullYear()} Marenostrum</p>
            </footer>
        </div>
    );
};
