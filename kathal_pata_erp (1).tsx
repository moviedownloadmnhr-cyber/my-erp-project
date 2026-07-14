import React, { useState, useEffect } from 'react';
import { 
  Lock, User, ShoppingBag, ShoppingCart, RotateCcw, Barcode, 
  FileText, Settings, Plus, Trash2, Edit, Printer, Check, 
  AlertTriangle, DollarSign, Package, TrendingUp, Calendar, 
  UserCheck, Shield, Upload, LogOut, CheckCircle, ChevronRight, X, Info, Eye, EyeOff
} from 'lucide-react';

const INITIAL_PRODUCTS = [
  { id: 'PROD-101', name: 'Premium Miniket Rice (25kg)', costPrice: 1650, salesPrice: 1850, barcode: 'KP-1010019', stock: 45, uom: 'বস্তা (Bag)' },
  { id: 'PROD-102', name: 'Kathal Pata Special Ghee (1kg)', costPrice: 1200, salesPrice: 1450, barcode: 'KP-1020023', stock: 22, uom: 'পিস (Pcs)' },
  { id: 'PROD-103', name: 'Organic Mustard Oil (5L)', costPrice: 920, salesPrice: 1050, barcode: 'KP-1030037', stock: 15, uom: 'বোতল (Bot)' },
  { id: 'PROD-104', name: 'Premium Chinigura Rice (1kg)', costPrice: 130, salesPrice: 160, barcode: 'KP-1040041', stock: 120, uom: 'প্যাকেট (Pkt)' }
];

const INITIAL_PURCHASES = [
  { id: 'PUR-2026-001', date: '2026-07-10', productId: 'PROD-101', productName: 'Premium Miniket Rice (25kg)', quantity: 20, unitPrice: 1650, total: 33000, operator: 'admin' },
  { id: 'PUR-2026-002', date: '2026-07-11', productId: 'PROD-102', productName: 'Kathal Pata Special Ghee (1kg)', quantity: 10, unitPrice: 1200, total: 12000, operator: 'admin' },
  { id: 'PUR-2026-003', date: '2026-07-12', productId: 'PROD-103', productName: 'Organic Mustard Oil (5L)', quantity: 8, unitPrice: 920, total: 7360, operator: 'admin' }
];

const INITIAL_SALES = [
  { id: 'SLS-2026-001', date: '2026-07-11', productId: 'PROD-101', productName: 'Premium Miniket Rice (25kg)', quantity: 5, unitPrice: 1850, total: 9250, costPrice: 1650, profit: 1000, operator: 'admin' },
  { id: 'SLS-2026-002', date: '2026-07-12', productId: 'PROD-102', productName: 'Kathal Pata Special Ghee (1kg)', quantity: 2, unitPrice: 1450, total: 2900, costPrice: 1200, profit: 500, operator: 'admin' },
  { id: 'SLS-2026-003', date: '2026-07-13', productId: 'PROD-104', productName: 'Premium Chinigura Rice (1kg)', quantity: 15, unitPrice: 160, total: 2400, costPrice: 130, profit: 450, operator: 'admin' }
];

const INITIAL_RETURNS = [
  { id: 'RET-2026-001', date: '2026-07-12', type: 'Sales Return', productId: 'PROD-104', productName: 'Premium Chinigura Rice (1kg)', quantity: 2, unitPrice: 160, total: 320, reason: 'Packaging Damaged', operator: 'admin' }
];

