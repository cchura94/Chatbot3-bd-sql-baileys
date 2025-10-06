const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, delay } = require("baileys");
const QRCode = require("qrcode");
const Contacto = require("./models/Contacto");
const Producto = require("./models/Producto");

async function connectToWhatsApp(){
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    const sock = makeWASocket({
        auth: state
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update

        if(connection === 'close') {
            const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut
            console.log('connection closed due to ', lastDisconnect.error, ', reconectando ', shouldReconnect)
            // reconnect if not logged out
            if(shouldReconnect) {
                connectToWhatsApp()
            }
        } else if(connection === 'open') {
            console.log('Conexion Abierta')
        }

        if(qr){
            console.log(await QRCode.toString(qr, {type: 'terminal', small: true}));
        }
    });

    sock.ev.on("messages.upsert", async (event) => {
        for (const m of event.messages) {
            console.log(JSON.stringify(m, undefined, 2))
            const id = m.key.remoteJid;
            if(event.type != 'notify' || m.key.fromMe || id.includes('@g.us') || id.includes('@broadcast')){
                return true;
            }

            const nombre = m.pushName;

            // select * from Contactos where nro_whatsapp = id limit 1
            let contacto = await Contacto.findOne({where: {nro_whatsapp: id}});
            if(!contacto){
                // insert into contactos (nro_whatsapp, nombre) values(id, nombre);
                contacto = await Contacto.create({
                    nro_whatsapp: id,
                    nombre: nombre
                });
            }

            await delay(100);
            await sock.sendPresenceUpdate('composing', id);
            await delay(800);
            
            if(contacto.saldo > 0){
                await sock.sendMessage(id, {text: 'Hola '+contacto.nombre+', tiene una deuda pendiente a pagar de: $ '+contacto.saldo});
            }else{
                await sock.sendMessage(id, {text: 'Hola '+contacto.nombre+', en que podemos ayudarle?'});
            }
        }
    })
}

connectToWhatsApp();