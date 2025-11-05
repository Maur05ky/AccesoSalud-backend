const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const dotenv = require('dotenv');


dotenv.config();


const User = require('./models/User');
const Center = require('./models/Center');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');


const app = express();
const PORT = process.env.PORT || 3000;


// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI, {
useNewUrlParser: true,
useUnifiedTopology: true,
}).then(()=> console.log('MongoDB conectado'))
.catch(err => console.error('MongoDB error', err));


// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));


app.use(session({
secret: process.env.SESSION_SECRET || 'dev_secret',
resave: false,
saveUninitialized: false,
store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));


// ----------------- RUTAS API -----------------


// Registro
app.post('/api/register', async (req, res) => {
try {
const { rut, name, comuna, phone, email, password } = req.body;
if (!rut || !name || !email || !password) return res.status(400).json({ msg: 'Faltan datos' });
const existing = await User.findOne({ $or: [{ email }, { rut }] });
if (existing) return res.status(400).json({ msg: 'Usuario ya existe' });
const user = new User({ rut, name, comuna, phone, email });
await user.setPassword(password);
await user.save();
req.session.userId = user._id;
res.json({ ok: true, user: { id: user._id, name: user.name, email: user.email } });
} catch (err) { console.error(err); res.status(500).json({ msg: 'Error servidor' }); }
});


// Login
app.post('/api/login', async (req, res) => {
try {
const { email, password } = req.body;
const user = await User.findOne({ email });
if (!user) return res.status(400).json({ msg: 'Credenciales inválidas' });
const ok = await user.checkPassword(password);
if (!ok) return res.status(400).json({ msg: 'Credenciales inválidas' });
req.session.userId = user._id;
res.json({ ok: true, user: { id: user._id, name: user.name, email: user.email, comuna: user.comuna } });
} catch (err) { console.error(err); res.status(500).json({ msg: 'Error servidor' }); }
});


// Logout
app.post('/api/logout', (req, res) => {
req.session.destroy(() => res.json({ ok: true }));
});

// Middleware auth
function requireAuth(req, res, next) {
if (!req.session.userId) return res.status(401).json({ msg: 'No autorizado' });
next();
}


// Obtener perfil
app.get('/api/me', requireAuth, async (req, res) => {
const user = await User.findById(req.session.userId).select('-passwordHash');
res.json({ user });
});


// Comunas (lista fija para este demo)
app.get('/api/comunas', (req, res) => {
const comunas = [
'Santiago', 'Providencia', 'Ñuñoa', 'La Reina', 'Las Condes', 'Estación Central', 'Cerrillos'
];
res.json({ comunas });
});

// Centros por comuna
app.get('/api/centros', async (req, res) => {
const { comuna } = req.query;
if (!comuna) return res.status(400).json({ msg: 'Falta comuna' });
const centros = await Center.find({ comuna });
res.json({ centros });
});


// Médicos por centro y filtro
app.get('/api/doctors', async (req, res) => {
const { centerId, q } = req.query;
if (!centerId) return res.status(400).json({ msg: 'Falta centerId' });
const filter = { center: centerId };
if (q) filter.name = { $regex: q, $options: 'i' };
const doctors = await Doctor.find(filter);
res.json({ doctors });
});

// Disponibilidad (para demo generamos franjas horarias simples)
app.get('/api/availability', async (req, res) => {
const { doctorId, date } = req.query; // date en formato YYYY-MM-DD
if (!doctorId || !date) return res.status(400).json({ msg: 'Faltan datos' });
// horas ejemplo: 09:00 - 17:00 cada 30 min
const slots = [];
const startH = 9; const endH = 17;
for (let h=startH; h<endH; h++) {
['00','30'].forEach(min => slots.push(`${h.toString().padStart(2,'0')}:${min}`));
}
// Excluir las horas ocupadas de la colección Appointment
const appointments = await Appointment.find({ doctor: doctorId, date });
const occupied = appointments.map(a => a.time);
const available = slots.filter(s => !occupied.includes(s));
res.json({ date, available });
});


// Reservar cita
app.post('/api/appointments', requireAuth, async (req, res) => {
try {
const { doctorId, centerId, date, time } = req.body;
if (!doctorId || !date || !time || !centerId) return res.status(400).json({ msg: 'Faltan datos' });
// Revisar si ya existe la hora
const exists = await Appointment.findOne({ doctor: doctorId, date, time });
if (exists) return res.status(400).json({ msg: 'Hora ya reservada' });
const appointment = new Appointment({ user: req.session.userId, doctor: doctorId, center: centerId, date, time });
await appointment.save();
res.json({ ok: true, appointment });
} catch (err) { console.error(err); res.status(500).json({ msg: 'Error servidor' }); }
});

// Obtener citas del usuario
app.get('/api/my-appointments', requireAuth, async (req, res) => {
const appointments = await Appointment.find({ user: req.session.userId }).populate('doctor center');
res.json({ appointments });
});


// Cancelar cita
app.delete('/api/appointments/:id', requireAuth, async (req, res) => {
const { id } = req.params;
const ap = await Appointment.findById(id);
if (!ap) return res.status(404).json({ msg: 'No encontrado' });
if (ap.user.toString() !== req.session.userId) return res.status(403).json({ msg: 'No autorizado' });
await Appointment.deleteOne({ _id: id });
res.json({ ok: true });
});


// Servir index por defecto
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));


app.listen(PORT, () => console.log(`Server corriendo en http://localhost:${PORT}`));