const INITIAL_OPERATORS = [
  { 
    username: 'sales_user', 
    password: 'user123', 
    name: 'Rahat Hasan',
    permissions: {
      canUpdatePurchase: false, canDeletePurchase: false,
      canUpdateSales: true, canDeleteSales: false,
      canUpdateReturn: false, canDeleteReturn: false
    }
  },
  { 
    username: 'manager_korim', 
    password: 'manager123', 
    name: 'Karim Ahmed',
    permissions: {
      canUpdatePurchase: true, canDeletePurchase: false,
      canUpdateSales: true, canDeleteSales: true,
      canUpdateReturn: true, canDeleteReturn: false
    }
  }
];

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('purchase');

  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [purchases, setPurchases] = useState(INITIAL_PURCHASES);
  const [sales, setSales] = useState(INITIAL_SALES);
  const [returns, setReturns] = useState(INITIAL_RETURNS);
  const [operators, setOperators] = useState(INITIAL_OPERATORS);

  // UOM list states
  const [uoms, setUoms] = useState(['কেজি (kg)', 'লিটার (L)', 'পিস (Pcs)', 'বস্তা (Bag)', 'প্যাকেট (Pkt)', 'বোতল (Bot)', 'ডজন (Dzn)', 'কার্টন (Ctn)']);
  const [newUomName, setNewUomName] = useState('');
  const [showQuickUomModal, setShowQuickUomModal] = useState(false);

  const [storeSettings, setStoreSettings] = useState({
    companyName: 'Kathal Pata - কাঁঠালপাতা',
    companyDetails: 'Premium Grocery & Organic Goods Supplier, Dhaka',
    logo: '🌿',
    signatures: ['Authorized Signature', 'Store Manager']
  });

  const [toast, setToast] = useState(null);
  const [permissionAlert, setPermissionAlert] = useState(null);
  
  // Purchase Form states
  const [purProduct, setPurProduct] = useState('');
  const [purQty, setPurQty] = useState('');
  const [purPrice, setPurPrice] = useState('');
  const [purUom, setPurUom] = useState('পিস (Pcs)');
  const [editingPurchase, setEditingPurchase] = useState(null);

  // Sales Form states
  const [selProduct, setSelProduct] = useState('');
  const [selQty, setSelQty] = useState('');
  const [editingSales, setEditingSales] = useState(null);

  // Return Form states
  const [retType, setRetType] = useState('Sales Return');
  const [retProduct, setRetProduct] = useState('');
  const [retQty, setRetQty] = useState('');
  const [retPrice, setRetPrice] = useState('');
  const [retReason, setRetReason] = useState('');
  const [editingReturn, setEditingReturn] = useState(null);

  // Barcode & Pricing states
  const [selectedBarcodeProd, setSelectedBarcodeProd] = useState(null);
  const [pricingProfitPercent, setPricingProfitPercent] = useState('15');
  const [customSalesPrice, setCustomSalesPrice] = useState('');

  // Report filters
  const [repStartDate, setRepStartDate] = useState('2026-07-01');
  const [repEndDate, setRepEndDate] = useState('2026-07-31');

  // Operator Creation states
  const [newOpName, setNewOpName] = useState('');
  const [newOpUsername, setNewOpUsername] = useState('');
  const [newOpPassword, setNewOpPassword] = useState('');
  const [newOpPerms, setNewOpPerms] = useState({
    canUpdatePurchase: false, canDeletePurchase: false,
    canUpdateSales: false, canDeleteSales: false,
    canUpdateReturn: false, canDeleteReturn: false
  });

  // Printer layout trigger modal
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printContent, setPrintContent] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    if (!loginUsername || !loginPassword) {
      setLoginError('অনুগ্রহ করে ইউজারনেম এবং পাসওয়ার্ড প্রদান করুন।');
      return;
    }

    const cleanUsername = loginUsername.trim().toLowerCase();
    const cleanPassword = loginPassword.trim();

    if (cleanUsername === 'admin' && cleanPassword === '1234') {
      setCurrentUser({ username: 'admin', name: 'System Administrator', role: 'admin' });
      setIsLoggedIn(true);
      setLoginError('');
      showToast('অ্যাডমিন হিসেবে সফলভাবে লগইন হয়েছে!', 'success');
      return;
    }

    const foundOp = operators.find(op => op.username.toLowerCase() === cleanUsername && op.password === cleanPassword);
    if (foundOp) {
      setCurrentUser({ username: foundOp.username, name: foundOp.name, role: 'operator', permissions: foundOp.permissions });
      setIsLoggedIn(true);
      setLoginError('');
      showToast(`${foundOp.name} হিসেবে সফলভাবে লগইন হয়েছে!`, 'success');
    } else {
      setLoginError('ভুল ইউজারনেম অথবা পাসওয়ার্ড! আবার চেষ্টা করুন।');
    }
  };

  const handleQuickLogin = (role) => {
    if (role === 'admin') {
      const adminUser = { username: 'admin', name: 'System Administrator', role: 'admin' };
      setCurrentUser(adminUser);
      setIsLoggedIn(true);
      setLoginError('');
      showToast('অ্যাডমিন হিসেবে সফলভাবে লগইন হয়েছে!', 'success');
    } else {
      const defaultOp = operators[0] || { username: 'sales_user', password: 'user123', name: 'Rahat Hasan' };
      const opUser = { 
        username: defaultOp.username, 
        name: defaultOp.name, 
        role: 'operator', 
        permissions: defaultOp.permissions || {
          canUpdatePurchase: false, canDeletePurchase: false,
          canUpdateSales: true, canDeleteSales: false,
          canUpdateReturn: false, canDeleteReturn: false
        }
      };
      setCurrentUser(opUser);
      setIsLoggedIn(true);
      setLoginError('');
      showToast(`${defaultOp.name} হিসেবে সফলভাবে লগইন হয়েছে!`, 'success');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setLoginUsername('');
    setLoginPassword('');
    showToast('সফলভাবে লগআউট করা হয়েছে।');
  };

  const checkPermission = (action) => {
    if (currentUser && currentUser.role === 'admin') return true;
    
    if (currentUser && currentUser.role === 'operator' && currentUser.permissions) {
      const allowed = currentUser.permissions[action];
      if (allowed) return true;
    }

    setPermissionAlert({ action, operator: currentUser ? currentUser.name : 'Unknown Operator' });
    return false;
  };

  const handleAddUom = (e) => {
    if (e) e.preventDefault();
    const cleanUom = newUomName.trim();
    if (!cleanUom) {
      showToast('ইউওএম এর নাম খালি হতে পারে না!', 'error');
      return;
    }
    if (uoms.includes(cleanUom)) {
      showToast('এই ইউওএমটি ইতিমধ্যে রয়েছে!', 'warning');
      return;
    }
    setUoms(prev => [...prev, cleanUom]);
    setPurUom(cleanUom); // auto-select in purchase form
    setNewUomName('');
    setShowQuickUomModal(false);
    showToast(`নতুন UOM "${cleanUom}" সফলভাবে যোগ হয়েছে!`);
  };

  const handleDeleteUom = (uomToDelete) => {
    if (uoms.length <= 1) {
      showToast('কমপক্ষে একটি পরিমাপের একক সিস্টেমে থাকতে হবে!', 'error');
      return;
    }
    setUoms(prev => prev.filter(u => u !== uomToDelete));
    if (purUom === uomToDelete) {
      setPurUom(uoms.find(u => u !== uomToDelete) || '');
    }
    showToast('পরিমাপের এককটি ডিলিট করা হয়েছে।');
  };

  const handleAddPurchase = (e) => {
    e.preventDefault();
    if (!purProduct || !purQty || !purPrice) {
      showToast('সবগুলো ফিল্ড সঠিকভাবে পূরণ করুন!', 'error');
      return;
    }

    const qtyVal = parseInt(purQty);
    const priceVal = parseFloat(purPrice);

    if (isNaN(qtyVal) || qtyVal <= 0 || isNaN(priceVal) || priceVal <= 0) {
      showToast('পরিমাণ এবং মূল্য অবশ্যই সঠিক পজিটিভ সংখ্যা হতে হবে!', 'error');
      return;
    }

    let existingProd = products.find(p => p.name.toLowerCase() === purProduct.trim().toLowerCase());
    if (!existingProd) {
      const newId = `PROD-${Date.now().toString().slice(-3)}`;
      const randomBarcode = `KP-${Math.floor(1000000 + Math.random() * 9000000)}`;
      existingProd = {
        id: newId,
        name: purProduct.trim(),
        costPrice: priceVal,
        salesPrice: Math.round(priceVal * 1.15),
        barcode: randomBarcode,
        stock: 0,
        uom: purUom
      };
      setProducts(prev => [...prev, existingProd]);
    }

    if (editingPurchase) {
      if (!checkPermission('canUpdatePurchase')) return;

      const originalPurchase = purchases.find(p => p.id === editingPurchase);
      if (originalPurchase) {
        setProducts(prev => prev.map(p => {
          if (p.id === originalPurchase.productId) {
            return { ...p, stock: Math.max(0, p.stock - originalPurchase.quantity) };
          }
          return p;
        }));
      }

      setPurchases(prev => prev.map(p => {
        if (p.id === editingPurchase) {
          return {
            ...p,
            productName: existingProd.name,
            productId: existingProd.id,
            quantity: qtyVal,
            unitPrice: priceVal,
            total: qtyVal * priceVal,
            operator: currentUser?.username || 'system'
          };
        }
        return p;
      }));

      setProducts(prev => prev.map(p => {
        if (p.id === existingProd.id) {
          return { ...p, stock: p.stock + qtyVal, costPrice: priceVal };
        }
        return p;
      }));

      showToast('পারসেস এন্ট্রি সফলভাবে আপডেট করা হয়েছে!');
      setEditingPurchase(null);
    } else {
      const uniquePurId = `PUR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const newPur = {
        id: uniquePurId,
        date: new Date().toISOString().split('T')[0],
        productId: existingProd.id,
        productName: existingProd.name,
        quantity: qtyVal,
        unitPrice: priceVal,
        total: qtyVal * priceVal,
        operator: currentUser?.username || 'system'
      };

      setPurchases(prev => [newPur, ...prev]);

      setProducts(prev => prev.map(p => {
        if (p.id === existingProd.id) {
          return { ...p, stock: p.stock + qtyVal, costPrice: priceVal };
        }
        return p;
      }));

      showToast('নতুন পারসেস এন্ট্রি সম্পন্ন হয়েছে!');
    }

    setPurProduct('');
    setPurQty('');
    setPurPrice('');
  };

  const handleEditPurchaseClick = (p) => {
    if (!checkPermission('canUpdatePurchase')) return;
    setEditingPurchase(p.id);
    setPurProduct(p.productName);
    setPurQty(p.quantity.toString());
    setPurPrice(p.unitPrice.toString());
    const matchingProd = products.find(prod => prod.id === p.productId);
    if (matchingProd) {
      setPurUom(matchingProd.uom);
    }
  };

  const handleDeletePurchase = (pId) => {
    if (!checkPermission('canDeletePurchase')) return;
    
    const purItem = purchases.find(p => p.id === pId);
    if (!purItem) return;

    const prodItem = products.find(p => p.id === purItem.productId);
    if (prodItem && prodItem.stock < purItem.quantity) {
      showToast(`ডিলিট করা সম্ভব নয়! এই আইটেমটি ইতিমধ্যেই বিক্রি করা হয়েছে (স্টক অপর্যাপ্ত)।`, 'warning');
      return;
    }

    if (prodItem) {
      setProducts(prev => prev.map(p => {
        if (p.id === prodItem.id) {
          return { ...p, stock: p.stock - purItem.quantity };
        }
        return p;
      }));
    }

    setPurchases(prev => prev.filter(p => p.id !== pId));
    showToast('ক্রয় রেকর্ড সফলভাবে ডিলিট করা হয়েছে।', 'success');
  };

  const handleAddSales = (e) => {
    e.preventDefault();
    if (!selProduct || !selQty) {
      showToast('সবগুলো ফিল্ড সঠিকভাবে পূরণ করুন!', 'error');
      return;
    }

    const qtyVal = parseInt(selQty);
    const selectedProd = products.find(p => p.id === selProduct);

    if (!selectedProd) {
      showToast('প্রোডাক্টটি সিস্টেমে পাওয়া যায়নি!', 'error');
      return;
    }

    if (isNaN(qtyVal) || qtyVal <= 0) {
      showToast('পরিমাণ অবশ্যই ১ বা তার বেশি হতে হবে!', 'error');
      return;
    }

    if (editingSales) {
      if (!checkPermission('canUpdateSales')) return;

      const originalSales = sales.find(s => s.id === editingSales);
      const originalQuantity = originalSales ? originalSales.quantity : 0;
      const calculatedCurrentStockWithReset = selectedProd.stock + originalQuantity;

      if (calculatedCurrentStockWithReset < qtyVal) {
        showToast(`দুঃখিত! পর্যাপ্ত স্টক নেই। বর্তমান স্টক: ${calculatedCurrentStockWithReset} ${selectedProd.uom}`, 'warning');
        return;
      }

      setProducts(prev => prev.map(p => {
        if (p.id === selectedProd.id) {
          return { ...p, stock: calculatedCurrentStockWithReset - qtyVal };
        }
        return p;
      }));

      setSales(prev => prev.map(s => {
        if (s.id === editingSales) {
          const totVal = qtyVal * selectedProd.salesPrice;
          const costTotal = qtyVal * selectedProd.costPrice;
          return {
            ...s,
            productId: selectedProd.id,
            productName: selectedProd.name,
            quantity: qtyVal,
            unitPrice: selectedProd.salesPrice,
            total: totVal,
            costPrice: selectedProd.costPrice,
            profit: totVal - costTotal,
            operator: currentUser?.username || 'system'
          };
        }
        return s;
      }));

      showToast('বিক্রয় এন্ট্রি সফলভাবে আপডেট করা হয়েছে!');
      setEditingSales(null);
    } else {
      if (selectedProd.stock < qtyVal) {
        showToast(`দুঃখিত! পর্যাপ্ত স্টক নেই। বর্তমান স্টক: ${selectedProd.stock} ${selectedProd.uom}`, 'warning');
        return;
      }

      const uniqueSlsId = `SLS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const totVal = qtyVal * selectedProd.salesPrice;
      const costTotal = qtyVal * selectedProd.costPrice;
      const newSls = {
        id: uniqueSlsId,
        date: new Date().toISOString().split('T')[0],
        productId: selectedProd.id,
        productName: selectedProd.name,
        quantity: qtyVal,
        unitPrice: selectedProd.salesPrice,
        total: totVal,
        costPrice: selectedProd.costPrice,
        profit: totVal - costTotal,
        operator: currentUser?.username || 'system'
      };

      setSales(prev => [newSls, ...prev]);

      setProducts(prev => prev.map(p => {
        if (p.id === selectedProd.id) {
          return { ...p, stock: p.stock - qtyVal };
        }
        return p;
      }));

      showToast('বিক্রয় এন্ট্রি সফলভাবে সম্পন্ন হয়েছে!');
    }

    setSelProduct('');
    setSelQty('');
  };

  const handleEditSalesClick = (s) => {
    if (!checkPermission('canUpdateSales')) return;
    setEditingSales(s.id);
    setSelProduct(s.productId);
    setSelQty(s.quantity.toString());
  };

  const handleDeleteSales = (sId) => {
    if (!checkPermission('canDeleteSales')) return;
    
    const salesItem = sales.find(s => s.id === sId);
    if (!salesItem) return;

    setProducts(prev => prev.map(p => {
      if (p.id === salesItem.productId) {
        return { ...p, stock: p.stock + salesItem.quantity };
      }
      return p;
    }));

    setSales(prev => prev.filter(s => s.id !== sId));
    showToast('বিক্রয় রেকর্ড সফলভাবে ডিলিট করা হয়েছে।', 'success');
  };

  const handleAddReturn = (e) => {
    e.preventDefault();
    if (!retProduct || !retQty || !retPrice || !retReason) {
      showToast('সবগুলো ফিল্ড সঠিকভাবে পূরণ করুন!', 'error');
      return;
    }

    const qtyVal = parseInt(retQty);
    const priceVal = parseFloat(retPrice);
    const selectedProd = products.find(p => p.id === retProduct);

    if (!selectedProd) {
      showToast('প্রোডাক্ট পাওয়া যায়নি!', 'error');
      return;
    }

    if (isNaN(qtyVal) || qtyVal <= 0 || isNaN(priceVal) || priceVal <= 0) {
      showToast('সঠিক পজিটিভ সংখ্যা প্রদান করুন!', 'error');
      return;
    }

    if (editingReturn) {
      if (!checkPermission('canUpdateReturn')) return;

      const originalReturn = returns.find(r => r.id === editingReturn);
      if (originalReturn) {
        setProducts(prev => prev.map(p => {
          if (p.id === originalReturn.productId) {
            if (originalReturn.type === 'Sales Return') {
              return { ...p, stock: Math.max(0, p.stock - originalReturn.quantity) };
            } else {
              return { ...p, stock: p.stock + originalReturn.quantity };
            }
          }
          return p;
        }));
      }

      setReturns(prev => prev.map(r => {
        if (r.id === editingReturn) {
          return {
            ...r,
            type: retType,
            productId: selectedProd.id,
            productName: selectedProd.name,
            quantity: qtyVal,
            unitPrice: priceVal,
            total: qtyVal * priceVal,
            reason: retReason,
            operator: currentUser?.username || 'system'
          };
        }
        return r;
      }));

      setProducts(prev => prev.map(p => {
        if (p.id === selectedProd.id) {
          if (retType === 'Sales Return') {
            return { ...p, stock: p.stock + qtyVal };
          } else {
            return { ...p, stock: Math.max(0, p.stock - qtyVal) };
          }
        }
        return p;
      }));

      showToast('রিটার্ন রেকর্ড সফলভাবে আপডেট করা হয়েছে!');
      setEditingReturn(null);
    } else {
      if (retType === 'Purchase Return' && selectedProd.stock < qtyVal) {
        showToast(`স্টকে পর্যাপ্ত পরিমাণ নেই! বর্তমান স্টক: ${selectedProd.stock} ${selectedProd.uom}`, 'warning');
        return;
      }

      const uniqueRetId = `RET-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const newRet = {
        id: uniqueRetId,
        date: new Date().toISOString().split('T')[0],
        type: retType,
        productId: selectedProd.id,
        productName: selectedProd.name,
        quantity: qtyVal,
        unitPrice: priceVal,
        total: qtyVal * priceVal,
        reason: retReason,
        operator: currentUser?.username || 'system'
      };

      setReturns(prev => [newRet, ...prev]);

      setProducts(prev => prev.map(p => {
        if (p.id === selectedProd.id) {
          if (retType === 'Sales Return') {
            return { ...p, stock: p.stock + qtyVal };
          } else {
            return { ...p, stock: Math.max(0, p.stock - qtyVal) };
          }
        }
        return p;
      }));

      showToast('নতুন রিটার্ন এন্ট্রি সম্পন্ন হয়েছে!');
    }

    setRetProduct('');
    setRetQty('');
    setRetPrice('');
    setRetReason('');
  };

  const handleEditReturnClick = (r) => {
    if (!checkPermission('canUpdateReturn')) return;
    setEditingReturn(r.id);
    setRetType(r.type);
    setRetProduct(r.productId);
    setRetQty(r.quantity.toString());
    setRetPrice(r.unitPrice.toString());
    setRetReason(r.reason);
  };

  const handleDeleteReturn = (rId) => {
    if (!checkPermission('canDeleteReturn')) return;
    
    const retItem = returns.find(r => r.id === rId);
    if (!retItem) return;

    const prodItem = products.find(p => p.id === retItem.productId);
    if (retItem.type === 'Sales Return' && prodItem && prodItem.stock < retItem.quantity) {
      showToast(`ডিলিট করা সম্ভব নয়! কারণ স্টক ইতিমধ্যে কমে গেছে।`, 'warning');
      return;
    }

    if (prodItem) {
      setProducts(prev => prev.map(p => {
        if (p.id === prodItem.id) {
          if (retItem.type === 'Sales Return') {
            return { ...p, stock: p.stock - retItem.quantity };
          } else {
            return { ...p, stock: p.stock + retItem.quantity };
          }
        }
        return p;
      }));
    }

    setReturns(prev => prev.filter(r => r.id !== rId));
    showToast('রিটার্ন রেকর্ড সফলভাবে ডিলিট করা হয়েছে।', 'success');
  };

  const handleCreateOperator = (e) => {
    e.preventDefault();
    if (!newOpName || !newOpUsername || !newOpPassword) {
      showToast('সবগুলো ফিল্ড পূরণ করুন!', 'error');
      return;
    }

    const cleanUsername = newOpUsername.trim().toLowerCase();
    if (operators.some(op => op.username.toLowerCase() === cleanUsername) || cleanUsername === 'admin') {
      showToast('এই ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হচ্ছে!', 'error');
      return;
    }

    const newOp = {
      name: newOpName.trim(),
      username: cleanUsername,
      password: newOpPassword,
      permissions: { ...newOpPerms }
    };

    setOperators(prev => [...prev, newOp]);
    showToast('নতুন অপারেটর সফলভাবে তৈরি হয়েছে!');
    
    setNewOpName('');
    setNewOpUsername('');
    setNewOpPassword('');
    setNewOpPerms({
      canUpdatePurchase: false, canDeletePurchase: false,
      canUpdateSales: false, canDeleteSales: false,
      canUpdateReturn: false, canDeleteReturn: false
    });
  };

  const handleDeleteOperator = (username) => {
    setOperators(prev => prev.filter(op => op.username !== username));
    showToast('অপারেটর অ্যাকাউন্ট ডিলিট করা হয়েছে।');
  };

  const handleSelectBarcodeProduct = (pId) => {
    const prod = products.find(p => p.id === pId);
    if (prod) {
      setSelectedBarcodeProd(prod);
      const calculatedVal = Math.round(prod.costPrice * (1 + parseFloat(pricingProfitPercent) / 100));
      setCustomSalesPrice(calculatedVal.toString());
    }
  };

  const handleUpdateSalesPrice = () => {
    if (!selectedBarcodeProd) return;
    const finalPrice = parseFloat(customSalesPrice);
    if (isNaN(finalPrice) || finalPrice <= 0) {
      showToast('অনুগ্রহ করে সঠিক বিক্রয় মূল্য দিন!', 'error');
      return;
    }

    setProducts(prev => prev.map(p => {
      if (p.id === selectedBarcodeProd.id) {
        return { ...p, salesPrice: finalPrice };
      }
      return p;
    }));

    setSelectedBarcodeProd(prev => ({ ...prev, salesPrice: finalPrice }));
    showToast('বিক্রয় মূল্য সফলভাবে আপডেট করা হয়েছে!');
  };

  const isWithinDate = (targetDate) => {
    return targetDate >= repStartDate && targetDate <= repEndDate;
  };

  const filteredPurchases = purchases.filter(p => isWithinDate(p.date));
  const filteredSales = sales.filter(s => isWithinDate(s.date));
  const filteredReturns = returns.filter(r => isWithinDate(r.date));

  const totalPurchaseCost = filteredPurchases.reduce((acc, curr) => acc + curr.total, 0);
  const totalSalesRevenue = filteredSales.reduce((acc, curr) => acc + curr.total, 0);
  const totalSalesProfit = filteredSales.reduce((acc, curr) => acc + curr.profit, 0);
  const totalStockWorth = products.reduce((acc, curr) => acc + (curr.stock * curr.costPrice), 0);

  const triggerPrint = (type, data) => {
    setPrintContent({ type, data, date: new Date().toLocaleDateString('bn-BD') });
    setShowPrintModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      
      {/* Dynamic Toast System */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 p-4 rounded-xl shadow-2xl border transition-all duration-300 transform scale-100 ${
          toast.type === 'error' ? 'bg-red-950/90 border-red-500 text-red-200' :
          toast.type === 'warning' ? 'bg-amber-950/90 border-amber-500 text-amber-200' :
          'bg-emerald-950/90 border-emerald-500 text-emerald-200'
        }`}>
          <div className="h-2 w-2 rounded-full animate-ping bg-current" />
          <p className="text-sm font-semibold">{toast.message}</p>
        </div>
      )}

      {/* Permission Security Guard Modal */}
      {permissionAlert && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-red-500 max-w-md w-full p-6 rounded-2xl shadow-2xl relative">
            <div className="flex items-center gap-3 text-red-400 mb-4">
              <AlertTriangle size={32} />
              <h3 className="text-xl font-bold">অ্যাক্সেস প্রত্যাখ্যান করা হয়েছে!</h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-sm mb-6">
              দুঃখিত <strong className="text-white">{permissionAlert.operator}</strong>, আপনার এই কাজটি সম্পন্ন করার জন্য উপযুক্ত অনুমতি নেই। দয়া করে সিস্টেমে অ্যাক্সেসের জন্য এডমিনের সাথে যোগাযোগ করুন।
            </p>
            <button 
              onClick={() => setPermissionAlert(null)}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-xl transition duration-150"
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      )}

      {/* Quick Add UOM Modal */}
      {showQuickUomModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAddUom} className="bg-slate-900 border border-slate-700 max-w-sm w-full p-6 rounded-2xl shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
                <Plus size={20} /> নতুন পরিমাপের একক (UOM)
              </h3>
              <button type="button" onClick={() => setShowQuickUomModal(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">এককের নাম (যেমন: কার্টন, ডজন, গজ)</label>
              <input 
                type="text"
                required
                value={newUomName}
                onChange={(e) => setNewUomName(e.target.value)}
                placeholder="উদাঃ গজ (Yard)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="flex gap-3">
              <button 
                type="button" 
                onClick={() => setShowQuickUomModal(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 py-2.5 rounded-xl text-slate-300 font-semibold"
              >
                বাতিল
              </button>
              <button 
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 py-2.5 rounded-xl text-white font-semibold"
              >
                যুক্ত করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printing Modal */}
      {showPrintModal && printContent && (
        <div className="fixed inset-0 bg-slate-950/90 z-50 overflow-y-auto p-4 flex justify-center items-start">
          <div className="my-8 max-w-sm w-full bg-white text-slate-950 p-6 rounded-lg shadow-2xl relative border-t-8 border-emerald-600">
            <button 
              onClick={() => setShowPrintModal(false)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full text-slate-800 transition duration-150 print:hidden"
            >
              <X size={20} />
            </button>
            
            {/* Header Identity */}
            <div className="text-center pb-4 mb-4 border-b border-dashed border-slate-300">
              <span className="text-4xl">{storeSettings.logo}</span>
              <h2 className="text-xl font-black mt-2 tracking-wide uppercase">{storeSettings.companyName}</h2>
              <p className="text-xs text-slate-600 mt-1">{storeSettings.companyDetails}</p>
              <div className="bg-slate-100 text-slate-800 text-[10px] py-1 px-2.5 rounded-full inline-block font-mono font-bold mt-2">
                মেমো আইডি: {printContent.data.id}
              </div>
            </div>

            {/* Receipt details */}
            <div className="text-xs space-y-1 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">তারিখ:</span>
                <span className="font-semibold">{printContent.data.date || printContent.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">মডিউল টাইপ:</span>
                <span className="font-semibold bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                  {printContent.type === 'purchase' ? 'ক্রয় রশিদ (Purchase)' : 
                   printContent.type === 'sales' ? 'বিক্রয় মেমো (Sales)' : 'রিটার্ন রশিদ (Return)'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">অপারেটর:</span>
                <span className="font-semibold text-slate-800">@{printContent.data.operator}</span>
              </div>
            </div>

            {/* Bill Table */}
            <table className="w-full text-xs text-left border-collapse mb-6">
              <thead>
                <tr className="border-b-2 border-dashed border-slate-300 text-slate-700 font-bold">
                  <th className="py-2">আইটেম বিবরণী</th>
                  <th className="py-2 text-right">পরিমাণ</th>
                  <th className="py-2 text-right">মূল্য</th>
                  <th className="py-2 text-right">মোট</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-dashed border-slate-200">
                  <td className="py-2 font-medium max-w-[140px] truncate">{printContent.data.productName}</td>
                  <td className="py-2 text-right font-mono">{printContent.data.quantity}</td>
                  <td className="py-2 text-right font-mono">৳{printContent.data.unitPrice}</td>
                  <td className="py-2 text-right font-mono font-bold">৳{printContent.data.total}</td>
                </tr>
              </tbody>
            </table>

            {/* Calculations totals */}
            <div className="border-t border-dashed border-slate-300 pt-3 mb-6 space-y-1.5 text-xs">
              <div className="flex justify-between text-sm font-black">
                <span>সর্বমোট বিল (Net Total):</span>
                <span>৳{printContent.data.total}</span>
              </div>
            </div>

            {/* Footer Signatures */}
            <div className="grid grid-cols-2 gap-4 pt-8 text-center text-[10px]">
              {storeSettings.signatures.map((sig, idx) => (
                <div key={idx} className="border-t border-slate-300 pt-2 text-slate-500 font-semibold uppercase italic">
                  {sig}
                </div>
              ))}
            </div>

            {/* Bottom Slogan */}
            <div className="text-center pt-6 mt-6 border-t border-dashed border-slate-200">
              <p className="text-[10px] text-slate-500 italic">ব্যবসায়িক সেবা গ্রহনের জন্য আপনাকে ধন্যবাদ!</p>
              <p className="text-[9px] text-slate-400 mt-1">সিস্টেম জেনারেটেড ডিজিটাল স্লিপ।</p>
            </div>

            {/* Action print button */}
            <div className="mt-6 flex gap-3 print:hidden">
              <button 
                onClick={() => window.print()}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-2 shadow-lg"
              >
                <Printer size={18} /> প্রিন্ট করুন
              </button>
              <button 
                onClick={() => setShowPrintModal(false)}
                className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2.5 px-4 rounded-xl transition duration-150 text-center"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- LOGIN BLOCK ----------------- */}
      {!isLoggedIn ? (
        <div className="flex-1 flex flex-col justify-center items-center p-4 bg-slate-950 relative overflow-hidden">
          {/* Neon style backgrounds */}
          <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />

          <div className="max-w-md w-full relative z-10">
            {/* Branding header */}
            <div className="text-center mb-8 animate-fade-in">
              <div className="w-20 h-20 bg-emerald-950 border border-emerald-500/30 rounded-3xl flex items-center justify-center mx-auto shadow-2xl mb-4 text-4xl">
                🌿
              </div>
              <h1 className="text-3xl font-black bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                কাঁঠালপাতা ইআরপি
              </h1>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
                Secure Android-Style Web POS System
              </p>
            </div>

            {/* Login panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-4">
                <Lock size={18} className="text-emerald-400" /> সিকিউর লগইন করুন
              </h2>

              {loginError && (
                <div className="mb-4 bg-red-950/80 border border-red-500 text-red-200 text-xs py-2.5 px-3 rounded-xl flex items-center gap-2">
                  <AlertTriangle size={16} />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">ইউজারনেম (Username)</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 text-slate-500" size={16} />
                    <input 
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder="Username"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition duration-150"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">পাসওয়ার্ড (Password)</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3.5 text-slate-500" size={16} />
                    <input 
                      type={showPassword ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition duration-150"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-emerald-950 transition duration-150 mt-2 text-sm"
                >
                  প্রবেশ করুন
                </button>
              </form>

              {/* Quick Login Assist panel */}
              <div className="mt-6 pt-6 border-t border-slate-800/60">
                <p className="text-center text-[10px] text-slate-500 font-semibold tracking-wide uppercase mb-3">কুইক ডেমো লগইন অ্যাসিস্ট</p>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => handleQuickLogin('admin')}
                    className="bg-slate-950 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/30 text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 text-emerald-400 font-bold transition duration-150"
                  >
                    <Shield size={14} /> 👤 এডমিন
                  </button>
                  <button 
                    onClick={() => handleQuickLogin('operator')}
                    className="bg-slate-950 hover:bg-teal-950/40 border border-slate-800 hover:border-teal-500/30 text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 text-teal-400 font-bold transition duration-150"
                  >
                    <UserCheck size={14} /> 👥 অপারেটর
                  </button>
                </div>
              </div>
            </div>
            
            <p className="text-center text-[10px] text-slate-600 mt-6 italic">© ২০২৬ কাঁঠালপাতা - সর্বস্বত্ব সংরক্ষিত।</p>
          </div>
        </div>
      ) : (
        /* ----------------- PRIVATE MODULES BLOCK ----------------- */
        <div className="flex-1 flex flex-col md:flex-row">
          
          {/* Left Navigation bar designed specifically like android sliding tab-bar */}
          <aside className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between shrink-0">
            <div>
              {/* Header Profile details */}
              <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{storeSettings.logo}</span>
                  <div>
                    <h3 className="text-xs font-black truncate max-w-[120px] text-slate-200">{storeSettings.companyName}</h3>
                    <p className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      @{currentUser?.username}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="bg-slate-950 text-red-400 hover:text-red-300 hover:bg-red-950/40 p-2 rounded-xl transition duration-150 border border-slate-800"
                  title="লগআউট"
                >
                  <LogOut size={16} />
                </button>
              </div>

              {/* Module select routes */}
              <nav className="p-3 space-y-1.5">
                {[
                  { id: 'purchase', name: 'ক্রয় (Purchase)', icon: <ShoppingBag size={18} /> },
                  { id: 'sales', name: 'বিক্রয় (Sales)', icon: <ShoppingCart size={18} /> },
                  { id: 'return', name: 'রিটার্ন (Return)', icon: <RotateCcw size={18} /> },
                  { id: 'pricing', name: 'বারকোড ও প্রাইসিং', icon: <Barcode size={18} /> },
                  { id: 'reports', name: 'প্রতিবেদন (Reports)', icon: <FileText size={18} /> },
                  { id: 'admin', name: 'এডমিন সেটিংস', icon: <Settings size={18} /> }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setEditingPurchase(null);
                      setEditingSales(null);
                      setEditingReturn(null);
                    }}
                    className={`w-full text-left py-3 px-4 rounded-xl flex items-center gap-3.5 text-xs font-bold transition duration-150 ${
                      activeTab === tab.id 
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-slate-950/50' 
                        : 'text-slate-400 hover:bg-slate-950/50 hover:text-slate-100'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.name}</span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Quick Stats overview cards on bottom of sidebar */}
            <div className="hidden md:block p-4 m-3 bg-slate-950 border border-slate-800 rounded-2xl">
              <div className="text-[9px] uppercase tracking-wider text-slate-500 font-bold mb-1">স্টক ভ্যালুয়েশন</div>
              <div className="text-base font-black text-emerald-400 font-mono">৳{totalStockWorth.toLocaleString('en-IN')}</div>
              <div className="text-[9px] text-slate-500 mt-1">মোট রেজিস্টার্ড প্রোডাক্ট: {products.length}</div>
            </div>
          </aside>

          {/* Main workspace container */}
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">
            
            {/* Tab header area displaying operating state */}
            <div className="mb-6 flex justify-between items-center bg-slate-900 border border-slate-800 px-5 py-4 rounded-2xl">
              <div>
                <h1 className="text-xl font-extrabold text-slate-100 flex items-center gap-2">
                  {activeTab === 'purchase' && <><ShoppingBag className="text-emerald-400" /> প্রোডাক্ট ক্রয় এন্ট্রি মডিউল</>}
                  {activeTab === 'sales' && <><ShoppingCart className="text-teal-400" /> পিওএস বিক্রয় মডিউল</>}
                  {activeTab === 'return' && <><RotateCcw className="text-amber-400" /> রিটার্ন ও এক্সচেঞ্জ সেন্টার</>}
                  {activeTab === 'pricing' && <><Barcode className="text-violet-400" /> বারকোড লেবেল ও প্রাইসিং সেটিংস</>}
                  {activeTab === 'reports' && <><FileText className="text-indigo-400" /> ইনভেন্টরি ও লাভ-ক্ষতি প্রতিবেদন</>}
                  {activeTab === 'admin' && <><Settings className="text-slate-400" /> এডমিন কন্ট্রোল প্যানেল</>}
                </h1>
                <p className="text-xs text-slate-400 mt-1">সঠিক তথ্য ইনপুট দিয়ে ব্যবসার হিসাব রাখুন</p>
              </div>
              <div className="hidden sm:flex items-center gap-3">
                <span className="text-[10px] bg-emerald-950 border border-emerald-500/20 px-2.5 py-1.5 rounded-full text-emerald-400 font-bold uppercase tracking-wide">
                  {currentUser?.role === 'admin' ? '👑 Admin Mode' : '🛡️ Operator View'}
                </span>
              </div>
            </div>

            {/* ----------------- Tab 1: PURCHASE (ক্রয়) ----------------- */}
            {activeTab === 'purchase' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Enter Purchase details form */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl h-fit">
                    <h2 className="text-sm font-bold text-slate-200 mb-4 flex items-center justify-between">
                      <span>{editingPurchase ? '✏️ ক্রয় এন্ট্রি এডিট করুন' : '➕ নতুন ক্রয় ভাউচার এন্ট্রি'}</span>
                      {editingPurchase && (
                        <button 
                          onClick={() => {
                            setEditingPurchase(null);
                            setPurProduct('');
                            setPurQty('');
                            setPurPrice('');
                          }}
                          className="text-[10px] bg-red-950 text-red-400 px-2.5 py-1 rounded-full border border-red-500/20"
                        >
                          এডিট বাতিল
                        </button>
                      )}
                    </h2>
                    
                    <form onSubmit={handleAddPurchase} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">প্রোডাক্টের নাম (Product Name)</label>
                        <input 
                          type="text"
                          required
                          value={purProduct}
                          onChange={(e) => setPurProduct(e.target.value)}
                          placeholder="উদাঃ মিনিকেট চাল, সরিষার তেল"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                          list="existing-purchasable-products"
                        />
                        <datalist id="existing-purchasable-products">
                          {products.map(p => <option key={p.id} value={p.name} />)}
                        </datalist>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1.5">পরিমাণ (Quantity)</label>
                          <input 
                            type="number"
                            required
                            min="1"
                            value={purQty}
                            onChange={(e) => setPurQty(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1.5">পরিমাপের একক (UOM)</label>
                          <div className="flex gap-1">
                            <select 
                              value={purUom}
                              onChange={(e) => setPurUom(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                            >
                              {uoms.map((unit) => (
                                <option key={unit} value={unit}>{unit}</option>
                              ))}
                            </select>
                            <button 
                              type="button"
                              onClick={() => setShowQuickUomModal(true)}
                              className="bg-slate-850 hover:bg-emerald-950/40 text-emerald-400 border border-slate-800 px-2 rounded-xl"
                              title="নতুন একক যোগ করুন"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">ইউনিট ক্রয়মূল্য (Cost Price / Unit)</label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-2.5 text-slate-500 font-bold text-xs">৳</span>
                          <input 
                            type="number"
                            required
                            min="1"
                            value={purPrice}
                            onChange={(e) => setPurPrice(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-7 pr-4 text-xs text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                          />
                        </div>
                      </div>

                      <div className="pt-2">
                        <button 
                          type="submit"
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-lg transition duration-150 text-xs flex items-center justify-center gap-1.5"
                        >
                          {editingPurchase ? 'আপডেট করুন (Update)' : 'পারসেস নিশ্চিত করুন'}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List of generated Purchases */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl lg:col-span-2">
                    <h2 className="text-sm font-bold text-slate-200 mb-4">ক্রয়কৃত পণ্যের ইতিহাস (Purchase Ledger)</h2>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase font-black">
                            <th className="pb-3 pl-2">তারিখ ও আইডি</th>
                            <th className="pb-3">প্রোডাক্ট বিবরণী</th>
                            <th className="pb-3 text-right">পরিমাণ</th>
                            <th className="pb-3 text-right">ইউনিট মূল্য</th>
                            <th className="pb-3 text-right">মোট ভ্যালু</th>
                            <th className="pb-3 text-center">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-xs">
                          {purchases.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="py-6 text-center text-slate-600 font-medium">কোনো পারসেস এন্ট্রি পাওয়া যায়নি!</td>
                            </tr>
                          ) : (
                            purchases.map((pur) => (
                              <tr key={pur.id} className="hover:bg-slate-950/30 transition">
                                <td className="py-3 pl-2">
                                  <span className="block font-semibold text-slate-300 font-mono">{pur.id}</span>
                                  <span className="block text-[10px] text-slate-500 font-mono">{pur.date}</span>
                                </td>
                                <td className="py-3">
                                  <span className="block font-medium text-white">{pur.productName}</span>
                                  <span className="block text-[10px] text-slate-500">অপারেটর: @{pur.operator}</span>
                                </td>
                                <td className="py-3 text-right font-mono text-slate-300">{pur.quantity}</td>
                                <td className="py-3 text-right font-mono text-slate-300">৳{pur.unitPrice}</td>
                                <td className="py-3 text-right font-mono text-emerald-400 font-bold">৳{pur.total}</td>
                                <td className="py-3">
                                  <div className="flex justify-center items-center gap-1">
                                    <button 
                                      onClick={() => triggerPrint('purchase', pur)}
                                      className="p-1.5 bg-slate-950 hover:bg-emerald-950/40 text-slate-400 hover:text-emerald-400 border border-slate-800 rounded-lg transition"
                                      title="রশিদ প্রিন্ট"
                                    >
                                      <Printer size={14} />
                                    </button>
                                    <button 
                                      onClick={() => handleEditPurchaseClick(pur)}
                                      className="p-1.5 bg-slate-950 hover:bg-teal-950/40 text-slate-400 hover:text-teal-400 border border-slate-800 rounded-lg transition"
                                      title="এডিট"
                                    >
                                      <Edit size={14} />
                                    </button>
                                    <button 
                                      onClick={() => handleDeletePurchase(pur.id)}
                                      className="p-1.5 bg-slate-950 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-800 rounded-lg transition"
                                      title="ডিলিট"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* ----------------- Tab 2: SALES (বিক্রয়) ----------------- */}
            {activeTab === 'sales' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Enter Sales invoice details */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl h-fit">
                    <h2 className="text-sm font-bold text-slate-200 mb-4 flex items-center justify-between">
                      <span>{editingSales ? '✏️ বিক্রয় মেমো এডিট করুন' : '🛒 নতুন ক্যাশ মেমো এন্ট্রি'}</span>
                      {editingSales && (
                        <button 
                          onClick={() => {
                            setEditingSales(null);
                            setSelProduct('');
                            setSelQty('');
                          }}
                          className="text-[10px] bg-red-950 text-red-400 px-2.5 py-1 rounded-full border border-red-500/20"
                        >
                          এডিট বাতিল
                        </button>
                      )}
                    </h2>
                    
                    <form onSubmit={handleAddSales} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">বিক্রয়যোগ্য আইটেম (Select Product)</label>
                        <select 
                          required
                          value={selProduct}
                          onChange={(e) => setSelProduct(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500"
                        >
                          <option value="">প্রোডাক্ট সিলেক্ট করুন...</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (স্টক: {p.stock} | মূল্য: ৳{p.salesPrice})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">বিক্রয়ের পরিমাণ (Quantity)</label>
                        <input 
                          type="number"
                          required
                          min="1"
                          value={selQty}
                          onChange={(e) => setSelQty(e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500 font-mono"
                        />
                      </div>

                      {/* Display calculations summary in realtime */}
                      {selProduct && selQty && (
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 text-xs">
                          {(() => {
                            const match = products.find(p => p.id === selProduct);
                            if (match) {
                              const totalCostVal = match.salesPrice * parseInt(selQty || 0);
                              return (
                                <>
                                  <div className="flex justify-between text-slate-400">
                                    <span>ইউনিট রেট:</span>
                                    <span className="font-mono text-white">৳{match.salesPrice} /{match.uom}</span>
                                  </div>
                                  <div className="flex justify-between text-slate-400 border-t border-slate-900 pt-1 mt-1 font-bold text-sm">
                                    <span className="text-teal-400">টোটাল বিল:</span>
                                    <span className="font-mono text-white">৳{totalCostVal}</span>
                                  </div>
                                </>
                              );
                            }
                            return null;
                          })()}
                        </div>
                      )}

                      <div className="pt-2">
                        <button 
                          type="submit"
                          className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl shadow-lg transition duration-150 text-xs flex items-center justify-center gap-1.5"
                        >
                          {editingSales ? 'মেমো আপডেট করুন' : 'বিক্রয় নিশ্চিত করুন (POS)'}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List of Sales receipts */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl lg:col-span-2">
                    <h2 className="text-sm font-bold text-slate-200 mb-4">আজকের বিক্রয় তালিকা (Sales History)</h2>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase font-black">
                            <th className="pb-3 pl-2">আইডি ও মেমো</th>
                            <th className="pb-3">প্রোডাক্টের বিবরণ</th>
                            <th className="pb-3 text-right">পরিমাণ</th>
                            <th className="pb-3 text-right">রেট</th>
                            <th className="pb-3 text-right">টোটাল বিল</th>
                            <th className="pb-3 text-center">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-xs">
                          {sales.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="py-6 text-center text-slate-600 font-medium">আজকে এখনো কোনো বিক্রয় সম্পন্ন হয়নি!</td>
                            </tr>
                          ) : (
                            sales.map((sls) => (
                              <tr key={sls.id} className="hover:bg-slate-950/30 transition">
                                <td className="py-3 pl-2">
                                  <span className="block font-semibold text-slate-300 font-mono">{sls.id}</span>
                                  <span className="block text-[10px] text-slate-500 font-mono">{sls.date}</span>
                                </td>
                                <td className="py-3">
                                  <span className="block font-medium text-white">{sls.productName}</span>
                                  <span className="block text-[10px] text-slate-500">বিক্রয়কর্মী: @{sls.operator}</span>
                                </td>
                                <td className="py-3 text-right font-mono text-slate-300">{sls.quantity}</td>
                                <td className="py-3 text-right font-mono text-slate-300">৳{sls.unitPrice}</td>
                                <td className="py-3 text-right font-mono text-teal-400 font-bold">৳{sls.total}</td>
                                <td className="py-3">
                                  <div className="flex justify-center items-center gap-1">
                                    <button 
                                      onClick={() => triggerPrint('sales', sls)}
                                      className="p-1.5 bg-slate-950 hover:bg-emerald-950/40 text-slate-400 hover:text-emerald-400 border border-slate-800 rounded-lg transition"
                                      title="রশিদ প্রিন্ট"
                                    >
                                      <Printer size={14} />
                                    </button>
                                    <button 
                                      onClick={() => handleEditSalesClick(sls)}
                                      className="p-1.5 bg-slate-950 hover:bg-teal-950/40 text-slate-400 hover:text-teal-400 border border-slate-800 rounded-lg transition"
                                      title="এডিট"
                                    >
                                      <Edit size={14} />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteSales(sls.id)}
                                      className="p-1.5 bg-slate-950 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-800 rounded-lg transition"
                                      title="ডিলিট"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* ----------------- Tab 3: RETURN (রিটার্ন ও এক্সচেঞ্জ) ----------------- */}
            {activeTab === 'return' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Enter return details form */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl h-fit">
                    <h2 className="text-sm font-bold text-slate-200 mb-4 flex items-center justify-between">
                      <span>{editingReturn ? '✏️ রিটার্ন ভাউচার এডিট করুন' : '🔄 রিটার্ন / এক্সচেঞ্জ ফর্ম'}</span>
                      {editingReturn && (
                        <button 
                          onClick={() => {
                            setEditingReturn(null);
                            setRetProduct('');
                            setRetQty('');
                            setRetPrice('');
                            setRetReason('');
                          }}
                          className="text-[10px] bg-red-950 text-red-400 px-2.5 py-1 rounded-full border border-red-500/20"
                        >
                          এডিট বাতিল
                        </button>
                      )}
                    </h2>
                    
                    <form onSubmit={handleAddReturn} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">রিটার্ন ক্যাটাগরি (Return Type)</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button 
                            type="button" 
                            onClick={() => setRetType('Sales Return')}
                            className={`py-2 px-3 text-xs font-bold rounded-xl border transition ${
                              retType === 'Sales Return' 
                                ? 'bg-amber-600/20 border-amber-500 text-amber-300' 
                                : 'bg-slate-950 border-slate-800 text-slate-500'
                            }`}
                          >
                            গ্রাহক ফেরত (Sales)
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setRetType('Purchase Return')}
                            className={`py-2 px-3 text-xs font-bold rounded-xl border transition ${
                              retType === 'Purchase Return' 
                                ? 'bg-amber-600/20 border-amber-500 text-amber-300' 
                                : 'bg-slate-950 border-slate-800 text-slate-500'
                            }`}
                          >
                            সাপ্লায়ার ফেরত (Pur)
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">প্রোডাক্ট নির্বাচন (Product)</label>
                        <select 
                          required
                          value={retProduct}
                          onChange={(e) => setRetProduct(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                        >
                          <option value="">প্রোডাক্ট সিলেক্ট করুন...</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (স্টক: {p.stock} {p.uom})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1.5">ফেরত পরিমাণ</label>
                          <input 
                            type="number"
                            required
                            min="1"
                            value={retQty}
                            onChange={(e) => setRetQty(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1.5">ইউনিট এডজাস্ট মূল্য</label>
                          <input 
                            type="number"
                            required
                            min="1"
                            value={retPrice}
                            onChange={(e) => setRetPrice(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">ফেরত দেওয়ার সুনির্দিষ্ট কারণ (Reason)</label>
                        <textarea 
                          required
                          value={retReason}
                          onChange={(e) => setRetReason(e.target.value)}
                          placeholder="প্যাকেট ত্রুটিপূর্ণ, মেয়াদ শেষ অথবা ড্যামেজ পণ্য..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 h-20"
                        />
                      </div>

                      <div className="pt-2">
                        <button 
                          type="submit"
                          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-xl shadow-lg transition duration-150 text-xs flex items-center justify-center gap-1.5"
                        >
                          {editingReturn ? 'রিটার্ন রেকর্ড আপডেট করুন' : 'রিটার্ন এন্ট্রি সম্পন্ন করুন'}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List of registered returns */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl lg:col-span-2">
                    <h2 className="text-sm font-bold text-slate-200 mb-4">রিটার্ন হিস্টোরি (Returned Ledger)</h2>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase font-black">
                            <th className="pb-3 pl-2">আইডি ও টাইপ</th>
                            <th className="pb-3">প্রোডাক্ট ও কারণ</th>
                            <th className="pb-3 text-right">পরিমাণ</th>
                            <th className="pb-3 text-right">এডজাস্ট মূল্য</th>
                            <th className="pb-3 text-right">মোট ফেরত</th>
                            <th className="pb-3 text-center">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-xs">
                          {returns.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="py-6 text-center text-slate-600 font-medium">কোনো রিটার্ন বা এক্সচেঞ্জ রেকর্ড পাওয়া যায়নি!</td>
                            </tr>
                          ) : (
                            returns.map((ret) => (
                              <tr key={ret.id} className="hover:bg-slate-950/30 transition">
                                <td className="py-3 pl-2">
                                  <span className="block font-semibold text-slate-300 font-mono">{ret.id}</span>
                                  <span className={`block text-[9px] font-bold px-1.5 py-0.5 rounded-full inline-block mt-1 ${
                                    ret.type === 'Sales Return' 
                                      ? 'bg-amber-950 border border-amber-500/20 text-amber-400' 
                                      : 'bg-indigo-950 border border-indigo-500/20 text-indigo-400'
                                  }`}>
                                    {ret.type === 'Sales Return' ? 'গ্রাহক ফেরত' : 'সাপ্লায়ার ফেরত'}
                                  </span>
                                </td>
                                <td className="py-3">
                                  <span className="block font-medium text-white">{ret.productName}</span>
                                  <span className="block text-[10px] text-red-400 italic">কারণ: {ret.reason}</span>
                                </td>
                                <td className="py-3 text-right font-mono text-slate-300">{ret.quantity}</td>
                                <td className="py-3 text-right font-mono text-slate-300">৳{ret.unitPrice}</td>
                                <td className="py-3 text-right font-mono text-amber-400 font-bold">৳{ret.total}</td>
                                <td className="py-3">
                                  <div className="flex justify-center items-center gap-1">
                                    <button 
                                      onClick={() => triggerPrint('return', ret)}
                                      className="p-1.5 bg-slate-950 hover:bg-emerald-950/40 text-slate-400 hover:text-emerald-400 border border-slate-800 rounded-lg transition"
                                      title="রশিদ প্রিন্ট"
                                    >
                                      <Printer size={14} />
                                    </button>
                                    <button 
                                      onClick={() => handleEditReturnClick(ret)}
                                      className="p-1.5 bg-slate-950 hover:bg-teal-950/40 text-slate-400 hover:text-teal-400 border border-slate-800 rounded-lg transition"
                                      title="এডিট"
                                    >
                                      <Edit size={14} />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteReturn(ret.id)}
                                      className="p-1.5 bg-slate-950 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-800 rounded-lg transition"
                                      title="ডিলিট"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* ----------------- Tab 4: BARCODE & SALES PRICING ----------------- */}
            {activeTab === 'pricing' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Item selector & calculator card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl h-fit">
                    <h2 className="text-sm font-bold text-slate-200 mb-4">লাভ হিসাব ও মূল্য নির্ধারণ (Sales Pricing Setup)</h2>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">প্রোডাক্ট সিলেক্ট করুন (Select Product)</label>
                        <select 
                          value={selectedBarcodeProd ? selectedBarcodeProd.id : ''}
                          onChange={(e) => handleSelectBarcodeProduct(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                        >
                          <option value="">বাছাই করুন...</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>

                      {selectedBarcodeProd && (
                        <div className="space-y-4 pt-2 border-t border-slate-800">
                          
                          {/* Financial Info labels */}
                          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                            <div>
                              <span className="text-slate-500 block">বর্তমান ক্রয়মূল্য:</span>
                              <span className="font-bold text-slate-200 font-mono">৳{selectedBarcodeProd.costPrice}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">বর্তমান বিক্রয়মূল্য:</span>
                              <span className="font-bold text-emerald-400 font-mono">৳{selectedBarcodeProd.salesPrice}</span>
                            </div>
                          </div>

                          {/* Profit Calculator */}
                          <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-1.5">লাভের মার্জিন (Markup %)</label>
                            <div className="flex gap-2">
                              {['10', '15', '20', '25', '30'].map(pct => (
                                <button
                                  key={pct}
                                  type="button"
                                  onClick={() => {
                                    setPricingProfitPercent(pct);
                                    const calc = Math.round(selectedBarcodeProd.costPrice * (1 + parseFloat(pct) / 100));
                                    setCustomSalesPrice(calc.toString());
                                  }}
                                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold font-mono transition ${
                                    pricingProfitPercent === pct 
                                      ? 'bg-violet-600 text-white' 
                                      : 'bg-slate-950 text-slate-400 border border-slate-800'
                                  }`}
                                >
                                  {pct}%
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Calculated Custom Price input */}
                          <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-1.5">নির্ধারিত বিক্রয় মূল্য (৳)</label>
                            <input 
                              type="number"
                              value={customSalesPrice}
                              onChange={(e) => setCustomSalesPrice(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 font-mono"
                            />
                            <p className="text-[10px] text-slate-500 mt-1 italic">
                              মোট আনুমানিক নিট প্রফিট: <span className="text-emerald-400 font-bold">৳{parseFloat(customSalesPrice || 0) - selectedBarcodeProd.costPrice}</span> প্রতি {selectedBarcodeProd.uom}
                            </p>
                          </div>

                          <button 
                            onClick={handleUpdateSalesPrice}
                            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-2.5 rounded-xl text-xs transition duration-150 shadow-md"
                          >
                            নতুন মূল্য আপডেট করুন
                          </button>

                        </div>
                      )}
                    </div>
                  </div>

                  {/* Render Visual Barcode Card */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl lg:col-span-2 flex flex-col justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-slate-200 mb-4">ভিজ্যুয়াল বারকোড জেনারেটর (Visual Barcode Sticker)</h2>
                      <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                        প্রোডাক্ট নির্বাচন করলেই নিচে স্বয়ংক্রিয়ভাবে কোম্পানির নাম, ঠিকানা এবং মূল্য সমন্বিত প্রিন্টযোগ্য বারকোড স্টিকার জেনারেট হবে। এটি আপনি বারকোড প্রিন্টার দিয়ে সরাসরি স্টিকারে প্রিন্ট করে প্রোডাক্ট প্যাকেজে লাগাতে পারবেন।
                      </p>
                    </div>

                    {selectedBarcodeProd ? (
                      <div className="bg-white text-slate-950 p-6 rounded-2xl border-2 border-dashed border-slate-300 max-w-sm mx-auto w-full text-center shadow-xl">
                        {/* Retail Sticker Header */}
                        <div className="pb-2 mb-3 border-b border-slate-200">
                          <h3 className="text-xs font-black uppercase tracking-wide text-emerald-700">{storeSettings.companyName}</h3>
                          <p className="text-[8px] text-slate-500 font-medium">{storeSettings.companyDetails}</p>
                        </div>

                        {/* Product details and price tag */}
                        <div className="text-xs font-bold text-slate-800 mb-4">{selectedBarcodeProd.name}</div>

                        {/* Generated Fake visual Barcode strips */}
                        <div className="mx-auto flex flex-col items-center justify-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                          <div className="flex justify-center items-stretch h-14 w-full max-w-[200px] mb-2 gap-1 px-1">
                            {[1,4,2,1,3,1,4,1,2,3,1,4,1,2,1,4,3,1,2,4,1,2,3].map((width, idx) => (
                              <div 
                                key={idx} 
                                className="bg-black" 
                                style={{ width: `${width}px` }} 
                              />
                            ))}
                          </div>
                          {/* Display product barcode as numbers */}
                          <div className="font-mono text-xs font-bold tracking-widest text-slate-700">{selectedBarcodeProd.barcode}</div>
                        </div>

                        {/* Price footer sticker */}
                        <div className="mt-4 flex justify-between items-center bg-slate-100 py-1.5 px-3 rounded-lg text-xs font-bold">
                          <span className="text-slate-600">মূল্য (Retail Price):</span>
                          <span className="text-emerald-700 font-mono text-sm">৳{selectedBarcodeProd.salesPrice}</span>
                        </div>

                        {/* Instant Print Tag Button */}
                        <button 
                          onClick={() => window.print()}
                          className="mt-4 w-full bg-slate-950 hover:bg-slate-800 text-white font-bold py-2 px-3 rounded-xl text-xs transition duration-150 print:hidden flex items-center justify-center gap-1.5"
                        >
                          <Printer size={14} /> লেবেল প্রিন্ট করুন
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-center items-center py-12 border-2 border-dashed border-slate-800/80 rounded-2xl">
                        <Barcode size={48} className="text-slate-700 mb-2.5 animate-pulse" />
                        <span className="text-xs text-slate-500 font-medium">বারকোড স্টিকার দেখতে প্রোডাক্ট সিলেক্ট করুন</span>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

            {/* ----------------- Tab 5: REPORTS (প্রতিবেদন) ----------------- */}
            {activeTab === 'reports' && (
              <div className="space-y-6">
                
                {/* Custom Date Filters bar */}
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-wrap gap-4 items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                    <Calendar size={16} className="text-indigo-400" />
                    <span>রিপোর্ট ফিল্টার করুন (তারিখ অনুযায়ী):</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500">শুরু:</span>
                      <input 
                        type="date"
                        value={repStartDate}
                        onChange={(e) => setRepStartDate(e.target.value)}
                        className="bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2 text-slate-300 focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500">শেষ:</span>
                      <input 
                        type="date"
                        value={repEndDate}
                        onChange={(e) => setRepEndDate(e.target.value)}
                        className="bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2 text-slate-300 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Analytical cards display */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
                    <div className="p-3.5 bg-emerald-950 text-emerald-400 rounded-xl">
                      <ShoppingBag size={24} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-bold uppercase">মোট ক্রয় ব্যয়</span>
                      <span className="text-lg font-black font-mono text-slate-200">৳{totalPurchaseCost}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
                    <div className="p-3.5 bg-teal-950 text-teal-400 rounded-xl">
                      <ShoppingCart size={24} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-bold uppercase">মোট বিক্রয় রেভিনিউ</span>
                      <span className="text-lg font-black font-mono text-slate-200">৳{totalSalesRevenue}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
                    <div className="p-3.5 bg-indigo-950 text-indigo-400 rounded-xl">
                      <TrendingUp size={24} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-bold uppercase">মোট নিট লাভ (Profit)</span>
                      <span className="text-lg font-black font-mono text-emerald-400">৳{totalSalesProfit}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
                    <div className="p-3.5 bg-violet-950 text-violet-400 rounded-xl">
                      <Package size={24} />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block font-bold uppercase">ইনভেন্টরি মূল্যায়ন</span>
                      <span className="text-lg font-black font-mono text-violet-400">৳{totalStockWorth}</span>
                    </div>
                  </div>
                </div>

                {/* Live Product wise detailed Stock report */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
                  <h2 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
                    <Package size={18} className="text-indigo-400" /> প্রোডাক্ট-ওয়াইজ স্টক তালিকা (Product Inventory Valuation)
                  </h2>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase font-black">
                          <th className="pb-3 pl-2">আইডি</th>
                          <th className="pb-3">প্রোডাক্টের নাম</th>
                          <th className="pb-3 text-right">ক্রয় মূল্য (Cost)</th>
                          <th className="pb-3 text-right">বিক্রয় মূল্য (Sell)</th>
                          <th className="pb-3 text-right">বর্তমান স্টক</th>
                          <th className="pb-3 text-right">স্টক ভ্যালু</th>
                          <th className="pb-3 text-center">অবস্থা (Status)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-xs">
                        {products.map((p) => {
                          const stockValue = p.stock * p.costPrice;
                          return (
                            <tr key={p.id} className="hover:bg-slate-950/30 transition">
                              <td className="py-3 pl-2 font-mono font-bold text-slate-400">{p.id}</td>
                              <td className="py-3 font-semibold text-white">{p.name}</td>
                              <td className="py-3 text-right font-mono">৳{p.costPrice}</td>
                              <td className="py-3 text-right font-mono text-emerald-400">৳{p.salesPrice}</td>
                              <td className="py-3 text-right font-mono font-bold text-slate-300">
                                {p.stock} <span className="text-[10px] text-slate-500">{p.uom}</span>
                              </td>
                              <td className="py-3 text-right font-mono text-indigo-400 font-bold">৳{stockValue}</td>
                              <td className="py-3 text-center">
                                {p.stock === 0 ? (
                                  <span className="bg-red-950/60 border border-red-500/20 text-red-400 px-2.5 py-0.5 rounded-full text-[9px] font-bold">আউট অফ স্টক</span>
                                ) : p.stock <= 10 ? (
                                  <span className="bg-amber-950/60 border border-amber-500/20 text-amber-400 px-2.5 py-0.5 rounded-full text-[9px] font-bold">সীমিত স্টক</span>
                                ) : (
                                  <span className="bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full text-[9px] font-bold">স্টক পর্যাপ্ত</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* ----------------- Tab 6: ADMIN SETTINGS (এডমিন প্যানেল) ----------------- */}
            {activeTab === 'admin' && (
              <div className="space-y-6 animate-fade-in">
                
                {/* 1. Brand Configuration Identity info */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                    <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
                      <Shield size={18} className="text-emerald-400" /> কোম্পানি এবং ব্র্যান্ড সেটিংস্
                    </h2>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">কোম্পানির নাম (Store Name)</label>
                        <input 
                          type="text"
                          value={storeSettings.companyName}
                          onChange={(e) => setStoreSettings({ ...storeSettings, companyName: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">ঠিকানা ও স্লোগান (Store Details)</label>
                        <input 
                          type="text"
                          value={storeSettings.companyDetails}
                          onChange={(e) => setStoreSettings({ ...storeSettings, companyDetails: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">কোম্পানির লোগো ইমোজি (Emoji/Logo Icon)</label>
                        <input 
                          type="text"
                          value={storeSettings.logo}
                          onChange={(e) => setStoreSettings({ ...storeSettings, logo: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      {/* Config printable signatures */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">প্রিন্ট রশিদ সিগনেচার সেটিংস্ (Signatures on printed memo)</label>
                        <div className="grid grid-cols-2 gap-3">
                          <input 
                            type="text"
                            value={storeSettings.signatures[0]}
                            onChange={(e) => {
                              const updatedSig = [...storeSettings.signatures];
                              updatedSig[0] = e.target.value;
                              setStoreSettings({ ...storeSettings, signatures: updatedSig });
                            }}
                            className="bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                            placeholder="সিগনেচার ১"
                          />
                          <input 
                            type="text"
                            value={storeSettings.signatures[1]}
                            onChange={(e) => {
                              const updatedSig = [...storeSettings.signatures];
                              updatedSig[1] = e.target.value;
                              setStoreSettings({ ...storeSettings, signatures: updatedSig });
                            }}
                            className="bg-slate-950 border border-slate-800 text-xs rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                            placeholder="সিগনেচার ২"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* UOM Management Panel */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
                    <h2 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
                      <Package size={18} className="text-emerald-400" /> UOM সেটিংস্ (পরিমাপের একক সমূহ)
                    </h2>

                    {/* Quick Add UOM Form */}
                    <form onSubmit={handleAddUom} className="flex gap-2">
                      <input 
                        type="text"
                        required
                        value={newUomName}
                        onChange={(e) => setNewUomName(e.target.value)}
                        placeholder="নতুন একক লিখুন (উদাঃ গ্রাম (g))"
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                      <button 
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 transition"
                      >
                        <Plus size={16} /> যোগ করুন
                      </button>
                    </form>

                    {/* UOM List Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 max-h-48 overflow-y-auto">
                      {uoms.map((unit) => (
                        <div key={unit} className="bg-slate-950 border border-slate-800 rounded-xl p-2 flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-300">{unit}</span>
                          <button 
                            type="button" 
                            onClick={() => handleDeleteUom(unit)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-950/40 p-1 rounded-lg transition"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 2. User Account and Authorizations module */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                  
                  {/* Register New Operator Account */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl h-fit">
                    <h2 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
                      <UserCheck size={18} className="text-teal-400" /> নতুন অপারেটর একাউন্ট তৈরি
                    </h2>

                    <form onSubmit={handleCreateOperator} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-1.5">কর্মীর পুরো নাম (Full Name)</label>
                        <input 
                          type="text"
                          required
                          value={newOpName}
                          onChange={(e) => setNewOpName(e.target.value)}
                          placeholder="উদাঃ আবির হোসাইন"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1.5">ইউজারনেম</label>
                          <input 
                            type="text"
                            required
                            value={newOpUsername}
                            onChange={(e) => setNewOpUsername(e.target.value)}
                            placeholder="abir123"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1.5">পাসওয়ার্ড</label>
                          <input 
                            type="password"
                            required
                            value={newOpPassword}
                            onChange={(e) => setNewOpPassword(e.target.value)}
                            placeholder="••••••"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500"
                          />
                        </div>
                      </div>

                      {/* Granular Module permissions selectors */}
                      <div className="pt-2 border-t border-slate-850 space-y-2">
                        <label className="block text-xs font-bold text-slate-400 mb-2">মডিউল পারমিশন (Module Permissions):</label>
                        
                        <div className="space-y-2 text-xs">
                          <label className="flex items-center gap-2.5 text-slate-300">
                            <input 
                              type="checkbox"
                              checked={newOpPerms.canUpdatePurchase}
                              onChange={(e) => setNewOpPerms({ ...newOpPerms, canUpdatePurchase: e.target.checked })}
                              className="accent-teal-500 h-4 w-4 rounded-md"
                            />
                            <span>ক্রয় ডেটা আপডেট (Update Purchase)</span>
                          </label>

                          <label className="flex items-center gap-2.5 text-slate-300">
                            <input 
                              type="checkbox"
                              checked={newOpPerms.canDeletePurchase}
                              onChange={(e) => setNewOpPerms({ ...newOpPerms, canDeletePurchase: e.target.checked })}
                              className="accent-teal-500 h-4 w-4 rounded-md"
                            />
                            <span>ক্রয় ডেটা ডিলিট (Delete Purchase)</span>
                          </label>

                          <label className="flex items-center gap-2.5 text-slate-300">
                            <input 
                              type="checkbox"
                              checked={newOpPerms.canUpdateSales}
                              onChange={(e) => setNewOpPerms({ ...newOpPerms, canUpdateSales: e.target.checked })}
                              className="accent-teal-500 h-4 w-4 rounded-md"
                            />
                            <span>বিক্রয় ডেটা আপডেট (Update Sales)</span>
                          </label>

                          <label className="flex items-center gap-2.5 text-slate-300">
                            <input 
                              type="checkbox"
                              checked={newOpPerms.canDeleteSales}
                              onChange={(e) => setNewOpPerms({ ...newOpPerms, canDeleteSales: e.target.checked })}
                              className="accent-teal-500 h-4 w-4 rounded-md"
                            />
                            <span>বিক্রয় ডেটা ডিলিট (Delete Sales)</span>
                          </label>

                          <label className="flex items-center gap-2.5 text-slate-300">
                            <input 
                              type="checkbox"
                              checked={newOpPerms.canUpdateReturn}
                              onChange={(e) => setNewOpPerms({ ...newOpPerms, canUpdateReturn: e.target.checked })}
                              className="accent-teal-500 h-4 w-4 rounded-md"
                            />
                            <span>রিটার্ন আপডেট (Update Return)</span>
                          </label>

                          <label className="flex items-center gap-2.5 text-slate-300">
                            <input 
                              type="checkbox"
                              checked={newOpPerms.canDeleteReturn}
                              onChange={(e) => setNewOpPerms({ ...newOpPerms, canDeleteReturn: e.target.checked })}
                              className="accent-teal-500 h-4 w-4 rounded-md"
                            />
                            <span>রিটার্ন ডিলিট (Delete Return)</span>
                          </label>
                        </div>
                      </div>

                      <button 
                        type="submit"
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl text-xs transition duration-150"
                      >
                        নতুন একাউন্ট যোগ করুন
                      </button>
                    </form>
                  </div>

                  {/* Active Registered Operator lists with access summaries */}
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl lg:col-span-2">
                    <h2 className="text-sm font-bold text-slate-200 mb-4">নিবন্ধিত কর্মীদের তালিকা (Operator Authorizations)</h2>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase font-black">
                            <th className="pb-3 pl-2">অপারেটর বিবরণ</th>
                            <th className="pb-3">ইউজারনেম ও পাসওয়ার্ড</th>
                            <th className="pb-3 text-center">অনুমতিসমূহ (Permissions summary)</th>
                            <th className="pb-3 text-center">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-xs">
                          {operators.map((op) => (
                            <tr key={op.username} className="hover:bg-slate-950/30 transition">
                              <td className="py-3.5 pl-2">
                                <span className="block font-bold text-white">{op.name}</span>
                                <span className="block text-[10px] text-emerald-400 font-semibold uppercase tracking-wider mt-0.5">রোল: স্টোর কর্মী</span>
                              </td>
                              <td className="py-3.5 font-mono">
                                <span className="block text-slate-300 text-[11px] font-bold">@{op.username}</span>
                                <span className="block text-[10px] text-slate-600 font-mono">পাসওয়ার্ড: {op.password}</span>
                              </td>
                              <td className="py-3.5">
                                <div className="flex flex-wrap justify-center gap-1 max-w-[280px] mx-auto">
                                  {op.permissions.canUpdatePurchase && <span className="bg-slate-950 text-slate-400 text-[9px] px-2 py-0.5 rounded-full font-bold">UP-PUR</span>}
                                  {op.permissions.canDeletePurchase && <span className="bg-slate-950 text-slate-400 text-[9px] px-2 py-0.5 rounded-full font-bold">DEL-PUR</span>}
                                  {op.permissions.canUpdateSales && <span className="bg-slate-950 text-slate-400 text-[9px] px-2 py-0.5 rounded-full font-bold">UP-SLS</span>}
                                  {op.permissions.canDeleteSales && <span className="bg-slate-950 text-slate-400 text-[9px] px-2 py-0.5 rounded-full font-bold">DEL-SLS</span>}
                                  {op.permissions.canUpdateReturn && <span className="bg-slate-950 text-slate-400 text-[9px] px-2 py-0.5 rounded-full font-bold">UP-RET</span>}
                                  {op.permissions.canDeleteReturn && <span className="bg-slate-950 text-slate-400 text-[9px] px-2 py-0.5 rounded-full font-bold">DEL-RET</span>}
                                  {!Object.values(op.permissions).some(Boolean) && <span className="text-slate-600 italic text-[10px]">কোনো পারমিশন নেই</span>}
                                </div>
                              </td>
                              <td className="py-3.5 text-center">
                                <button 
                                  onClick={() => handleDeleteOperator(op.username)}
                                  className="p-1.5 bg-slate-950 hover:bg-red-950 text-slate-400 hover:text-red-400 border border-slate-800 rounded-xl transition"
                                  title="কর্মীকে ডিলিট করুন"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </main>
        </div>
      )}

    </div>
  );
}