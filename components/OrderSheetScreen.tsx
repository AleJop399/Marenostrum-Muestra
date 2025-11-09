import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { OrderSheet, Client, Product, Order, OrderItem } from '../types';
import { TrashIcon, SendIcon, PencilIcon, SearchIcon, CheckCircleIcon, ArrowLeftIcon, PlusIcon } from './icons';

interface SelectorProps<T extends { id: string; name: string }> {
    items: T[];
    selectedItem: T | null;
    onSelect: (item: T | null) => void;
    placeholder: string;
}

const AutocompleteSelector = <T extends { id: string; name: string }>(
    { items, selectedItem, onSelect, placeholder }: SelectorProps<T>
) => {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const filteredItems = query === ''
        ? items
        : items.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));

    const handleSelect = (item: T) => {
        onSelect(item);
        setQuery(item.name);
        setIsOpen(false);
    };
    
    const handleClear = () => {
        setQuery('');
        onSelect(null);
    };

    useEffect(() => {
        setQuery(selectedItem?.name || '');
    }, [selectedItem]);

    return (
        <div className="relative w-full">
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <SearchIcon />
                </span>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        if(e.target.value === '') onSelect(null);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                    placeholder={placeholder}
                    className="w-full pl-10 pr-10 py-3 bg-gray-100 border border-gray-200 text-black rounded-lg focus:border-blue-500 focus:bg-white transition duration-200 focus:outline-none"
                />
                 {query && (
                    <button
                        type="button"
                        onClick={handleClear}
                        className="absolute inset-y-0 right-0 flex items-center pr-3"
                        aria-label="Clear"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>
            {isOpen && (
                <ul className="absolute z-40 w-full bg-white border border-gray-200 rounded-md mt-1 max-h-60 overflow-y-auto shadow-lg">
                    {filteredItems.length > 0 ? filteredItems.map(item => (
                        <li
                            key={item.id}
                            onMouseDown={() => handleSelect(item)}
                            className="px-4 py-2 text-gray-800 hover:bg-blue-100 cursor-pointer"
                        >
                            {item.name}
                        </li>
                    )) : <li className="px-4 py-2 text-gray-500">No se encontraron resultados</li>}
                </ul>
            )}
        </div>
    );
};


interface OrderSheetScreenProps {
    sheet: OrderSheet;
    clients: Client[];
    products: Product[];
    onSave: (sheet: OrderSheet) => void;
    onDelete: (id: string) => void;
    onSendToPrint: (id: string) => void;
    onBack: () => void;
}

export const OrderSheetScreen: React.FC<OrderSheetScreenProps> = ({ sheet, clients, products, onSave, onDelete, onSendToPrint, onBack }) => {
    const [localSheet, setLocalSheet] = useState<OrderSheet>(sheet);
    
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState<number | ''>('');
    const [unit, setUnit] = useState<'kilos' | 'cajas'>('kilos');
    const [caliber, setCaliber] = useState('');
    const [comment, setComment] = useState('');
    
    const [editingItem, setEditingItem] = useState<{ orderId: string; item: OrderItem } | null>(null);

    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteCountdown, setDeleteCountdown] = useState(5);
    const [showSuccess, setShowSuccess] = useState(false);
    
    const [isDirty, setIsDirty] = useState(false);
    const [showSaveSuccessNotification, setShowSaveSuccessNotification] = useState(false);

    const [newOrderPriority, setNewOrderPriority] = useState<Order['priority']>('none');
    
    useEffect(() => {
        // When the parent's version of the sheet changes (e.g., due to polling),
        // update the local state, but only if there are no pending local changes.
        if (!isDirty) {
            setLocalSheet(sheet);
        }
    }, [sheet, isDirty]);

    const stats = useMemo(() => {
        const totals = {
            orders: localSheet.orders.length,
            items: 0,
            kilos: 0,
            cajas: 0,
        };

        for (const order of localSheet.orders) {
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
    }, [localSheet.orders]);

    useEffect(() => {
        if (selectedClient) {
            const existingOrder = localSheet.orders.find(o => o.clientId === selectedClient.id);
            if (existingOrder) {
                setNewOrderPriority(existingOrder.priority);
            } else {
                setNewOrderPriority('none');
            }
        } else {
            setNewOrderPriority('none');
        }
    }, [selectedClient, localSheet.orders]);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        if (isDeleting && deleteCountdown > 0) {
            timer = setTimeout(() => setDeleteCountdown(prev => prev - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [isDeleting, deleteCountdown]);

    const resetForm = useCallback(() => {
        setSelectedProduct(null);
        setQuantity('');
        setUnit('kilos');
        setCaliber('');
        setComment('');
        setEditingItem(null);
    }, []);

    const updateLocalSheet = useCallback((updater: React.SetStateAction<OrderSheet>) => {
        setLocalSheet(updater);
        setIsDirty(true);
        if (showSaveSuccessNotification) {
            setShowSaveSuccessNotification(false);
        }
    }, [showSaveSuccessNotification]);

    const handleSetFormPriority = (priorityType: 'high' | 'truck') => {
        // FIX: Explicitly type `newPriorityValue` to prevent TypeScript from widening the type to `string`,
        // which was causing the type error on line 261.
        const newPriorityValue: Order['priority'] = newOrderPriority === priorityType ? 'none' : priorityType;
        setNewOrderPriority(newPriorityValue);

        if (selectedClient) {
            const existingOrderIndex = localSheet.orders.findIndex(o => o.clientId === selectedClient.id);
            if (existingOrderIndex > -1) {
                updateLocalSheet(prev => {
                    const updatedOrders = [...prev.orders];
                    updatedOrders[existingOrderIndex] = { ...updatedOrders[existingOrderIndex], priority: newPriorityValue };
                    return { ...prev, orders: updatedOrders };
                });
            }
        }
    };
    
    const handleSaveItem = () => {
        if (!selectedClient || !selectedProduct || !quantity) {
            alert("Por favor, seleccione cliente, producto y cantidad.");
            return;
        }

        if (editingItem) {
            const updatedOrders = localSheet.orders.map(order => {
                if (order.id === editingItem.orderId) {
                    const updatedItems = order.items.map(item =>
                        item.id === editingItem.item.id
                            ? {
                                ...item,
                                productId: selectedProduct.id,
                                productName: selectedProduct.name,
                                quantity: Number(quantity),
                                unit,
                                caliber,
                                comment,
                            }
                            : item
                    );
                    return { ...order, items: updatedItems };
                }
                return order;
            });
            updateLocalSheet(prev => ({ ...prev, orders: updatedOrders }));

        } else {
            const newOrderItem: OrderItem = {
                id: `item-${Date.now()}`,
                productId: selectedProduct.id,
                productName: selectedProduct.name,
                quantity: Number(quantity),
                unit,
                caliber,
                comment,
                timestamp: new Date().toISOString()
            };
    
            const existingOrderIndex = localSheet.orders.findIndex(o => o.clientId === selectedClient.id);
            let updatedOrders: Order[];
    
            if (existingOrderIndex > -1) {
                updatedOrders = localSheet.orders.map((order, index) => {
                    if (index === existingOrderIndex) {
                        return { ...order, items: [...order.items, newOrderItem] };
                    }
                    return order;
                });
            } else {
                const newOrder: Order = {
                    id: `order-${Date.now()}`,
                    clientId: selectedClient.id,
                    clientName: selectedClient.name,
                    items: [newOrderItem],
                    timestamp: new Date().toISOString(),
                    priority: newOrderPriority,
                };
                updatedOrders = [...localSheet.orders, newOrder];
            }
            updateLocalSheet(prev => ({ ...prev, orders: updatedOrders }));
        }

        resetForm();
    };
    
    const handleRecordOrder = () => {
        if (selectedProduct && quantity) { // If there's pending data, add it first
            handleSaveItem();
        }
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    }
    
    const handleSaveSheet = () => {
        onSave(localSheet);
        setIsDirty(false);
        setShowSaveSuccessNotification(true);
        setTimeout(() => setShowSaveSuccessNotification(false), 2000);
    }

    const handleDeleteOrder = (orderId: string) => {
        updateLocalSheet(prev => ({
            ...prev,
            orders: prev.orders.filter(order => order.id !== orderId)
        }));
    };
    
    const handleTogglePriority = (orderId: string, priorityType: 'high' | 'truck') => {
        updateLocalSheet(prev => {
            const updatedOrders = prev.orders.map(order => {
                if (order.id === orderId) {
                    const newPriority: Order['priority'] = order.priority === priorityType ? 'none' : priorityType;
                    return { ...order, priority: newPriority };
                }
                return order;
            });
            return { ...prev, orders: updatedOrders };
        });
    };

    const handleDeleteWithConfirm = () => {
        if (!isDeleting) {
            setIsDeleting(true);
            setDeleteCountdown(5);
        } else if (deleteCountdown === 0) {
            onDelete(sheet.id);
        }
    };
    
    const handleEditItem = (order: Order, item: OrderItem) => {
        const client = clients.find(c => c.id === order.clientId);
        const product = products.find(p => p.id === item.productId);

        setSelectedClient(client || null);
        setSelectedProduct(product || null);
        setQuantity(item.quantity);
        setUnit(item.unit);
        setCaliber(item.caliber);
        setComment(item.comment);

        setEditingItem({ orderId: order.id, item });

        const formElement = document.getElementById('order-form-section');
        formElement?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleAddMoreToOrder = (order: Order) => {
        const client = clients.find(c => c.id === order.clientId);
        if (client) {
            setSelectedClient(client);
            resetForm(); // Clear any partial item entry
            const formElement = document.getElementById('order-form-section');
            formElement?.scrollIntoView({ behavior: 'smooth' });
        }
    };
    
    const handleCancelEdit = () => {
        resetForm();
    };

    const isSendDisabled = isDirty || localSheet.orders.length === 0;
    
    const handleSendClick = () => {
        if (isDirty) {
            alert("Debes guardar los cambios para poder enviar la hoja.");
            return;
        }
        if (localSheet.orders.length === 0) {
            alert("No puedes enviar una hoja de pedido vacía.");
            return;
        }
        onSendToPrint(sheet.id);
    };

    return (
        <div className="flex flex-col h-screen">
            <header className="sticky top-0 bg-white shadow-md z-20 p-4 flex items-center justify-between">
                 <div className="flex items-center min-w-0">
                    <button onClick={onBack} className="p-2 rounded-full hover:bg-blue-100 text-blue-600 mr-2 flex-shrink-0">
                        <ArrowLeftIcon />
                    </button>
                    <h1 className="text-xl font-bold text-blue-900 truncate">{localSheet.name}</h1>
                </div>
                <div className="flex items-center space-x-2 bg-blue-100 text-blue-800 font-semibold px-3 py-1.5 rounded-full text-xs ml-4 flex-shrink-0">
                    <div className="flex items-baseline" title="Total de Pedidos">
                        <span className="font-bold text-base mr-1">{stats.orders}</span>
                        <span>Ped.</span>
                    </div>
                    <div className="border-l border-blue-300 h-4"></div>
                    <div className="flex items-baseline" title="Total de Productos">
                        <span className="font-bold text-base mr-1">{stats.items}</span>
                        <span>Prod.</span>
                    </div>
                    <div className="border-l border-blue-300 h-4"></div>
                    <div className="flex items-baseline" title={`Total de Kilos: ${stats.kilos.toLocaleString('es-ES')}`}>
                        <span className="font-bold text-base mr-1">{stats.kilos.toLocaleString('es-ES')}</span>
                        <span>kg</span>
                    </div>
                    <div className="border-l border-blue-300 h-4"></div>
                    <div className="flex items-baseline" title={`Total de Cajas: ${stats.cajas}`}>
                        <span className="font-bold text-base mr-1">{stats.cajas}</span>
                        <span>cj</span>
                    </div>
                </div>
            </header>

            <div className="flex-grow p-4 overflow-y-auto pb-32 space-y-6 bg-gray-50">
                {/* Form Section */}
                <div id="order-form-section" className="p-6 bg-white rounded-xl shadow-md space-y-4">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">{editingItem ? 'Editar Producto' : 'Añadir Pedido'}</h2>
                    
                    <div className={editingItem ? 'opacity-50 pointer-events-none' : ''}>
                      <AutocompleteSelector items={clients} selectedItem={selectedClient} onSelect={setSelectedClient} placeholder="Buscar cliente..." />
                    </div>
                    
                    {selectedClient && (
                         <>
                            <div className="flex items-center space-x-3 pt-2">
                                <span className="text-sm font-semibold text-gray-600">Prioridad:</span>
                                <button
                                    type="button"
                                    onClick={() => handleSetFormPriority('high')}
                                    className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${
                                        newOrderPriority === 'high' 
                                        ? 'bg-red-500 text-white' 
                                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                                    }`}
                                >
                                    ! Prioritario
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSetFormPriority('truck')}
                                    className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${
                                        newOrderPriority === 'truck' 
                                        ? 'bg-blue-500 text-white' 
                                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                    }`}
                                >
                                    !C Camión
                                </button>
                            </div>
                            <hr/>
                            <AutocompleteSelector items={products} selectedItem={selectedProduct} onSelect={setSelectedProduct} placeholder="Buscar producto..." />
                            
                            <div className="grid grid-cols-2 gap-4">
                               <input type="number" value={quantity} onChange={e => setQuantity(e.target.value ? parseFloat(e.target.value) : '')} placeholder="Cantidad" className="p-3 border border-gray-200 rounded-lg bg-gray-100 focus:bg-white focus:border-blue-500 focus:outline-none w-full transition duration-200 text-black" />
                                <div className="flex items-center rounded-lg border border-gray-200 p-1 bg-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => setUnit('kilos')}
                                        className={`w-1/2 rounded-md py-2 text-sm font-bold transition-colors ${
                                            unit === 'kilos' ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        Kilos
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setUnit('cajas')}
                                        className={`w-1/2 rounded-md py-2 text-sm font-bold transition-colors ${
                                            unit === 'cajas' ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        Cajas
                                    </button>
                                </div>
                            </div>
                            <input type="text" value={caliber} onChange={e => setCaliber(e.target.value)} placeholder="Calibre (ej: 1/2)" className="p-3 border border-gray-200 rounded-lg bg-gray-100 focus:bg-white focus:border-blue-500 focus:outline-none w-full transition duration-200 text-black" />
                            <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Comentario (opcional)" rows={2} className="p-3 border border-gray-200 rounded-lg bg-gray-100 focus:bg-white focus:border-blue-500 focus:outline-none w-full transition duration-200 text-black" />

                             <div className="flex justify-end space-x-2 pt-2">
                                {editingItem ? (
                                    <>
                                        <button onClick={handleCancelEdit} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-md hover:bg-gray-300">Cancelar</button>
                                        <button onClick={handleSaveItem} className="px-6 py-2 bg-green-600 text-white font-bold rounded-md hover:bg-green-700">Actualizar Producto</button>
                                    </>
                                ) : (
                                    <>
                                        <button onClick={handleSaveItem} className="px-4 py-2 bg-blue-100 text-blue-800 font-semibold rounded-md hover:bg-blue-200">Agregar Producto</button>
                                        <button onClick={handleRecordOrder} className="px-6 py-2 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 flex items-center">
                                            {showSuccess ? <CheckCircleIcon/> : 'Grabar Pedido'}
                                        </button>
                                    </>
                                )}
                            </div>
                         </>
                    )}
                </div>

                {/* Orders Display */}
                <div className="space-y-4">
                     {localSheet.orders.map(order => (
                        <div key={order.id} className={`bg-white rounded-lg shadow p-4 transition-colors duration-300 ${
                            order.priority === 'high' ? 'bg-red-50 border-l-4 border-red-500' :
                            order.priority === 'truck' ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                        }`}>
                           <div className="flex justify-between items-center mb-2">
                                <h3 className="font-bold text-blue-800 text-lg">{order.clientName}</h3>
                                <div className="flex items-center space-x-2">
                                     <button 
                                        onClick={() => handleTogglePriority(order.id, 'high')}
                                        className={`px-2 py-1 text-xs font-bold rounded-full transition-colors ${
                                            order.priority === 'high' 
                                            ? 'bg-red-500 text-white' 
                                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                                        }`}
                                        aria-label="Marcar como prioritario"
                                    >
                                        !
                                    </button>
                                    <button 
                                        onClick={() => handleTogglePriority(order.id, 'truck')}
                                        className={`px-2 py-1 text-xs font-bold rounded-full transition-colors ${
                                            order.priority === 'truck' 
                                            ? 'bg-blue-500 text-white' 
                                            : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                        }`}
                                        aria-label="Marcar como pedido de camión"
                                    >
                                        !C
                                    </button>
                                    <button onClick={() => handleAddMoreToOrder(order)} className="p-1 text-blue-500 hover:bg-blue-100 rounded-full transition-colors" aria-label={`Añadir más a ${order.clientName}`}>
                                        <PlusIcon/>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteOrder(order.id)}
                                        className="p-1 text-red-500 hover:bg-red-100 rounded-full transition-colors"
                                        aria-label={`Eliminar pedido de ${order.clientName}`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-100 rounded-t-lg">
                                    <tr>
                                        <th className="px-2 py-2">Producto</th>
                                        <th className="px-2 py-2 text-center">Cant.</th>
                                        <th className="px-2 py-2">Calibre</th>
                                        <th className="px-2 py-2 text-right">Acción</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.items.map(item => (
                                        <tr key={item.id} className="border-b">
                                            <td className="px-2 py-2 font-medium text-black">{item.productName}
                                                {item.comment && <p className="text-xs text-gray-500 italic">"{item.comment}"</p>}
                                            </td>
                                            <td className="px-2 py-2 text-center text-black">{item.quantity} {item.unit.slice(0, item.unit === 'kilos' ? 2 : 2)}</td>
                                            <td className="px-2 py-2 text-black">{item.caliber}</td>
                                            <td className="px-2 py-2 text-right">
                                                <button onClick={() => handleEditItem(order, item)} className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-100 rounded-full">
                                                    <PencilIcon />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer Actions */}
            <footer className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white p-3 border-t shadow-top z-10">
                {isDeleting ? (
                    <div className="w-full text-center">
                         <p className="text-sm text-red-700 font-semibold">¿Seguro que quieres eliminar esta hoja?</p>
                         <p className="text-xs text-gray-600 mb-2">Esta acción no se puede deshacer.</p>
                        <div className="flex justify-center space-x-2">
                           <button onClick={() => setIsDeleting(false)} className="px-4 py-2 bg-gray-200 rounded-md">Cancelar</button>
                           <button onClick={handleDeleteWithConfirm} disabled={deleteCountdown > 0} className="px-4 py-2 bg-red-600 text-white rounded-md disabled:bg-red-300 disabled:cursor-not-allowed">
                               {deleteCountdown > 0 ? `Eliminar en ${deleteCountdown}s` : 'Confirmar Eliminación'}
                           </button>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-3 gap-2">
                        <button onClick={handleDeleteWithConfirm} className="flex items-center justify-center p-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200">
                            <TrashIcon /> <span className="ml-2">Eliminar</span>
                        </button>
                        
                        {showSaveSuccessNotification ? (
                            <div className="flex items-center justify-center p-2 bg-green-100 text-green-700 rounded-md">
                                <CheckCircleIcon /> <span className="ml-2">Guardado</span>
                            </div>
                        ) : (
                            <button onClick={handleSaveSheet} disabled={!isDirty} className="w-full flex items-center justify-center p-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed">
                                <PencilIcon/> <span className="ml-2">Guardar</span>
                            </button>
                        )}

                         <button onClick={handleSendClick} className={`flex items-center justify-center p-2 text-white rounded-md ${isSendDisabled ? 'bg-green-300 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}>
                            <SendIcon /> <span className="ml-2">Enviar</span>
                        </button>
                    </div>
                )}
            </footer>
        </div>
    );
};