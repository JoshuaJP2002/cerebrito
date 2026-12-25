import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { esCloudflare, confianzaProxy } from '../server/proxy.js';

// Pide /ip a una app con la confianza de producción, simulando la conexión del proxy de Render
async function ipVista(xff) {
  const app = express();
  app.set('trust proxy', confianzaProxy);
  app.get('/ip', (req, res) => res.json({ ip: req.ip }));
  const servidor = app.listen(0, '127.0.0.1');
  await new Promise(r => servidor.once('listening', r));
  try {
    const r = await fetch(`http://127.0.0.1:${servidor.address().port}/ip`, { headers: xff ? { 'X-Forwarded-For': xff } : {} });
    return (await r.json()).ip;
  } finally { servidor.close(); }
}

describe('IP real del visitante detrás de Cloudflare y Render', () => {
  it('reconoce las direcciones de Cloudflare', () => {
    assert.equal(esCloudflare('172.70.1.2'), true);          // 172.64.0.0/13
    assert.equal(esCloudflare('104.23.255.1'), true);        // 104.16.0.0/13
    assert.equal(esCloudflare('::ffff:162.158.10.1'), true); // IPv4 escrita como IPv6
    assert.equal(esCloudflare('2606:4700:10::1'), true);
    assert.equal(esCloudflare('190.166.20.5'), false);       // un visitante cualquiera
    assert.equal(esCloudflare('no-es-ip'), false);
    assert.equal(esCloudflare(''), false);
  });

  it('con Cloudflare delante, req.ip es el visitante y no Cloudflare', async () => {
    // Cloudflare agrega al visitante; el proxy de Render agrega a Cloudflare
    assert.equal(await ipVista('190.166.20.5, 172.70.1.2'), '190.166.20.5');
  });

  it('sin Cloudflare (directo a Render) se comporta como antes', async () => {
    assert.equal(await ipVista('190.166.20.5'), '190.166.20.5');
  });

  it('no se puede falsificar la IP saltándose Cloudflare', async () => {
    // El atacante escribe una IP inventada; el proxy de Render agrega la suya real (no es de Cloudflare)
    assert.equal(await ipVista('1.2.3.4, 45.33.10.20'), '45.33.10.20');
    // Ni fingiendo pasar por Cloudflare desde fuera: la última dirección real manda
    assert.equal(await ipVista('1.2.3.4, 172.70.1.2, 45.33.10.20'), '45.33.10.20');
  });
});
