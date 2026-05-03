import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
import type { QueryResult } from '@/types'

const DB_NAME = 'BikeRepairDB'
const DB_STORE = 'database'
const DB_KEY = 'main'

export class DatabaseManager {
  private static instance: DatabaseManager | null = null
  private db: Database | null = null
  private SQL: SqlJsStatic | null = null
  private isInitialized = false

  private constructor() {}

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager()
    }
    return DatabaseManager.instance
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return

    try {
      this.SQL = await initSqlJs({
        locateFile: (file: string) => {
          if (file.endsWith('.wasm')) {
            return `/sql-wasm.wasm`
          }
          return file
        },
      })

      const savedData = await this.loadFromIndexedDB()
      if (savedData) {
        this.db = new this.SQL.Database(savedData)
      } else {
        this.db = new this.SQL.Database()
        this.createTables()
        this.insertSeedData()
      }

      this.isInitialized = true
      console.log('Database initialized successfully')
    } catch (error) {
      console.error('Failed to initialize database:', error)
      throw error
    }
  }

  private async loadFromIndexedDB(): Promise<Uint8Array | null> {
    return new Promise((resolve) => {
      const request = indexedDB.open(DB_NAME, 1)

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE)
        }
      }

      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        const transaction = db.transaction(DB_STORE, 'readonly')
        const store = transaction.objectStore(DB_STORE)
        const getRequest = store.get(DB_KEY)

        getRequest.onsuccess = () => {
          resolve(getRequest.result || null)
          db.close()
        }

        getRequest.onerror = () => {
          resolve(null)
          db.close()
        }
      }

      request.onerror = () => {
        resolve(null)
      }
    })
  }

  public async saveToIndexedDB(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized')
    }

    const data = this.db.export()

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1)

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE)
        }
      }

      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        const transaction = db.transaction(DB_STORE, 'readwrite')
        const store = transaction.objectStore(DB_STORE)
        const putRequest = store.put(data, DB_KEY)

        putRequest.onsuccess = () => {
          resolve()
          db.close()
        }

        putRequest.onerror = () => {
          reject(new Error('Failed to save database'))
          db.close()
        }
      }

      request.onerror = () => {
        reject(new Error('Failed to open database'))
      }
    })
  }

  private createTables(): void {
    if (!this.db) return

    const tables = [
      `CREATE TABLE technicians (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        avatar TEXT,
        status TEXT DEFAULT 'available',
        skills TEXT
      )`,
      `CREATE TABLE customers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT
      )`,
      `CREATE TABLE vehicles (
        id TEXT PRIMARY KEY,
        customerId TEXT NOT NULL,
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        year INTEGER,
        color TEXT,
        frameNumber TEXT,
        notes TEXT,
        lastMaintenanceDate TEXT,
        FOREIGN KEY (customerId) REFERENCES customers(id)
      )`,
      `CREATE TABLE fault_categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon TEXT
      )`,
      `CREATE TABLE fault_items (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        defaultPrice REAL NOT NULL,
        estimatedHours REAL NOT NULL,
        categoryId TEXT NOT NULL,
        FOREIGN KEY (categoryId) REFERENCES fault_categories(id)
      )`,
      `CREATE TABLE parts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        sku TEXT UNIQUE NOT NULL,
        category TEXT,
        unit TEXT DEFAULT '个',
        costPrice REAL NOT NULL,
        sellingPrice REAL NOT NULL,
        stockQuantity INTEGER NOT NULL DEFAULT 0,
        minStock INTEGER NOT NULL DEFAULT 5,
        supplier TEXT,
        imageUrl TEXT
      )`,
      `CREATE TABLE work_order_statuses (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        color TEXT NOT NULL,
        \"order\" INTEGER NOT NULL,
        isDefault INTEGER DEFAULT 0,
        isFinal INTEGER DEFAULT 0
      )`,
      `CREATE TABLE work_orders (
        id TEXT PRIMARY KEY,
        orderNumber TEXT UNIQUE NOT NULL,
        customerId TEXT NOT NULL,
        vehicleId TEXT NOT NULL,
        technicianId TEXT NOT NULL,
        statusId TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        estimatedCompletionDate TEXT,
        actualCompletionDate TEXT,
        description TEXT,
        customerNotes TEXT,
        internalNotes TEXT,
        totalAmount REAL NOT NULL DEFAULT 0,
        isPaid INTEGER DEFAULT 0,
        customerConfirmed INTEGER DEFAULT 0,
        confirmedAt TEXT,
        confirmedBy TEXT,
        FOREIGN KEY (customerId) REFERENCES customers(id),
        FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
        FOREIGN KEY (technicianId) REFERENCES technicians(id),
        FOREIGN KEY (statusId) REFERENCES work_order_statuses(id)
      )`,
      `CREATE TABLE work_order_items (
        id TEXT PRIMARY KEY,
        workOrderId TEXT NOT NULL,
        faultItemId TEXT,
        faultName TEXT NOT NULL,
        categoryName TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        estimatedHours REAL NOT NULL,
        actualHours REAL,
        notes TEXT,
        isCompleted INTEGER DEFAULT 0,
        completedAt TEXT,
        FOREIGN KEY (workOrderId) REFERENCES work_orders(id),
        FOREIGN KEY (faultItemId) REFERENCES fault_items(id)
      )`,
      `CREATE TABLE work_order_parts (
        id TEXT PRIMARY KEY,
        workOrderId TEXT NOT NULL,
        partId TEXT NOT NULL,
        partName TEXT NOT NULL,
        sku TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit TEXT DEFAULT '个',
        unitPrice REAL NOT NULL,
        totalPrice REAL NOT NULL,
        isConsumed INTEGER DEFAULT 0,
        consumedAt TEXT,
        FOREIGN KEY (workOrderId) REFERENCES work_orders(id),
        FOREIGN KEY (partId) REFERENCES parts(id)
      )`,
      `CREATE TABLE photo_annotations (
        id TEXT PRIMARY KEY,
        workOrderId TEXT NOT NULL,
        imageUrl TEXT NOT NULL,
        annotations TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        createdBy TEXT NOT NULL,
        FOREIGN KEY (workOrderId) REFERENCES work_orders(id)
      )`,
      `CREATE TABLE schedules (
        id TEXT PRIMARY KEY,
        technicianId TEXT NOT NULL,
        date TEXT NOT NULL,
        shift TEXT NOT NULL,
        notes TEXT,
        FOREIGN KEY (technicianId) REFERENCES technicians(id)
      )`,
      `CREATE TABLE notifications (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        isRead INTEGER DEFAULT 0,
        createdAt TEXT NOT NULL,
        relatedId TEXT
      )`,
    ]

    tables.forEach((sql) => this.db?.run(sql))
  }

  private insertSeedData(): void {
    if (!this.db) return

    const technicians = [
      {
        id: 'tech-001',
        name: '张师傅',
        avatar: '',
        status: 'available',
        skills: JSON.stringify(['刹车系统', '变速系统', '轮组维修']),
      },
      {
        id: 'tech-002',
        name: '李师傅',
        avatar: '',
        status: 'busy',
        skills: JSON.stringify(['车架修复', '前叉保养', '整车保养']),
      },
      {
        id: 'tech-003',
        name: '王师傅',
        avatar: '',
        status: 'off',
        skills: JSON.stringify(['轮组编制', '花鼓保养', '碟片调试']),
      },
    ]

    technicians.forEach((t) => {
      this.db?.run(
        'INSERT INTO technicians (id, name, avatar, status, skills) VALUES (?, ?, ?, ?, ?)',
        [t.id, t.name, t.avatar, t.status, t.skills]
      )
    })

    const customers = [
      { id: 'cust-001', name: '王先生', phone: '13800138001', email: '' },
      { id: 'cust-002', name: '李女士', phone: '13800138002', email: 'li@example.com' },
      { id: 'cust-003', name: '张先生', phone: '13800138003', email: '' },
    ]

    customers.forEach((c) => {
      this.db?.run(
        'INSERT INTO customers (id, name, phone, email) VALUES (?, ?, ?, ?)',
        [c.id, c.name, c.phone, c.email]
      )
    })

    const vehicles = [
      {
        id: 'veh-001',
        customerId: 'cust-001',
        brand: 'Giant',
        model: 'ATX 830',
        year: 2022,
        color: '黑色',
        frameNumber: 'G2022001234',
        notes: '日常通勤使用',
        lastMaintenanceDate: '2026-02-15',
      },
      {
        id: 'veh-002',
        customerId: 'cust-002',
        brand: 'Trek',
        model: 'Marlin 7',
        year: 2023,
        color: '蓝色',
        frameNumber: 'T2023005678',
        notes: '周末骑行',
        lastMaintenanceDate: '2026-01-20',
      },
      {
        id: 'veh-003',
        customerId: 'cust-003',
        brand: 'Merida',
        model: '挑战者 300',
        year: 2021,
        color: '红色',
        frameNumber: 'M2021009012',
        notes: '山地越野',
        lastMaintenanceDate: '2025-12-10',
      },
    ]

    vehicles.forEach((v) => {
      this.db?.run(
        'INSERT INTO vehicles (id, customerId, brand, model, year, color, frameNumber, notes, lastMaintenanceDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          v.id,
          v.customerId,
          v.brand,
          v.model,
          v.year,
          v.color,
          v.frameNumber,
          v.notes,
          v.lastMaintenanceDate,
        ]
      )
    })

    const faultCategories = [
      { id: 'cat-001', name: '刹车系统', icon: 'Circle' },
      { id: 'cat-002', name: '变速系统', icon: 'Settings' },
      { id: 'cat-003', name: '轮组系统', icon: 'Circle' },
      { id: 'cat-004', name: '传动系统', icon: 'RefreshCw' },
      { id: 'cat-005', name: '前叉与避震', icon: 'ArrowDown' },
      { id: 'cat-006', name: '整车保养', icon: 'Wrench' },
    ]

    faultCategories.forEach((cat) => {
      this.db?.run(
        'INSERT INTO fault_categories (id, name, icon) VALUES (?, ?, ?)',
        [cat.id, cat.name, cat.icon]
      )
    })

    const faultItems = [
      { id: 'fault-001', name: '刹车调试', defaultPrice: 50, estimatedHours: 0.5, categoryId: 'cat-001' },
      { id: 'fault-002', name: '更换刹车皮', defaultPrice: 80, estimatedHours: 0.5, categoryId: 'cat-001' },
      { id: 'fault-003', name: '更换刹车线', defaultPrice: 60, estimatedHours: 0.75, categoryId: 'cat-001' },
      { id: 'fault-004', name: '更换碟片', defaultPrice: 150, estimatedHours: 1, categoryId: 'cat-001' },
      { id: 'fault-005', name: '变速调试', defaultPrice: 60, estimatedHours: 0.5, categoryId: 'cat-002' },
      { id: 'fault-006', name: '更换变速线', defaultPrice: 70, estimatedHours: 0.75, categoryId: 'cat-002' },
      { id: 'fault-007', name: '更换指拨', defaultPrice: 200, estimatedHours: 1.5, categoryId: 'cat-002' },
      { id: 'fault-008', name: '更换后拨', defaultPrice: 250, estimatedHours: 1.5, categoryId: 'cat-002' },
      { id: 'fault-009', name: '轮圈矫正', defaultPrice: 80, estimatedHours: 1, categoryId: 'cat-003' },
      { id: 'fault-010', name: '更换内胎', defaultPrice: 50, estimatedHours: 0.5, categoryId: 'cat-003' },
      { id: 'fault-011', name: '更换外胎', defaultPrice: 100, estimatedHours: 1, categoryId: 'cat-003' },
      { id: 'fault-012', name: '花鼓保养', defaultPrice: 120, estimatedHours: 1.5, categoryId: 'cat-003' },
      { id: 'fault-013', name: '链条清洗上油', defaultPrice: 40, estimatedHours: 0.5, categoryId: 'cat-004' },
      { id: 'fault-014', name: '更换链条', defaultPrice: 100, estimatedHours: 0.75, categoryId: 'cat-004' },
      { id: 'fault-015', name: '更换飞轮', defaultPrice: 180, estimatedHours: 1, categoryId: 'cat-004' },
      { id: 'fault-016', name: '更换牙盘', defaultPrice: 250, estimatedHours: 1.5, categoryId: 'cat-004' },
      { id: 'fault-017', name: '前叉保养', defaultPrice: 200, estimatedHours: 2, categoryId: 'cat-005' },
      { id: 'fault-018', name: '前叉换油', defaultPrice: 150, estimatedHours: 1.5, categoryId: 'cat-005' },
      { id: 'fault-019', name: '基础保养', defaultPrice: 150, estimatedHours: 2, categoryId: 'cat-006' },
      { id: 'fault-020', name: '深度保养', defaultPrice: 300, estimatedHours: 4, categoryId: 'cat-006' },
    ]

    faultItems.forEach((f) => {
      this.db?.run(
        'INSERT INTO fault_items (id, name, defaultPrice, estimatedHours, categoryId) VALUES (?, ?, ?, ?, ?)',
        [f.id, f.name, f.defaultPrice, f.estimatedHours, f.categoryId]
      )
    })

    const parts = [
      {
        id: 'part-001',
        name: '山地车刹车皮',
        sku: 'BP-001',
        category: '刹车系统',
        unit: '副',
        costPrice: 25,
        sellingPrice: 50,
        stockQuantity: 15,
        minStock: 5,
        supplier: '禧玛诺授权经销商',
      },
      {
        id: 'part-002',
        name: '碟刹来令片',
        sku: 'BP-002',
        category: '刹车系统',
        unit: '副',
        costPrice: 35,
        sellingPrice: 70,
        stockQuantity: 12,
        minStock: 5,
        supplier: '禧玛诺授权经销商',
      },
      {
        id: 'part-003',
        name: '刹车线',
        sku: 'BC-001',
        category: '刹车系统',
        unit: '根',
        costPrice: 8,
        sellingPrice: 20,
        stockQuantity: 30,
        minStock: 10,
        supplier: '佳威总代理',
      },
      {
        id: 'part-004',
        name: '变速线',
        sku: 'GC-001',
        category: '变速系统',
        unit: '根',
        costPrice: 10,
        sellingPrice: 25,
        stockQuantity: 25,
        minStock: 10,
        supplier: '佳威总代理',
      },
      {
        id: 'part-005',
        name: '山地车内胎 26寸',
        sku: 'IT-26',
        category: '轮组系统',
        unit: '条',
        costPrice: 15,
        sellingPrice: 35,
        stockQuantity: 8,
        minStock: 10,
        supplier: '正新轮胎',
      },
      {
        id: 'part-006',
        name: '山地车内胎 27.5寸',
        sku: 'IT-275',
        category: '轮组系统',
        unit: '条',
        costPrice: 18,
        sellingPrice: 40,
        stockQuantity: 10,
        minStock: 10,
        supplier: '正新轮胎',
      },
      {
        id: 'part-007',
        name: '山地车内胎 29寸',
        sku: 'IT-29',
        category: '轮组系统',
        unit: '条',
        costPrice: 20,
        sellingPrice: 45,
        stockQuantity: 3,
        minStock: 10,
        supplier: '正新轮胎',
      },
      {
        id: 'part-008',
        name: '自行车链条 10速',
        sku: 'CH-10',
        category: '传动系统',
        unit: '条',
        costPrice: 45,
        sellingPrice: 90,
        stockQuantity: 6,
        minStock: 5,
        supplier: 'KMC授权经销商',
      },
      {
        id: 'part-009',
        name: '自行车链条 11速',
        sku: 'CH-11',
        category: '传动系统',
        unit: '条',
        costPrice: 60,
        sellingPrice: 120,
        stockQuantity: 5,
        minStock: 5,
        supplier: 'KMC授权经销商',
      },
      {
        id: 'part-010',
        name: '飞轮 10速',
        sku: 'CS-10',
        category: '传动系统',
        unit: '个',
        costPrice: 120,
        sellingPrice: 220,
        stockQuantity: 4,
        minStock: 3,
        supplier: '禧玛诺授权经销商',
      },
      {
        id: 'part-011',
        name: '碟片 160mm',
        sku: 'DS-160',
        category: '刹车系统',
        unit: '片',
        costPrice: 80,
        sellingPrice: 150,
        stockQuantity: 8,
        minStock: 5,
        supplier: '禧玛诺授权经销商',
      },
      {
        id: 'part-012',
        name: '链条油',
        sku: 'CO-001',
        category: '保养用品',
        unit: '瓶',
        costPrice: 25,
        sellingPrice: 50,
        stockQuantity: 2,
        minStock: 10,
        supplier: '终点线总代理',
      },
    ]

    parts.forEach((p) => {
      this.db?.run(
        'INSERT INTO parts (id, name, sku, category, unit, costPrice, sellingPrice, stockQuantity, minStock, supplier) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          p.id,
          p.name,
          p.sku,
          p.category,
          p.unit,
          p.costPrice,
          p.sellingPrice,
          p.stockQuantity,
          p.minStock,
          p.supplier,
        ]
      )
    })

    const statuses = [
      { id: 'status-001', name: '待确认', color: '#f59e0b', order: 1, isDefault: 1, isFinal: 0 },
      { id: 'status-002', name: '待维修', color: '#3b82f6', order: 2, isDefault: 0, isFinal: 0 },
      { id: 'status-003', name: '维修中', color: '#8b5cf6', order: 3, isDefault: 0, isFinal: 0 },
      { id: 'status-004', name: '待取车', color: '#10b981', order: 4, isDefault: 0, isFinal: 0 },
      { id: 'status-005', name: '已完成', color: '#6b7280', order: 5, isDefault: 0, isFinal: 1 },
      { id: 'status-006', name: '已取消', color: '#ef4444', order: 6, isDefault: 0, isFinal: 1 },
    ]

    statuses.forEach((s) => {
      this.db?.run(
        'INSERT INTO work_order_statuses (id, name, color, \"order\", isDefault, isFinal) VALUES (?, ?, ?, ?, ?, ?)',
        [s.id, s.name, s.color, s.order, s.isDefault, s.isFinal]
      )
    })

    const today = new Date()
    const workOrders = [
      {
        id: 'wo-001',
        orderNumber: 'WO-2026-0503-001',
        customerId: 'cust-001',
        vehicleId: 'veh-001',
        technicianId: 'tech-001',
        statusId: 'status-003',
        createdAt: today.toISOString(),
        updatedAt: today.toISOString(),
        description: '刹车异响，变速不顺畅',
        totalAmount: 350,
        isPaid: 0,
        customerConfirmed: 1,
      },
      {
        id: 'wo-002',
        orderNumber: 'WO-2026-0503-002',
        customerId: 'cust-002',
        vehicleId: 'veh-002',
        technicianId: 'tech-002',
        statusId: 'status-002',
        createdAt: today.toISOString(),
        updatedAt: today.toISOString(),
        description: '后胎漏气，需要更换',
        totalAmount: 80,
        isPaid: 0,
        customerConfirmed: 1,
      },
      {
        id: 'wo-003',
        orderNumber: 'WO-2026-0503-003',
        customerId: 'cust-003',
        vehicleId: 'veh-003',
        technicianId: 'tech-001',
        statusId: 'status-001',
        createdAt: today.toISOString(),
        updatedAt: today.toISOString(),
        description: '整车保养检查',
        totalAmount: 0,
        isPaid: 0,
        customerConfirmed: 0,
      },
    ]

    workOrders.forEach((wo) => {
      this.db?.run(
        'INSERT INTO work_orders (id, orderNumber, customerId, vehicleId, technicianId, statusId, createdAt, updatedAt, description, totalAmount, isPaid, customerConfirmed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          wo.id,
          wo.orderNumber,
          wo.customerId,
          wo.vehicleId,
          wo.technicianId,
          wo.statusId,
          wo.createdAt,
          wo.updatedAt,
          wo.description,
          wo.totalAmount,
          wo.isPaid,
          wo.customerConfirmed,
        ]
      )
    })

    const workOrderItems = [
      {
        id: 'woi-001',
        workOrderId: 'wo-001',
        faultItemId: 'fault-001',
        faultName: '刹车调试',
        categoryName: '刹车系统',
        price: 50,
        quantity: 1,
        estimatedHours: 0.5,
        isCompleted: 1,
      },
      {
        id: 'woi-002',
        workOrderId: 'wo-001',
        faultItemId: 'fault-005',
        faultName: '变速调试',
        categoryName: '变速系统',
        price: 60,
        quantity: 1,
        estimatedHours: 0.5,
        isCompleted: 0,
      },
      {
        id: 'woi-003',
        workOrderId: 'wo-001',
        faultItemId: 'fault-002',
        faultName: '更换刹车皮',
        categoryName: '刹车系统',
        price: 80,
        quantity: 1,
        estimatedHours: 0.5,
        isCompleted: 0,
      },
      {
        id: 'woi-004',
        workOrderId: 'wo-002',
        faultItemId: 'fault-010',
        faultName: '更换内胎',
        categoryName: '轮组系统',
        price: 50,
        quantity: 1,
        estimatedHours: 0.5,
        isCompleted: 0,
      },
    ]

    workOrderItems.forEach((woi) => {
      this.db?.run(
        'INSERT INTO work_order_items (id, workOrderId, faultItemId, faultName, categoryName, price, quantity, estimatedHours, isCompleted) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          woi.id,
          woi.workOrderId,
          woi.faultItemId,
          woi.faultName,
          woi.categoryName,
          woi.price,
          woi.quantity,
          woi.estimatedHours,
          woi.isCompleted,
        ]
      )
    })

    const workOrderParts = [
      {
        id: 'wop-001',
        workOrderId: 'wo-001',
        partId: 'part-001',
        partName: '山地车刹车皮',
        sku: 'BP-001',
        quantity: 1,
        unit: '副',
        unitPrice: 50,
        totalPrice: 50,
        isConsumed: 0,
      },
      {
        id: 'wop-002',
        workOrderId: 'wo-002',
        partId: 'part-005',
        partName: '山地车内胎 26寸',
        sku: 'IT-26',
        quantity: 1,
        unit: '条',
        unitPrice: 35,
        totalPrice: 35,
        isConsumed: 0,
      },
    ]

    workOrderParts.forEach((wop) => {
      this.db?.run(
        'INSERT INTO work_order_parts (id, workOrderId, partId, partName, sku, quantity, unit, unitPrice, totalPrice, isConsumed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          wop.id,
          wop.workOrderId,
          wop.partId,
          wop.partName,
          wop.sku,
          wop.quantity,
          wop.unit,
          wop.unitPrice,
          wop.totalPrice,
          wop.isConsumed,
        ]
      )
    })

    const notifications = [
      {
        id: 'notif-001',
        type: 'low_stock',
        title: '库存预警',
        message: '山地车内胎 29寸 库存不足，请及时补货',
        isRead: 0,
        createdAt: today.toISOString(),
        relatedId: 'part-007',
      },
      {
        id: 'notif-002',
        type: 'low_stock',
        title: '库存预警',
        message: '链条油 库存不足，请及时补货',
        isRead: 0,
        createdAt: today.toISOString(),
        relatedId: 'part-012',
      },
    ]

    notifications.forEach((n) => {
      this.db?.run(
        'INSERT INTO notifications (id, type, title, message, isRead, createdAt, relatedId) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [n.id, n.type, n.title, n.message, n.isRead, n.createdAt, n.relatedId]
      )
    })
  }

  public execute<T = unknown>(sql: string, params: (string | number | boolean | null)[] = []): QueryResult<T> {
    if (!this.db) {
      return { success: false, error: 'Database not initialized' }
    }

    try {
      const results: T[] = []
      const stmt = this.db.prepare(sql, params as Parameters<typeof this.db.prepare>[1])

      while (stmt.step()) {
        const row = stmt.getAsObject() as T
        results.push(row)
      }

      stmt.free()

      const rowsAffected = this.db.getRowsModified()

      return {
        success: true,
        data: results.length > 0 ? results : undefined,
        rowsAffected,
        lastInsertRowid: this.db.exec('SELECT last_insert_rowid() as id')[0]?.values[0][0] as number,
      }
    } catch (error) {
      console.error('SQL Error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  public async runTransaction(operations: () => void): Promise<boolean> {
    if (!this.db) return false

    try {
      this.db.run('BEGIN TRANSACTION')
      operations()
      this.db.run('COMMIT')
      await this.saveToIndexedDB()
      return true
    } catch (error) {
      this.db?.run('ROLLBACK')
      console.error('Transaction failed:', error)
      return false
    }
  }

  public close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
    }
    this.isInitialized = false
  }

  public isReady(): boolean {
    return this.isInitialized && this.db !== null
  }
}

export const dbManager = DatabaseManager.getInstance()
