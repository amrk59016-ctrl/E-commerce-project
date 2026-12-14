import express from 'express';
import mongoose from 'mongoose';
import { randomBytes, scryptSync, timingSafeEqual, randomUUID, createHash } from 'node:crypto';
import { products as seed } from '../src/data/products.js';

const { Schema } = mongoose;
const options = { versionKey: false };
const User = mongoose.model('User', new Schema({ id:{type:String,unique:true}, email:{type:String,unique:true}, name:String, password:String, role:{type:String,enum:['admin','customer'],default:'customer'}, address:{type:String,default:''} },options));
const Session = mongoose.model('Session',new Schema({ token:{type:String,unique:true}, userId:String, expires:{type:Date,index:{expires:0}} },options));
const Product = mongoose.model('Product',new Schema({id:{type:String,unique:true},data:Schema.Types.Mixed},options));
const orderSchema=new Schema({id:{type:String,unique:true},userId:{type:String,index:true},data:Schema.Types.Mixed},options);
orderSchema.index({'data.orderNumber':1},{unique:true,partialFilterExpression:{'data.orderNumber':{$type:'number'}}});
const Order=mongoose.model('Order',orderSchema);
const Counter=mongoose.model('Counter',new Schema({_id:String,value:Number},options));
async function nextOrderNumber(){
 const counter=await Counter.findOneAndUpdate({_id:'order-number'},{$inc:{value:1}},{returnDocument:'after'}).lean();
 if(!counter)throw Error('Order counter is not initialized');
 return counter.value;
}
async function initializeOrderNumbers(){
 const highest=await Order.findOne({'data.orderNumber':{$type:'number'}}).sort({'data.orderNumber':-1}).select('data.orderNumber').lean();
 const minimum=Math.max(1000,highest?.data?.orderNumber||0);
 try{await Counter.updateOne({_id:'order-number'},{$max:{value:minimum}},{upsert:true});}catch(e){if(e.code!==11000)throw e;await Counter.updateOne({_id:'order-number'},{$max:{value:minimum}});}
 // Assign permanent numbers to legacy orders, oldest first. Preserve their UUIDs and all other fields.
 const missing={'data.orderNumber':{$exists:false}};
 for await(const row of Order.find(missing).sort({'data.date':1,_id:1}).select('_id').lean().cursor()){
  const orderNumber=await nextOrderNumber();
  await Order.updateOne({_id:row._id,...missing},{$set:{'data.orderNumber':orderNumber}});
 }
}
const Message = mongoose.model('Message',new Schema({id:{type:String,unique:true},data:Schema.Types.Mixed},options));
const Subscriber = mongoose.model('Subscriber',new Schema({email:{type:String,unique:true},date:Date},options));
const Meta = mongoose.model('Meta',new Schema({key:{type:String,unique:true}},options));
const hash=(p,s=randomBytes(16).toString('hex'))=>s+':'+scryptSync(p,s,64).toString('hex');
const verify=(p,h)=>{const [s,x]=h.split(':');return timingSafeEqual(Buffer.from(x,'hex'),Buffer.from(hash(p,s).split(':')[1],'hex'));};
const digest=t=>createHash('sha256').update(t).digest('hex');
const clean=u=>u?{id:u.id,name:u.name,email:u.email,role:u.role,address:u.address}:null;
const email=s=>String(s||'').trim().toLowerCase();
const validEmail=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const list=async Model=>(await Model.find().lean()).map(r=>r.data);
const app=express(); app.disable('x-powered-by');
app.use(express.json({limit:'4mb'}));
app.use('/api',async(req,res,next)=>{
 res.set('Cache-Control','no-store');
 if(!['GET','HEAD'].includes(req.method)&&req.headers.origin){const allowed=new Set([`http://${req.headers.host}`,`https://${req.headers.host}`,'http://localhost:5173','http://127.0.0.1:5173',process.env.APP_ORIGIN]);if(!allowed.has(req.headers.origin))fail(403,'Invalid origin');}
 const token=(req.headers.cookie||'').match(/(?:^|;\s*)exclusive_session=([a-f0-9]{64})(?:;|$)/)?.[1];
 req.sessionToken=token; const session=token&&await Session.findOne({token:digest(token),expires:{$gt:new Date()}}).lean(); req.user=session?await User.findOne({id:session.userId}).lean():null; next();
});
const requireUser=(req,res,next)=>{if(!req.user)fail(401,'Please log in');next();};
const admin=(req,res,next)=>{if(!req.user)fail(401,'Please log in');if(req.user.role!=='admin')fail(403,'Admin only');next();};
const cookieOptions={httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='1',path:'/'};
async function login(user,req,res){if(req.sessionToken)await Session.deleteOne({token:digest(req.sessionToken)});const token=randomBytes(32).toString('hex');await Session.create({token:digest(token),userId:user.id,expires:new Date(Date.now()+7*86400000)});res.cookie('exclusive_session',token,{...cookieOptions,maxAge:7*86400000}).json(clean(user));}
const attempts=new Map();
function limit(req,res,next){const key=req.ip;const now=Date.now();if(attempts.size>10000)for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);const a=attempts.get(key)||{n:0,until:now+600000};if(a.until<now){a.n=0;a.until=now+600000;}a.n++;attempts.set(key,a);if(a.n>60)fail(429,'Try again later');next();}
app.get('/api/health',(req,res)=>res.status(mongoose.connection.readyState===1?200:503).json({ok:mongoose.connection.readyState===1,database:mongoose.connection.readyState===1?'connected':'unavailable'}));
app.get('/api/me',(req,res)=>res.json(clean(req.user)));
app.get('/api/products',async(req,res)=>res.json(await list(Product)));
app.post('/api/signup',limit,async(req,res)=>{const b=req.body||{},e=email(b.email),p=String(b.password||''),name=String(b.name||'').trim();if(!validEmail(e)||p.length<8||p.length>128||!name)fail(400,'Valid name, email and password (8–128 characters) required');if(await User.exists({email:e}))fail(409,'Email already registered');const user=await User.create({id:randomUUID(),email:e,name:name.slice(0,100),password:hash(p),role:'customer'});await login(user,req,res);});
app.post('/api/login',limit,async(req,res)=>{const b=req.body||{},e=email(b.email),p=String(b.password||'');if(!validEmail(e)||p.length<8||p.length>128)fail(400,'Invalid email or password');const user=await User.findOne({email:e}).lean();const matched=!!user&&verify(p,user.password);if(process.env.AUTH_DIAGNOSTICS==='1'&&['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.ip))console.log('LOGIN DIAGNOSTIC:',user?'ACCOUNT FOUND':'ACCOUNT NOT FOUND',matched?'PASSWORD MATCH':'PASSWORD MISMATCH');if(!matched)fail(401,'Incorrect email or password');await login(user,req,res);});
app.post('/api/logout',async(req,res)=>{if(req.sessionToken)await Session.deleteOne({token:digest(req.sessionToken)});res.clearCookie('exclusive_session',cookieOptions).json({ok:true});});
app.patch('/api/profile',requireUser,async(req,res)=>{const b=req.body||{},name=String(b.name||'').trim();if(!name)fail(400,'Name required');const user=await User.findOneAndUpdate({id:req.user.id},{$set:{name:name.slice(0,100),address:String(b.address||'').slice(0,500)}},{new:true});res.json(clean(user));});
app.post('/api/subscribe',limit,async(req,res)=>{const e=email(req.body?.email);if(!validEmail(e))fail(400,'Invalid email');await Subscriber.updateOne({email:e},{$setOnInsert:{email:e,date:new Date()}},{upsert:true});res.json({ok:true});});
app.post('/api/contact',limit,async(req,res)=>{const b=req.body||{};if(!['name','email','phone','message'].every(k=>String(b[k]||'').trim())||!validEmail(email(b.email)))fail(400,'Complete all fields');const m={id:randomUUID(),name:String(b.name).slice(0,100),email:email(b.email),phone:String(b.phone).slice(0,50),message:String(b.message).slice(0,5000),date:new Date().toISOString(),read:false};await Message.create({id:m.id,data:m});res.status(201).json({ok:true});});
const paymentSettings=()=>({recipientName:'Demo account',instapayNumber:'DEMO ONLY',vodafoneCashNumber:'DEMO ONLY',demo:true,egpPerUsd:null});
app.get('/api/payment-settings',requireUser,(req,res)=>res.json(paymentSettings()));
app.get('/api/orders',requireUser,async(req,res)=>res.json((await Order.find({userId:req.user.id}).lean()).map(r=>r.data)));
app.post('/api/orders',requireUser,async(req,res)=>{const u=req.user,b=req.body||{};if(u.role!=='customer')fail(403,'Customer only');const id=String(b.requestId||'');if(!/^[a-zA-Z0-9-]{10,80}$/.test(id))fail(400,'Invalid order request');const old=await Order.findOne({id,userId:u.id}).lean();if(old)return res.json(old.data);const info=b.info||{};if(!['firstName','streetAddress','townCity','phoneNumber','emailAddress'].every(k=>String(info[k]||'').trim())||!validEmail(email(info.emailAddress)))fail(400,'Complete billing details');if(!Array.isArray(b.items)||!b.items.length||b.items.length>100)fail(400,'Invalid cart');const catalog=await list(Product);const items=b.items.map(i=>{const p=catalog.find(p=>p.id===i.productId);if(!p||!p.inStock||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>99)fail(400,'Invalid or unavailable product');if(p.sizes?.length&&!p.sizes.includes(i.size))fail(400,'Select valid size');if(p.colors?.length&&!p.colors.includes(i.color))fail(400,'Select valid color');return {productId:p.id,name:p.nameEn,quantity:i.quantity,price:p.price,image:p.colorImages?.[i.color]?.[0]||p.image,color:p.colors?.length?i.color:null,size:p.sizes?.length?i.size:null};});const subtotal=items.reduce((s,i)=>s+i.price*i.quantity,0);const method=info.paymentMethod||'cod';if(!['cod','instapay','vodafone'].includes(method))fail(400,'Invalid payment method');const transfer=method!=='cod',settings=paymentSettings();const reference=String(b.reference||'').trim();const proofImage=String(b.proofImage||'').trim();const proofName=String(b.proofName||'').trim();const paymentNumber=method==='instapay'?settings.instapayNumber:method==='vodafone'?settings.vodafoneCashNumber:null;if(transfer&&(!paymentNumber||!reference||reference.length>120))fail(400,'Payment reference required');if(transfer&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(proofImage))fail(400,'Upload a PNG, JPEG or WebP demo receipt');if(transfer&&proofImage.length>2800000)fail(400,'Payment proof image is too large');const amount=Math.round(subtotal*(b.coupon==='EXCLUSIVE10'?.9:1)*100)/100;const orderDate=new Date().toISOString();const notifications=[{id:randomUUID(),message:transfer?'We received your order and payment proof. Your order is now under review.':'Your order has been placed successfully and is now under review.',date:orderDate}];const orderNumber=await nextOrderNumber();const order={id,orderNumber,items,amount,method,paymentStatus:transfer?'Under Review':'Unpaid',paymentReference:transfer?reference:null,paymentNumber,paymentRecipient:transfer?settings.recipientName:null,proofImage:transfer?proofImage:null,proofName:transfer?proofName:null,demoPayment:transfer&&settings.demo,deliveryDays:null,amountEGP:transfer&&settings.egpPerUsd?Math.round(amount*settings.egpPerUsd*100)/100:null,status:'Under Review',estimatedDelivery:null,notifications,date:orderDate,customer:u.email,info:Object.fromEntries(['firstName','streetAddress','townCity','phoneNumber','emailAddress','companyName','apartment'].map(k=>[k,String(info[k]||'').slice(0,500)]))};try{await Order.create({id,userId:u.id,data:order});}catch(e){if(e.code===11000){const existing=await Order.findOne({id,userId:u.id}).lean();if(existing)return res.json(existing.data);}throw e;}res.status(201).json(order);});
app.get('/api/admin',admin,async(req,res)=>{const [products,orders,messages,users]=await Promise.all([list(Product),list(Order),list(Message),User.find({role:'customer'}).lean()]);res.json({products,orders,messages,customers:users.map(clean)});});
app.patch('/api/admin/orders/:id',admin,async(req,res)=>{
 const row=await Order.findOne({id:req.params.id}).lean();if(!row)fail(404,'Order not found');const o=row.data,b=req.body||{},date=new Date().toISOString(),previous=o.status,previousPayment=o.paymentStatus;
 const notifications=[...(o.notifications||[])];const notice=(message)=>notifications.push({id:randomUUID(),message,date});
 if(b.action==='markInTransit'){
  if(['Cancelled','Delivered'].includes(o.status))fail(409,'This order cannot be dispatched');if(o.method!=='cod'&&o.paymentStatus==='Rejected')fail(409,'Rejected payment proof cannot be dispatched');
  const days=Number(b.deliveryDays);if(!Number.isInteger(days)||days<1||days>90)fail(400,'Delivery days must be 1–90');
  if(o.method!=='cod'&&o.demoPayment)o.paymentStatus='Paid';
  if(o.method!=='cod'&&!o.demoPayment&&o.paymentStatus!=='Paid')fail(409,'Payment must be verified before dispatch');
  o.status='Shipped';o.deliveryDays=days;o.estimatedDelivery=new Date(Date.now()+days*86400000).toISOString();notice('Your order has been received and is on its way. Estimated delivery: '+days+(days===1?' day.':' days.'));
 }else if(b.action==='rejectPayment'){
  if(o.method==='cod')fail(409,'Cash on delivery orders do not have payment proof');
  o.paymentStatus='Rejected';o.status='Under Review';notice('Payment proof could not be verified. Please upload a clearer proof or contact support.');
 }else{
  const status=b.status;if(!['Under Review','Pending','Processing','Shipped','Delivered','Cancelled'].includes(status))fail(400,'Invalid status');
  if(status==='Shipped'&&previous!=='Shipped')fail(400,'Set delivery days and send the delivery notification first');if(status==='Delivered'&&previous!=='Shipped'&&previous!=='Delivered')fail(409,'Dispatch the order first');
  if(status==='Delivered'&&o.method==='cod')o.paymentStatus='Paid';o.status=status;if(status!==previous)notice('Order status updated to: '+status+'.');
 }
 o.notifications=notifications;const updated=await Order.findOneAndUpdate({id:req.params.id,'data.status':previous,'data.paymentStatus':previousPayment||{$exists:false}},{$set:{data:o}},{new:true});if(!updated)fail(409,'Order changed; refresh and try again');res.json(updated.data);
});
app.patch('/api/admin/messages/:id',admin,async(req,res)=>{const row=await Message.findOneAndUpdate({id:req.params.id},{$set:{'data.read':true}},{new:true});if(!row)fail(404,'Message not found');res.json(row.data);});
app.post('/api/admin/products',admin,async(req,res)=>{const p=req.body||{};p.nameAr=p.nameAr||p.nameEn;p.rating=Number.isFinite(p.rating)?p.rating:0;p.reviews=Number.isFinite(p.reviews)?p.reviews:0;p.sizes=Array.isArray(p.sizes)?p.sizes.filter(x=>typeof x==='string'&&x.trim()):[];if(!/^[a-z0-9-]+$/.test(p.id||'')||typeof p.nameEn!=='string'||!p.nameEn||typeof p.category!=='string'||!p.category||!Number.isFinite(p.price)||p.price<0||typeof p.image!=='string'||!p.image)fail(400,'Invalid product');await Product.updateOne({id:p.id},{$set:{data:p}},{upsert:true});res.json(p);});
app.delete('/api/admin/products/:id',admin,async(req,res)=>{await Product.deleteOne({id:req.params.id});res.json({ok:true});});
app.use('/api',(req,res)=>res.status(404).json({error:'Not found'}));
app.use((err,req,res,next)=>{if(res.headersSent)return next(err);const status=err.code===11000?409:err.status||500;if(status>=500)console.error(err.name);res.status(status).json({error:err.code===11000?'Record already exists':status>=500?'Server error':err.message});});
async function start(){if(!process.env.MONGODB_URI||process.env.MONGODB_URI.includes('YOUR_CLUSTER'))throw Error('Set MONGODB_URI in .env.server');await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});await Promise.all([User,Session,Product,Order,Message,Subscriber,Meta,Counter].map(m=>m.init()));await initializeOrderNumbers();if(!await Meta.exists({key:'seed-v1'})){await Product.bulkWrite(seed.map(p=>({updateOne:{filter:{id:p.id},update:{$setOnInsert:{id:p.id,data:p}},upsert:true}})));await Meta.updateOne({key:'seed-v1'},{$setOnInsert:{key:'seed-v1'}},{upsert:true});}if(!await Meta.exists({key:'homepage-catalog-v2'})){const homepageIds=['iphone-14','playstation-5','jbl-speaker','echo-speaker','gucci-perfume','asus-gaming-laptop','canon-eos-camera'];await Product.bulkWrite(seed.filter(p=>homepageIds.includes(p.id)).map(p=>({updateOne:{filter:{id:p.id},update:{$setOnInsert:{id:p.id,data:p}},upsert:true}})));const blank='/assets/imgSamMoghadamKhamsehL7MQsHlAUUnsplash1.png';const shelf=seed.find(p=>p.id==='small-bookshelf');await Product.updateOne({id:shelf.id,'data.image':blank},{$set:{'data.image':shelf.image,'data.nameEn':shelf.nameEn,'data.colorImages':shelf.colorImages,'data.gallery':[shelf.image]}});await Meta.updateOne({key:'homepage-catalog-v2'},{$setOnInsert:{key:'homepage-catalog-v2'}},{upsert:true});}if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){const e=email(process.env.ADMIN_EMAIL),p=process.env.ADMIN_PASSWORD;if(!validEmail(e)||p.length<10||p.length>128)throw Error('Admin requires valid email and 10–128 character password');const old=await User.findOne({email:e});if(old&&old.role!=='admin')throw Error('Admin email already registered as customer');if(!old)await User.create({id:randomUUID(),email:e,name:'Admin',password:hash(p),role:'admin'});}app.listen(Number(process.env.PORT||3001),process.env.HOST||'127.0.0.1',()=>console.log('Exclusive Express API ready'));}
// Explicit local maintenance command. Never resets an admin during normal startup.
async function resetAdminPassword(){
 const e=email(process.env.ADMIN_EMAIL), p=process.env.ADMIN_PASSWORD;
 if(!validEmail(e)||typeof p!=='string'||p.length<10||p.length>128)throw Error('Set a valid ADMIN_EMAIL and a 10–128 character ADMIN_PASSWORD in .env.server');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
 try{
  const u=await User.findOne({email:e}).lean();
  if(!u||u.role!=='admin')throw Error('Configured admin account not found; no changes made');
  const result=await User.updateOne({_id:u._id,role:'admin'},{$set:{password:hash(p)}});
  if(result.matchedCount!==1)throw Error('Admin update failed');
  const updated=await User.findOne({_id:u._id,role:'admin'}).lean();
  if(!updated||!verify(p,updated.password))throw Error('Admin password verification failed');
  await Session.deleteMany({userId:u.id});
  console.log('ADMIN RESET OK — PASSWORD MATCH');
 }finally{await mongoose.disconnect();}
}
const maintenance=process.argv.includes('--reset-admin-password');
(maintenance?resetAdminPassword():start()).catch(e=>{console.error('Startup failed:',e.name,e.message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi,'[connection URI hidden]'));process.exit(1);});
