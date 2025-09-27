const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
const socketio = require('socket.io');
const http = require('http');

const server = http.createServer(app);
const io = socketio(server);

app.set('view engine', 'ejs');
app.use(express.static('public'));

io.on('connection', (socket) => {
  socket.on('sendLocation', (coords) => {
    console.log('Location received:', coords);

    io.emit('receiveLocation', {
      id: socket.id,
      coords
    });
  });

  socket.on('disconnect', () => {
    io.emit('userDisconnected', { id: socket.id });
  });
});


app.get('/', (req, res) => {
    res.render("index");
});

server.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
});
