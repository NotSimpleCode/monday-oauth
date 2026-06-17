// index.js
require('dotenv').config();
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/oauth/monday/callback', async (req, res) => {
    try {
        const code = req.query.code;
        if (!code) return res.status(400).send('Missing code');

        const tokenResp = await fetch('https://auth.monday.com/oauth2/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: process.env.CLIENT_ID,
                client_secret: process.env.CLIENT_SECRET,
                code,
                redirect_uri: process.env.REDIRECT_URI
            })
        });

        if (!tokenResp.ok) {
            const errText = await tokenResp.text();
            return res.status(502).send('OAuth token error: ' + errText);
        }

        const data = await tokenResp.json();

        // guardar token (ejemplo simple: en memoria; reemplaza por DB)
        await saveToken(data.access_token);

        return res.send(`
            <h2>✅ Monday conectado correctamente</h2>
            <p>Puedes cerrar esta ventana.</p>
            `);
    } catch (err) {
        console.error(err);
        return res.status(500).send('Server error');
    }
});

async function saveToken(token) {
    console.log('Token recibido:', token);
}

app.listen(PORT, () => console.log(`Servidor en ${PORT}`));
