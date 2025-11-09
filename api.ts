import type { Client, Product, OrderSheet, Order, OrderItem } from './types';

const SIMULATED_LATENCY = 500; // ms

const getInitialClients = (): Client[] => {
    return [
        { id: 'c1', name: 'Restaurante El Ancla' },
        { id: 'c2', name: 'Pescadería La Dorada' },
        { id: 'c3', name: 'Hotel Vista al Mar' },
        { id: 'c4', name: 'Supermercado Costa' },
        { id: 'c5', name: 'Marisquería El Faro' },
        { id: 'c6', name: 'Distribuidora del Sur' },
        { id: 'c7', name: 'Catering Sol y Mar' },
        { id: 'c8', name: 'Restaurante La Sirena' },
        { id: 'c9', name: 'Pescados y Mariscos Pepe' },
        { id: 'c10', name: 'Hotel Paraíso Azul' },
        { id: 'c11', name: 'Mercado Central Puesto 5' },
        { id: 'c12', name: 'Asador El Timón' },
        { id: 'c13', name: 'La Taberna del Puerto' },
        { id: 'c14', name: 'Hipermercado El Gigante' },
        { id: 'c15', name: 'Restaurante Océano' },
        { id: 'c16', name: 'Pescadería Hermanos García' },
        { id: 'c17', name: 'Bodas y Eventos Mediterráneo' },
        { id: 'c18', name: 'Bar de Tapas La Gamba' },
        { id: 'c19', name: 'Supermercado La Bahía' },
        { id: 'c20', name: 'Restaurante El Coral' },
    ];
};

const getInitialProducts = (): Product[] => {
    return [
        { id: 'p1', name: 'Lubina' },
        { id: 'p2', name: 'Dorada' },
        { id: 'p3', name: 'Merluza' },
        { id: 'p4', name: 'Gamba Roja' },
        { id: 'p5', name: 'Calamar' },
        { id: 'p6', name: 'Sardina' },
        { id: 'p7', name: 'Boquerón' },
        { id: 'p8', name: 'Atún Rojo' },
        { id: 'p9', name: 'Mejillón' },
        { id: 'p10', name: 'Almeja' },
        { id: 'p11', name: 'Pulpo' },
        { id: 'p12', name: 'Cigala' },
        { id: 'p13', name: 'Langostino' },
        { id: 'p14', name: 'Rodaballo' },
        { id: 'p15', name: 'Lenguado' },
        { id: 'p16', name: 'Bonito' },
        { id: 'p17', name: 'Caballa' },
        { id: 'p18', name: 'Pez Espada' },
        { id: 'p19', name: 'Berberecho' },
        { id: 'p20', name: 'Navajas' },
    ];
};

// Simulate a database using localStorage
const db = {
    clients: JSON.parse(localStorage.getItem('clients') || '[]') as Client[],
    products: JSON.parse(localStorage.getItem('products') || '[]') as Product[],
    orderSheets: JSON.parse(localStorage.getItem('orderSheets') || '[]') as OrderSheet[],
};

// Pre-populate if empty
if (db.clients.length === 0) {
    db.clients = getInitialClients();
    localStorage.setItem('clients', JSON.stringify(db.clients));
}
if (db.products.length === 0) {
    db.products = getInitialProducts();
    localStorage.setItem('products', JSON.stringify(db.products));
}


const simulateRequest = <T>(data: T): Promise<T> => {
    return new Promise(resolve => {
        setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), SIMULATED_LATENCY);
    });
};

export const fetchInitialData = async () => {
    // In a real app, this would be a single API call to get all necessary startup data
    return simulateRequest({
        clients: db.clients,
        products: db.products,
        orderSheets: db.orderSheets,
    });
};


export const createOrderSheet = async (): Promise<OrderSheet> => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const formattedDate = tomorrow.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

    const newSheet: OrderSheet = {
        id: `sheet-${Date.now()}`,
        name: `Pedidos ${formattedDate}`,
        status: 'abierta',
        orders: [],
        createdAt: new Date().toISOString(),
    };
    
    db.orderSheets.push(newSheet);
    localStorage.setItem('orderSheets', JSON.stringify(db.orderSheets));
    
    return simulateRequest(newSheet);
};

export const createTestOrderSheet = async (clients: Client[], products: Product[]): Promise<OrderSheet> => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const formattedDate = tomorrow.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

    const newOrders: Order[] = [];
    const usedClients = new Set<string>();
    const numOrders = Math.floor(Math.random() * 20) + 7;
    const calibers = ["G", "M", "P", "1/2", "2/3", "4/6", ""];
    const comments = ["Urgente", "Para mañana a primera hora", "Pesar bien", "Limpiar por favor", "Sin cabeza", ""];

    while (newOrders.length < numOrders && usedClients.size < clients.length) {
        const randomClient = clients[Math.floor(Math.random() * clients.length)];
        if (usedClients.has(randomClient.id)) continue;
        usedClients.add(randomClient.id);

        const orderItems: OrderItem[] = [];
        const numItems = Math.floor(Math.random() * 5) + 1;
        const usedProducts = new Set<string>();

        while (orderItems.length < numItems && usedProducts.size < products.length) {
            const randomProduct = products[Math.floor(Math.random() * products.length)];
            if (usedProducts.has(randomProduct.id)) continue;
            usedProducts.add(randomProduct.id);

            orderItems.push({
                id: `item-${Date.now()}-${orderItems.length}`,
                productId: randomProduct.id,
                productName: randomProduct.name,
                quantity: Math.floor(Math.random() * 50) + 1,
                unit: Math.random() > 0.5 ? 'kilos' : 'cajas',
                caliber: calibers[Math.floor(Math.random() * calibers.length)],
                comment: Math.random() > 0.7 ? comments[Math.floor(Math.random() * comments.length)] : '',
                timestamp: new Date().toISOString()
            });
        }
        
        const priorityChance = Math.random();
        let priority: Order['priority'] = 'none';
        if(priorityChance > 0.85) priority = 'high';
        else if (priorityChance > 0.7) priority = 'truck';

        newOrders.push({
            id: `order-${Date.now()}-${newOrders.length}`,
            clientId: randomClient.id,
            clientName: randomClient.name,
            items: orderItems,
            timestamp: new Date().toISOString(),
            priority: priority,
        });
    }

    const newSheet: OrderSheet = {
        id: `sheet-${Date.now()}`,
        name: `Pedidos (Prueba) ${formattedDate}`,
        status: 'abierta',
        orders: newOrders,
        createdAt: new Date().toISOString(),
    };

    db.orderSheets.push(newSheet);
    localStorage.setItem('orderSheets', JSON.stringify(db.orderSheets));
    return simulateRequest(newSheet);
};

export const updateOrderSheet = async (sheet: OrderSheet): Promise<OrderSheet> => {
    const index = db.orderSheets.findIndex(s => s.id === sheet.id);
    if (index > -1) {
        db.orderSheets[index] = sheet;
        localStorage.setItem('orderSheets', JSON.stringify(db.orderSheets));
        return simulateRequest(sheet);
    }
    throw new Error("Sheet not found");
};

export const deleteOrderSheet = async (id: string): Promise<boolean> => {
    const index = db.orderSheets.findIndex(s => s.id === id);
    if (index > -1) {
        db.orderSheets.splice(index, 1);
        localStorage.setItem('orderSheets', JSON.stringify(db.orderSheets));
        return simulateRequest(true);
    }
    return simulateRequest(false);
};
