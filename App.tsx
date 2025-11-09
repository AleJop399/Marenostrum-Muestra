
import React, { useState, useEffect, useCallback } from 'react';
import type { Client, Product, OrderSheet, Order, OrderItem } from './types';
import { HomeScreen } from './components/HomeScreen';
import { OrderSheetScreen } from './components/OrderSheetScreen';
import { PrintViewScreen } from './components/PrintViewScreen';
import { OrderSheetListScreen } from './components/OrderSheetListScreen';
import * as api from './api';

type Screen = 'home' | 'list' | 'sheet' | 'print';

const App: React.FC = () => {
    const [clients, setClients] = useState<Client[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [orderSheets, setOrderSheets] = useState<OrderSheet[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    const [currentScreen, setCurrentScreen] = useState<Screen>('home');
    const [activeSheetId, setActiveSheetId] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            const data = await api.fetchInitialData();
            setClients(data.clients);
            setProducts(data.products);
            setOrderSheets(data.orderSheets);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        // Poll for new data every 5 seconds to simulate real-time updates
        const intervalId = setInterval(fetchData, 5000);
        return () => clearInterval(intervalId);
    }, [fetchData]);

    const handleCreateSheet = async () => {
        const newSheet = await api.createOrderSheet();
        if (newSheet) {
            setOrderSheets(prev => [...prev, newSheet]);
            setActiveSheetId(newSheet.id);
            setCurrentScreen('sheet');
        }
    };
    
    const handleCreateTestSheet = async () => {
       const newSheet = await api.createTestOrderSheet(clients, products);
       if (newSheet) {
            setOrderSheets(prev => [...prev, newSheet]);
            setActiveSheetId(newSheet.id);
            setCurrentScreen('sheet');
       }
    };

    const handleSaveSheet = async (updatedSheet: OrderSheet) => {
        const savedSheet = await api.updateOrderSheet(updatedSheet);
        if (savedSheet) {
            setOrderSheets(sheets => sheets.map(s => s.id === savedSheet.id ? savedSheet : s));
        }
    };

    const handleDeleteSheet = async (id: string) => {
        const success = await api.deleteOrderSheet(id);
        if (success) {
            setOrderSheets(sheets => sheets.filter(s => s.id !== id));
            handleGoHome();
        }
    };

    const handleSelectSheet = (id: string) => {
        setActiveSheetId(id);
        setCurrentScreen('sheet');
    };

    const handleViewSheets = () => {
        setCurrentScreen('list');
    };

    const handleShowPrintView = (id: string) => {
        setActiveSheetId(id);
        setCurrentScreen('print');
    };
    
    const handleGoHome = () => {
        setActiveSheetId(null);
        setCurrentScreen('home');
    };

    const activeSheet = orderSheets.find(s => s.id === activeSheetId) || null;

    const renderScreen = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center h-screen">
                    <p className="text-lg font-semibold text-gray-700">Cargando datos...</p>
                </div>
            )
        }
        switch (currentScreen) {
            case 'sheet':
                return activeSheet ? (
                    <OrderSheetScreen
                        key={activeSheet.id}
                        sheet={activeSheet}
                        clients={clients}
                        products={products}
                        onSave={handleSaveSheet}
                        onDelete={handleDeleteSheet}
                        onSendToPrint={handleShowPrintView}
                        onBack={handleViewSheets}
                    />
                ) : null;
            case 'print':
                return activeSheet ? (
                    <PrintViewScreen
                        sheet={activeSheet}
                        onBack={() => setCurrentScreen('sheet')}
                    />
                ) : null;
            case 'list':
                 return <OrderSheetListScreen 
                    orderSheets={orderSheets}
                    onSelectSheet={handleSelectSheet}
                    onBack={handleGoHome}
                 />;
            case 'home':
            default:
                return <HomeScreen onCreateSheet={handleCreateSheet} onViewSheets={handleViewSheets} onCreateTestSheet={handleCreateTestSheet} />;
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <main className="max-w-lg mx-auto bg-white min-h-screen shadow-2xl">
                {renderScreen()}
            </main>
        </div>
    );
};

export default App;
