import { PRODUCTS, type Product, type ProductCategory } from '@/data/site';
import { api } from '@/lib/api';
export type PaymentMethod='Mobile Money (MTN / Telecel / AT)'|'Bank Card (Visa / Mastercard)'|'Bank Transfer';
export interface MarketplaceOrder { id:string; user_id:string; customer_email:string; product_id:string; product_name:string; category:string; amount_ghs:number; currency:'GHS'; payment_method:PaymentMethod; status:'pending'|'confirmed'|'delivered'|'cancelled'; payment_status?:'unverified'|'pending'|'successful'|'failed'|'abandoned'|'refunded'; notes?:string|null; created_at:string }
export interface CraftSubmission { id:string; owner_id?:string|null; name:string; category:ProductCategory; price_ghs:number; summary:string; image_url:string; badge?:string|null; creator_name?:string|null; deliverables?:string[]; craft_file_url?:string|null; is_active:boolean; created_at:string }
export interface ContactSubmissionRecord { id:string; request_type:string; name:string; email:string; discipline?:string|null; budget?:string|null; message:string; created_at:string }
type ApiProduct={id:string;name:string;category:ProductCategory;price_ghs:number|string;summary:string;image_url:string;badge?:string|null;creator_name?:string;deliverables?:string[];owner?:number|null;is_active:boolean;created_at:string;craft_file?:string|null};
const mapProduct=(r:ApiProduct):Product=>({id:r.id,name:r.name,category:r.category,price:Number(r.price_ghs),summary:r.summary,image:r.image_url,badge:r.badge||undefined,creatorName:r.creator_name||undefined,deliverables:r.deliverables||[]});
const mapCraft=(r:ApiProduct):CraftSubmission=>({id:r.id,owner_id:r.owner?String(r.owner):null,name:r.name,category:r.category,price_ghs:Number(r.price_ghs),summary:r.summary,image_url:r.image_url,badge:r.badge,creator_name:r.creator_name,deliverables:r.deliverables||[],craft_file_url:r.craft_file,is_active:r.is_active,created_at:r.created_at});
export async function fetchProducts():Promise<Product[]> { try {const rows=await api<ApiProduct[]>('/products/');return rows.length?rows.map(mapProduct):PRODUCTS;}catch{return PRODUCTS;} }
export async function uploadCraftAsset(_userId:string,file:File):Promise<string>{return URL.createObjectURL(file);}
export async function submitCreatorCraft(params:{userId:string;creatorName:string;name:string;category:ProductCategory;priceGhs:number;summary:string;deliverables:string[];coverFile?:File|null;craftFile?:File|null;publishImmediately?:boolean}):Promise<{craft:CraftSubmission;source:'django'}>{
 const body=new FormData(); body.set('name',params.name);body.set('category',params.category);body.set('price_ghs',String(params.priceGhs));body.set('summary',params.summary);body.set('creator_name',params.creatorName);
 params.deliverables.forEach(x=>body.append('deliverables',x));if(params.coverFile)body.set('cover',params.coverFile);if(params.craftFile)body.set('craft_file',params.craftFile);
 const row=await api<ApiProduct>('/crafts/',{method:'POST',body});return {craft:mapCraft(row),source:'django'};
}
export async function fetchUserCrafts(_userId:string):Promise<CraftSubmission[]>{return (await api<ApiProduct[]>('/my/crafts/')).map(mapCraft);}
export async function fetchAllCraftsForAdmin():Promise<CraftSubmission[]>{return (await api<ApiProduct[]>('/admin/products/')).map(mapCraft);}
export async function toggleCraftApproval(id:string,isActive:boolean):Promise<void>{await api(`/admin/products/${id}/approval/`,{method:'PATCH',body:JSON.stringify({is_active:isActive})});}
export async function fetchAllOrdersForAdmin():Promise<MarketplaceOrder[]>{return api('/orders/');}
export async function updateOrderStatus(orderId:string,status:MarketplaceOrder['status']):Promise<void>{await api(`/admin/orders/${orderId}/status/`,{method:'PATCH',body:JSON.stringify({status})});}
export async function fetchContactSubmissionsForAdmin():Promise<ContactSubmissionRecord[]>{return api('/admin/enquiries/');}
export async function createOrder(_params:any):Promise<never>{throw new Error('Orders are created securely by the Django payment initialization endpoint.');}
export async function fetchUserOrders(_userId:string):Promise<MarketplaceOrder[]>{return api('/orders/');}
