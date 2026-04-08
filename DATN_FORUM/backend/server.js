require('dotenv').config();
const http = require('http');
const app = require('./app');
const db = require('./models');
const { TinNhan } = require('./models');

const { Server } = require('socket.io');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

app.set('socketio', io);

io.on('connection', (socket) => {
 
  const userId = socket.handshake.query.userId;
  
  if (userId) {

    const roomName = `user_${userId}`;
    socket.join(roomName);
    console.log(`Socket connected: ${socket.id} -> Joined room: ${roomName}`);
  }
  socket.on('gui_tin_nhan', async (data) => {
   
    try {
        const { nguoiNhanId, noiDung, nguoiGuiInfo } = data;
        const nguoiGuiId = userId; 

       
        const tinMoi = await TinNhan.create({
            nguoiGuiId,
            nguoiNhanId,
            noiDung
        });

        const tinNhanResponse = {
            ...tinMoi.toJSON(),
            nguoiGui: nguoiGuiInfo 
        };

     
        io.to(`user_${nguoiNhanId}`).emit('nhan_tin_nhan', tinNhanResponse);

        socket.emit('tin_nhan_da_gui', tinNhanResponse);

    } catch (e) {
        console.error("Lỗi socket chat:", e);
    }
  });
  

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});


db.sequelize.sync({ alter: true })
  .then(() => {
    console.log('✅ Đã kết nối MySQL thành công!');
    server.listen(PORT, () => {
      console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Lỗi kết nối Database:', err);
  });