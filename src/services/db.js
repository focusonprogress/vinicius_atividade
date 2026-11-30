// Estrutura Firestore (compatível com uma futura Web API / site via firebase-admin):
// users/{uid}                    -> perfil e dados do negócio
// users/{uid}/products/{id}      -> produtos
// users/{uid}/sales/{id}         -> vendas (itens gravados com snapshot de preço/nome)
import {
  doc, setDoc, updateDoc, onSnapshot, collection, addDoc, deleteDoc,
  query, orderBy, where, serverTimestamp, Timestamp, writeBatch, increment,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const col = (uid, name) => collection(db, 'users', uid, name);

export const createProfile = (uid, data) =>
  setDoc(doc(db, 'users', uid), { ...data, phone: '', role: 'owner', createdAt: serverTimestamp() });
export const updateProfile = (uid, data) => updateDoc(doc(db, 'users', uid), data);
export const subscribeProfile = (uid, cb) =>
  onSnapshot(doc(db, 'users', uid), (s) => cb(s.exists() ? { id: s.id, ...s.data() } : null));

export const subscribeProducts = (uid, cb) =>
  onSnapshot(query(col(uid, 'products'), orderBy('name')), (s) =>
    cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
export const saveProduct = (uid, p) => {
  const data = { name: p.name, price: p.price, stock: p.stock, category: p.category || 'Geral', active: true };
  return p.id
    ? updateDoc(doc(db, 'users', uid, 'products', p.id), data)
    : addDoc(col(uid, 'products'), { ...data, createdAt: serverTimestamp() });
};
export const removeProduct = (uid, id) => deleteDoc(doc(db, 'users', uid, 'products', id));

// Registra a venda e baixa o estoque de forma atômica.
export async function createSale(uid, { items, payment }) {
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const batch = writeBatch(db);
  batch.set(doc(col(uid, 'sales')), {
    items: items.map(({ id, name, price, qty, category }) => ({
      productId: id, name, price, qty, category: category || 'Geral',
    })),
    total, payment, createdAt: serverTimestamp(),
  });
  items.forEach((i) => batch.update(doc(db, 'users', uid, 'products', i.id), { stock: increment(-i.qty) }));
  await batch.commit();
  return total;
}

export const subscribeSales = (uid, sinceDate, cb) =>
  onSnapshot(
    query(col(uid, 'sales'), where('createdAt', '>=', Timestamp.fromDate(sinceDate)), orderBy('createdAt', 'desc')),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data(), date: d.data().createdAt?.toDate() || new Date() }))));
